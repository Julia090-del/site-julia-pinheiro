'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { limparPlano } from '@/lib/plano';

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
