'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { BUCKET_FOTOS, inicioDeHoje } from '@/lib/fotos';
import type { Plano } from '@/lib/plano';

const LIMITE_DIARIO = 15;

export async function sendMealPhotoAction(form: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Entre novamente para enviar a foto.' };

  const file = form.get('foto');
  const meal = String(form.get('refeicao') ?? '');
  const note = String(form.get('comentario') ?? '').trim().slice(0, 300);
  if (!(file instanceof File) || file.type !== 'image/jpeg') return { error: 'Não consegui ler essa foto. Tire outra.' };
  if (file.size > 3 * 1024 * 1024) return { error: 'A foto ficou grande demais. Tire outra.' };

  // Só aceita refeição que existe no plano liberado da própria pessoa.
  const { data: plan } = await supabase
    .from('meal_plans')
    .select('data')
    .eq('patient_id', user.id)
    .eq('released', true)
    .maybeSingle();
  if (!(plan?.data as Plano | undefined)?.refeicoes.some((r) => r.nome === meal))
    return { error: 'Essa refeição não está no seu plano. Atualize a página.' };

  const admin = createAdminClient();
  const { count } = await admin
    .from('meal_photos')
    .select('id', { count: 'exact', head: true })
    .eq('patient_id', user.id)
    .gte('created_at', inicioDeHoje());
  if ((count ?? 0) >= LIMITE_DIARIO) return { error: 'Você chegou ao limite de fotos de hoje.' };

  const path = `${user.id}/${randomUUID()}.jpg`;
  const upload = await admin.storage.from(BUCKET_FOTOS).upload(path, file, { contentType: 'image/jpeg' });
  if (upload.error) return { error: 'Não foi possível enviar a foto agora. Tente de novo.' };

  const { error } = await admin.from('meal_photos').insert({ patient_id: user.id, meal, note, path });
  if (error) {
    await admin.storage.from(BUCKET_FOTOS).remove([path]);
    return { error: 'Não foi possível enviar a foto agora. Tente de novo.' };
  }

  revalidatePath('/biblioteca/plano');
  return { ok: true };
}

export async function deleteMealPhotoAction(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Entre novamente para apagar a foto.' };

  // Só a própria pessoa apaga a própria foto.
  const admin = createAdminClient();
  const { data: foto } = await admin
    .from('meal_photos')
    .select('path')
    .eq('id', id)
    .eq('patient_id', user.id)
    .maybeSingle();
  if (!foto) return { error: 'Não encontrei essa foto. Atualize a página.' };

  const falha = { error: 'Não foi possível apagar a foto agora. Tente de novo.' };
  // Primeiro o arquivo: se falhar, o registro continua e dá para tentar de novo.
  const removida = await admin.storage.from(BUCKET_FOTOS).remove([foto.path]);
  if (removida.error) return falha;
  const { error } = await admin.from('meal_photos').delete().eq('id', id).eq('patient_id', user.id);
  if (error) return falha;

  revalidatePath('/biblioteca/plano');
  return { ok: true };
}
