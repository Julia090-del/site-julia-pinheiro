-- Histórico das análises de refeição, para a nutricionista acompanhar cada paciente.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
--
-- Guarda só os DADOS (alimentos informados, resultado da IA, modelo usado). A foto NÃO é salva.
-- Os registros são gravados pelo servidor (chave secreta), nunca pelo paciente — assim ele não
-- consegue inventar, alterar nem apagar o histórico. Paciente não tem nenhuma permissão nesta tabela;
-- só admin (a nutricionista) consegue ler.

create table public.meal_analyses (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  model text not null,
  had_photo boolean not null default false,
  -- o que o paciente informou: { describedFoods, drink, manualItems }
  input jsonb not null,
  -- resultado devolvido pela IA: { items, totals, uncertainNotes }
  result jsonb not null
);

create index meal_analyses_patient_created_idx on public.meal_analyses (patient_id, created_at desc);

alter table public.meal_analyses enable row level security;

create policy "meal_analyses_select_admin" on public.meal_analyses
  for select using (public.is_admin());
