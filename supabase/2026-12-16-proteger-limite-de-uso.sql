-- Paciente passa a só LER o próprio uso. Antes a regra permitia apagar os registros e zerar o limite.
-- Rodar DEPOIS de publicar o código novo (é o servidor que grava o uso agora).
-- Supabase > SQL Editor > New query > colar tudo > Run.

drop policy if exists "meal_analysis_usage_owner" on public.meal_analysis_usage;

create policy "meal_analysis_usage_select_own" on public.meal_analysis_usage
  for select using (auth.uid() = patient_id);
