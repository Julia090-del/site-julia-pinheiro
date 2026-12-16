'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { MODEL, analyzeMeal, recalculateSingleItem } from '@/lib/analise/anthropic';
import { sendErrorAlert } from '@/lib/alert';
import { HOUSEHOLD_UNITS, PREPARATION_METHODS } from '@/lib/analise/types';
import type {
  AnalysisResult,
  AnalyzedItem,
  DescribedFood,
  HouseholdUnit,
  ManualItemInput,
} from '@/lib/analise/types';

function parseManualItems(raw: unknown): ManualItemInput[] {
  if (!raw) return [];
  const parsed = JSON.parse(String(raw));
  if (!Array.isArray(parsed)) return [];
  const items: ManualItemInput[] = [];
  for (const it of parsed.slice(0, 20)) {
    const name = String(it?.name ?? '').trim().slice(0, 60);
    if (!name) continue;
    const grams = Number(it?.grams);
    if (grams > 0 && grams <= 5000) {
      items.push({ name, grams });
      continue;
    }
    const qty = Number(it?.measure?.qty);
    const unit = String(it?.measure?.unit ?? '');
    if (qty > 0 && qty <= 100 && (HOUSEHOLD_UNITS as readonly string[]).includes(unit)) {
      items.push({ name, measure: { qty, unit: unit as HouseholdUnit } });
    }
  }
  return items;
}

function parseDescribedFoods(raw: unknown): DescribedFood[] {
  if (!raw) return [];
  const parsed = JSON.parse(String(raw));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .slice(0, 15)
    .map((f) => ({
      name: String(f?.name ?? '').trim().slice(0, 60),
      method: String(f?.method ?? ''),
    }))
    .filter(
      (f): f is DescribedFood =>
        f.name.length > 0 && (PREPARATION_METHODS as readonly string[]).includes(f.method)
    );
}

type UsageKind = 'analysis_photo' | 'analysis_manual' | 'correction';

const WEEKLY_LIMITS: Record<UsageKind, number> = {
  analysis_photo: 10,
  analysis_manual: 30,
  correction: 30,
};

const LIMIT_MESSAGES: Record<UsageKind, string> = {
  analysis_photo: `Você já usou suas ${WEEKLY_LIMITS.analysis_photo} análises por foto desta semana. O limite renova conforme os dias passam — tente novamente em breve.`,
  analysis_manual: `Você já usou suas ${WEEKLY_LIMITS.analysis_manual} análises por gramas ou medidas caseiras informadas desta semana. O limite renova conforme os dias passam — tente novamente em breve.`,
  correction: `Você já usou o limite de correções/adições desta semana. Tente novamente em breve.`,
};

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado.');

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

  return { supabase, userId: user.id, isAdmin: profile?.role === 'admin' };
}

// O uso é reservado antes de chamar a IA (assim duas chamadas ao mesmo tempo não furam o
// limite) e devolvido por refundUsage se a análise falhar. Só o servidor grava e apaga.
async function checkAndRecordUsage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  isAdmin: boolean,
  kind: UsageKind
): Promise<{ allowed: true; usageId: string | null } | { allowed: false; error: string }> {
  if (isAdmin) return { allowed: true, usageId: null };

  const limit = WEEKLY_LIMITS[kind];
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from('meal_analysis_usage')
    .select('*', { count: 'exact', head: true })
    .eq('patient_id', userId)
    .eq('kind', kind)
    .gte('created_at', sevenDaysAgo);

  if (countError) throw countError;

  if ((count ?? 0) >= limit) {
    return { allowed: false, error: LIMIT_MESSAGES[kind] };
  }

  const { data: row, error: insertError } = await createAdminClient()
    .from('meal_analysis_usage')
    .insert({ patient_id: userId, kind })
    .select('id')
    .single();
  if (insertError) throw insertError;

  return { allowed: true, usageId: row.id as string };
}

async function refundUsage(usageId: string | null) {
  if (!usageId) return;
  const { error } = await createAdminClient().from('meal_analysis_usage').delete().eq('id', usageId);
  if (error) console.error('meal_analysis_usage refund error', error);
}

export type UsageStatus = {
  isAdmin: boolean;
  analysisPhoto: { used: number; limit: number };
  analysisManual: { used: number; limit: number };
  correction: { used: number; limit: number };
};

export async function getUsageStatusAction(): Promise<UsageStatus> {
  const { supabase, userId, isAdmin } = await requireUser();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  async function countFor(kind: UsageKind) {
    if (isAdmin) return 0;
    const { count, error } = await supabase
      .from('meal_analysis_usage')
      .select('*', { count: 'exact', head: true })
      .eq('patient_id', userId)
      .eq('kind', kind)
      .gte('created_at', sevenDaysAgo);
    if (error) throw error;
    return count ?? 0;
  }

  const [photo, manual, correction] = await Promise.all([
    countFor('analysis_photo'),
    countFor('analysis_manual'),
    countFor('correction'),
  ]);

  return {
    isAdmin,
    analysisPhoto: { used: photo, limit: WEEKLY_LIMITS.analysis_photo },
    analysisManual: { used: manual, limit: WEEKLY_LIMITS.analysis_manual },
    correction: { used: correction, limit: WEEKLY_LIMITS.correction },
  };
}

export async function analyzeMealAction(formData: FormData): Promise<
  { ok: true; data: AnalysisResult } | { ok: false; error: string }
> {
  let usageId: string | null = null;
  try {
    const { supabase, userId, isAdmin } = await requireUser();

    const manualItemsRaw = formData.get('manualItems');
    const manualItems = parseManualItems(manualItemsRaw);

    const describedFoods = parseDescribedFoods(formData.get('describedFoods'));

    const file = formData.get('photo');
    let imageBase64: string | undefined;
    let imageMediaType: string | undefined;

    if (file instanceof File && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) {
        return { ok: false, error: 'A foto é muito grande (máximo 8 MB). Tente uma foto menor.' };
      }
      const buffer = await file.arrayBuffer();
      imageBase64 = Buffer.from(buffer).toString('base64');
      imageMediaType = file.type || 'image/jpeg';
    }

    if (!imageBase64 && manualItems.length === 0) {
      return { ok: false, error: 'Envie uma foto ou informe pelo menos um alimento.' };
    }

    // Pergunta obrigatória com foto: tem bebida? (sim/nao) e, se sim, qual.
    let drink: string | null | undefined;
    if (imageBase64) {
      const hasDrink = String(formData.get('hasDrink') ?? '');
      const drinkName = String(formData.get('drinkName') ?? '').trim().slice(0, 60);
      if (hasDrink !== 'sim' && hasDrink !== 'nao') {
        return { ok: false, error: 'Informe se há alguma bebida na foto.' };
      }
      if (hasDrink === 'sim' && !drinkName) {
        return { ok: false, error: 'Informe qual é a bebida da foto.' };
      }
      drink = hasDrink === 'sim' ? drinkName : null;
    }

    if (imageBase64 && describedFoods.length === 0) {
      return {
        ok: false,
        error: 'Informe quais alimentos estão no prato e o método de preparo de cada um (cozido, frito, grelhado...).',
      };
    }

    const usageKind: UsageKind = imageBase64 ? 'analysis_photo' : 'analysis_manual';
    const usage = await checkAndRecordUsage(supabase, userId, isAdmin, usageKind);
    if (!usage.allowed) {
      return { ok: false, error: usage.error };
    }
    usageId = usage.usageId;

    const data = await analyzeMeal({ imageBase64, imageMediaType, manualItems, describedFoods, drink });

    // Guarda no histórico (só dados, sem a foto). Se falhar, não atrapalha a paciente.
    try {
      const { error: saveError } = await createAdminClient().from('meal_analyses').insert({
        patient_id: userId,
        model: MODEL,
        had_photo: !!imageBase64,
        input: { describedFoods, drink: drink ?? null, manualItems },
        result: data,
      });
      if (saveError) throw saveError;
    } catch (saveErr) {
      console.error('meal_analyses insert error', saveErr);
    }

    return { ok: true, data };
  } catch (e) {
    await refundUsage(usageId);
    console.error('analyzeMealAction error', e);
    await sendErrorAlert('analyzeMealAction', e);
    return { ok: false, error: 'Não foi possível analisar a refeição agora. Tente novamente em instantes.' };
  }
}

export async function recalculateItemAction(input: {
  name: string;
  state?: string;
  grams: number;
}): Promise<{ ok: true; item: AnalyzedItem } | { ok: false; error: string }> {
  let usageId: string | null = null;
  try {
    const { supabase, userId, isAdmin } = await requireUser();
    if (!input.name.trim() || !input.grams || input.grams <= 0) {
      return { ok: false, error: 'Informe o nome do alimento e um peso válido.' };
    }

    const usage = await checkAndRecordUsage(supabase, userId, isAdmin, 'correction');
    if (!usage.allowed) {
      return { ok: false, error: usage.error };
    }
    usageId = usage.usageId;

    const item = await recalculateSingleItem(input);
    return { ok: true, item };
  } catch (e) {
    await refundUsage(usageId);
    console.error('recalculateItemAction error', e);
    await sendErrorAlert('recalculateItemAction', e);
    return { ok: false, error: 'Não foi possível calcular esse item agora.' };
  }
}
