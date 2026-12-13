-- BreakVerso: mural de parceiros de prática
-- Cole tudo no Supabase em SQL Editor > New query e clique em Run.

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 40),
  city text check (char_length(city) <= 40),
  country text check (char_length(country) <= 40),
  crew text check (char_length(crew) <= 40),
  speaks text check (char_length(speaks) <= 60),
  wants text check (char_length(wants) <= 60),
  level text check (char_length(level) <= 20),
  availability text check (char_length(availability) <= 80),
  instagram text check (char_length(instagram) <= 40),
  bio text check (char_length(bio) <= 280)
);

alter table public.partners enable row level security;

-- Qualquer visitante pode ver os perfis dos últimos 60 dias
create policy "ler perfis recentes" on public.partners
  for select to anon using (created_at > now() - interval '60 days');

-- Qualquer visitante pode publicar um perfil (não pode editar nem apagar os dos outros)
create policy "publicar perfil" on public.partners
  for insert to anon with check (true);

-- Para apagar um perfil indesejado: Table Editor > partners > selecione a linha > Delete.
