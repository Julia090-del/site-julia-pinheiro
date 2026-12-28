'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { limparPlano } from '@/lib/plano';
import { lerPlanoDoPdf } from '@/lib/plano-pdf';
import { BUCKET_FOTOS } from '@/lib/fotos';
import { juntarTextos, normalizar, type IndiceBusca } from '@/lib/biblioteca/busca';
import { canSeeRecipes } from '@/lib/receitas/access';
import { RECIPE_GUIDES } from '@/lib/receitas/data';
import { BUCKET_ITENS, BUCKET_LISTA, caminhoItens, caminhoLista } from '@/lib/lista';

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/biblioteca/login');
}

export async function toggleFavoriteAction(guideId: string, shouldFavorite: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado.' };

  if (shouldFavorite) {
    const { error } = await supabase
      .from('favorites')
      .upsert({ patient_id: user.id, guide_id: guideId }, { onConflict: 'patient_id,guide_id' });
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('patient_id', user.id)
      .eq('guide_id', guideId);
    if (error) return { error: error.message };
  }

  revalidatePath('/biblioteca');
  return { ok: true };
}

export async function recordGuideViewAction(guideId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('guide_views')
    .upsert(
      { patient_id: user.id, guide_id: guideId, viewed_at: new Date().toISOString() },
      { onConflict: 'patient_id,guide_id' }
    );
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado.');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') throw new Error('Acesso restrito à administradora.');
}

// Monta a senha provisória. Retorna null se a data for inválida.
// A data informada não é guardada no banco.
function buildTempPassword(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(`${value}T00:00:00Z`);
  const valid = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  if (!valid || Number(year) < 1900 || date.getTime() > Date.now()) return null;
  return `${day}${month}${year}`;
}

export async function resetPatientPasswordAction(patientId: string, birthDate: string) {
  await requireAdmin();

  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role, full_name').eq('id', patientId).single();
  // Nunca troca a senha de uma conta admin por aqui.
  if (profile?.role !== 'patient') return { error: 'Só é possível gerar senha para pacientes.' };

  const tempPassword = buildTempPassword(birthDate);
  if (!tempPassword) return { error: 'Informe uma data de nascimento válida.' };

  const { data, error } = await admin.auth.admin.updateUserById(patientId, { password: tempPassword });
  if (error) return { error: 'Não foi possível gerar a senha agora. Tente de novo.' };

  return { name: profile.full_name ?? '', email: data.user?.email ?? '', tempPassword };
}

export async function deletePatientAction(patientId: string) {
  await requireAdmin();

  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role').eq('id', patientId).single();
  // Nunca apaga uma conta admin por aqui.
  if (profile?.role !== 'patient') return { error: 'Só é possível apagar acessos de pacientes.' };

  // Os arquivos das fotos não saem em cascata: apaga antes. (Se o espaço não existir, a lista vem vazia.)
  const fotos = admin.storage.from(BUCKET_FOTOS);
  for (;;) {
    const { data: files } = await fotos.list(patientId, { limit: 100 });
    if (!files?.length) break;
    const { error: removeError } = await fotos.remove(files.map((f) => `${patientId}/${f.name}`));
    if (removeError) return { error: 'Não foi possível apagar as fotos. Tente de novo.' };
  }

  await admin.storage.from(BUCKET_LISTA).remove([caminhoLista(patientId)]);
  await admin.storage.from(BUCKET_ITENS).remove([caminhoItens(patientId)]);

  // Perfil, favoritos, guias vistos, uso e análises saem junto (on delete cascade no banco).
  const { error } = await admin.auth.admin.deleteUser(patientId);
  if (error) return { error: 'Não foi possível apagar o acesso agora. Tente de novo.' };

  revalidatePath('/biblioteca/admin/pacientes');
  return {};
}

export async function createPatient(formData: FormData) {
  await requireAdmin();

  const fullName = String(formData.get('full_name') || '').trim();
  const email = String(formData.get('email') || '').trim();

  const tempPassword = buildTempPassword(String(formData.get('birth_date') || ''));

  if (!fullName || !email || !tempPassword) {
    return { error: 'Preencha nome, e-mail e uma data de nascimento válida.' };
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/biblioteca/admin/pacientes');
  return { success: true, name: fullName, email, tempPassword };
}

export async function savePlanAction(patientId: string, plan: unknown, released: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role').eq('id', patientId).single();
  // Paciente, ou a própria conta da nutricionista (para testar como fica).
  if (profile?.role !== 'patient' && patientId !== user?.id) return { error: 'Paciente não encontrada.' };

  const data = limparPlano(plan);
  if (released && data.refeicoes.length === 0) return { error: 'Preencha ao menos uma refeição antes de liberar.' };

  const { error } = await admin
    .from('meal_plans')
    .upsert({ patient_id: patientId, data, released, updated_at: new Date().toISOString() });
  if (error) return { error: 'Não foi possível salvar o plano. Confira se o arquivo do banco já foi rodado.' };

  revalidatePath('/biblioteca/plano');
  revalidatePath(`/biblioteca/admin/pacientes/${patientId}/plano`);
  return { ok: true };
}

// Lê o PDF e devolve o plano para a tela. Não grava nada: a nutricionista confere e salva.
export async function readPlanPdfAction(form: FormData) {
  await requireAdmin();
  const file = form.get('pdf');
  if (!(file instanceof File) || file.type !== 'application/pdf') return { error: 'Escolha um arquivo PDF.' };
  if (file.size > 3 * 1024 * 1024) return { error: 'O PDF tem mais de 3 MB. Exporte uma versão menor.' };

  try {
    const plan = await lerPlanoDoPdf(Buffer.from(await file.arrayBuffer()).toString('base64'));
    if (plan.refeicoes.length === 0) return { error: 'Não encontrei refeições nesse PDF.' };
    return { plan };
  } catch (e) {
    console.error('readPlanPdfAction error', e);
    return { error: 'Não consegui ler o PDF agora. Tente de novo em instantes.' };
  }
}

// Guarda o PDF da lista de compras. O arquivo não é lido nem alterado: a paciente vê o mesmo PDF.
export async function saveShoppingListAction(patientId: string, form: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const file = form.get('pdf');
  if (!(file instanceof File) || file.type !== 'application/pdf') return { error: 'Escolha um arquivo PDF.' };
  if (file.size > 3 * 1024 * 1024) return { error: 'O PDF tem mais de 3 MB. Exporte uma versão menor.' };

  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role').eq('id', patientId).single();
  if (profile?.role !== 'patient' && patientId !== user?.id) return { error: 'Paciente não encontrada.' };

  // Cria o espaço privado no primeiro uso; se já existir, o erro é ignorado.
  await admin.storage.createBucket(BUCKET_LISTA, {
    public: false,
    fileSizeLimit: 3 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf'],
  });
  const { error } = await admin.storage
    .from(BUCKET_LISTA)
    .upload(caminhoLista(patientId), file, { contentType: 'application/pdf', upsert: true, cacheControl: '0' });
  if (error) return { error: 'Não foi possível enviar a lista agora. Tente de novo.' };

  revalidatePath('/biblioteca/lista-de-compras');
  revalidatePath(`/biblioteca/admin/pacientes/${patientId}`);
  return {};
}

export async function removeShoppingListAction(patientId: string) {
  await requireAdmin();
  const { error } = await createAdminClient().storage.from(BUCKET_LISTA).remove([caminhoLista(patientId)]);
  if (error) return { error: 'Não foi possível remover a lista agora. Tente de novo.' };

  revalidatePath('/biblioteca/lista-de-compras');
  revalidatePath(`/biblioteca/admin/pacientes/${patientId}`);
  return {};
}

// Guarda a lista escrita (um produto por linha). Texto vazio apaga a lista.
export async function saveShoppingItemsAction(patientId: string, texto: string) {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role').eq('id', patientId).single();
  if (profile?.role !== 'patient' && patientId !== user?.id) return { error: 'Paciente não encontrada.' };

  const limpo = texto.replace(/\r/g, '').trim();
  if (limpo.length > 5000) return { error: 'A lista ficou grande demais.' };

  await admin.storage.createBucket(BUCKET_ITENS, { public: false, fileSizeLimit: 64 * 1024 });
  const arquivos = admin.storage.from(BUCKET_ITENS);
  const { error } = limpo
    ? await arquivos.upload(caminhoItens(patientId), new Blob([limpo], { type: 'text/plain' }), {
        contentType: 'text/plain;charset=utf-8',
        upsert: true,
        cacheControl: '0',
      })
    : await arquivos.remove([caminhoItens(patientId)]);
  if (error) return { error: 'Não foi possível salvar a lista agora. Tente de novo.' };

  revalidatePath('/biblioteca/lista-de-compras');
  revalidatePath(`/biblioteca/admin/pacientes/${patientId}`);
  return {};
}

// Textos de dentro dos guias e das receitas, para a busca. Só é pedido quando a pessoa usa a busca.
export async function getIndiceBuscaAction(): Promise<IndiceBusca> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { guias: {}, receitas: [] };

  const [{ data: guides, error }, { data: profile }] = await Promise.all([
    supabase.from('guides').select('slug, title, subtitle, content'),
    supabase.from('profiles').select('role').eq('id', user.id).single(),
  ]);
  if (error) throw error;

  return {
    guias: Object.fromEntries(
      (guides ?? []).map((g) => [g.slug, normalizar(juntarTextos([g.title, g.subtitle, g.content]))]),
    ),
    receitas: canSeeRecipes(profile?.role)
      ? RECIPE_GUIDES.flatMap((guia) =>
          guia.recipes.map((r) => ({
            slug: r.slug,
            guia: guia.slug,
            titulo: r.title,
            texto: normalizar(juntarTextos([r.title, r.ingredients, r.steps])),
          })),
        )
      : [],
  };
}
