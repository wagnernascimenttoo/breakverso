-- BreakVerso: spots de treino (praças, estúdios e treinos abertos) no mapa.
-- Rode uma vez no Supabase: SQL Editor > New query > cole tudo > Run. Pode rodar de novo sem problema.

-- 1. Tabela dos spots ---------------------------------------------------------------------------
create table if not exists public.spots (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  kind text not null check (kind in ('praca', 'estudio', 'treino', 'outro')),
  city text not null check (char_length(city) between 2 and 60),
  country text not null check (char_length(country) between 2 and 60),
  place text check (place is null or char_length(place) <= 120),         -- endereço ou ponto de referência
  schedule text check (schedule is null or char_length(schedule) <= 120), -- dias e horários
  free boolean not null default true,                                      -- treino gratuito?
  instagram text check (instagram is null or char_length(instagram) <= 31),
  notes text check (notes is null or char_length(notes) <= 280),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  hidden boolean not null default false,                                   -- escondido por denúncias
  created_at timestamptz not null default now()
);
alter table public.spots enable row level security;
drop policy if exists "ler spots" on public.spots;
create policy "ler spots" on public.spots for select to anon using (not hidden);
drop policy if exists "cadastrar spot" on public.spots;
create policy "cadastrar spot" on public.spots for insert to anon with check (true);
revoke all on public.spots from anon;
grant select (id, name, kind, city, country, place, schedule, free, instagram, notes, lat, lng, created_at) on public.spots to anon;
grant insert (name, kind, city, country, place, schedule, free, instagram, notes, lat, lng) on public.spots to anon;

-- 2. Contra spam: mesmo nome na mesma cidade só uma vez; no máximo 20 spots novos por hora --------
create or replace function public.spots_antispam() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from spots where lower(name) = lower(new.name) and lower(city) = lower(new.city)) then
    raise exception 'spot_duplicado';
  end if;
  if (select count(*) from spots where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'limite_por_hora';
  end if;
  new.hidden := false;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists spots_antispam on public.spots;
create trigger spots_antispam before insert on public.spots
  for each row execute function public.spots_antispam();

-- 3. Denúncias de spots: 3 denúncias escondem o spot até você revisar ------------------------------
-- Para revisar: Table Editor > spot_reports. Para reexibir: Table Editor > spots > hidden = false.
create table if not exists public.spot_reports (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 40),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now()
);
alter table public.spot_reports enable row level security;
drop policy if exists "denunciar spot" on public.spot_reports;
create policy "denunciar spot" on public.spot_reports for insert to anon with check (true);
grant insert (spot_id, reason, note) on public.spot_reports to anon;

create or replace function public.spot_reports_hide() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from spot_reports where spot_id = new.spot_id) >= 3 then
    update spots set hidden = true where id = new.spot_id;
  end if;
  return new;
end $$;
drop trigger if exists spot_reports_hide on public.spot_reports;
create trigger spot_reports_hide after insert on public.spot_reports
  for each row execute function public.spot_reports_hide();
