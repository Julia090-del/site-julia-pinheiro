-- Plano alimentar de cada paciente, mostrado na tela da Área +eStratégia.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
--
-- Um plano por paciente. Quem grava é o servidor (chave secreta), depois de conferir que é a
-- nutricionista. A paciente só consegue LER o próprio plano, e apenas depois de liberado.

create table public.meal_plans (
  patient_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  released boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.meal_plans enable row level security;

create policy "meal_plans_select_own_released" on public.meal_plans
  for select using (auth.uid() = patient_id and released);

create policy "meal_plans_select_admin" on public.meal_plans
  for select using (public.is_admin());
