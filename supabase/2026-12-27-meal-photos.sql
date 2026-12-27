-- Fotos das refeições enviadas pelas pacientes, ligadas ao plano alimentar.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
--
-- A tabela guarda quem enviou, a refeição e a data/hora do envio. A imagem fica num espaço PRIVADO
-- (bucket), acessado só pelo servidor. A paciente não grava nem apaga direto no banco.

create table public.meal_photos (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references auth.users(id) on delete cascade,
  meal text not null,
  note text not null default '',
  path text not null,
  created_at timestamptz not null default now()
);

create index meal_photos_patient_created_idx on public.meal_photos (patient_id, created_at desc);

alter table public.meal_photos enable row level security;

create policy "meal_photos_select_own" on public.meal_photos
  for select using (auth.uid() = patient_id);

create policy "meal_photos_select_admin" on public.meal_photos
  for select using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meal-photos', 'meal-photos', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;
