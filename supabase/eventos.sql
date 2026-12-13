-- BreakVerso: agenda colaborativa. Breakers sugerem eventos; eles só aparecem depois que você aprova.
-- Rode uma vez no Supabase: SQL Editor > New query > cole tudo > Run. Pode rodar de novo sem problema.
-- Para aprovar: Table Editor > community_events > coluna approved = true (confira o site/Instagram antes).

-- 1. Tabela dos eventos sugeridos ------------------------------------------------------------------
create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  start_date date not null,
  end_date date not null,
  city text not null check (char_length(city) between 2 and 60),
  country text not null check (char_length(country) between 2 and 60),
  region text not null check (region in ('Europa', 'Américas', 'Ásia', 'África', 'Oceania')),
  kind text not null check (kind in ('Batalha', 'Festival', 'Workshops', 'Seletiva', 'Jam')),
  talk text not null check (talk in ('en', 'es', 'pt')),                           -- idioma da organização
  url text not null check (url ~ '^https://\S{4,200}$'),                       -- site ou Instagram do evento
  contact text check (contact is null or char_length(contact) <= 80),             -- quem sugeriu (opcional, não é público)
  approved boolean not null default false,                                         -- só aparece depois de aprovado
  created_at timestamptz not null default now(),
  check (end_date >= start_date and end_date <= start_date + 30)
);
alter table public.community_events enable row level security;
drop policy if exists "ler eventos aprovados" on public.community_events;
create policy "ler eventos aprovados" on public.community_events for select to anon using (approved and end_date >= current_date);
drop policy if exists "sugerir evento" on public.community_events;
create policy "sugerir evento" on public.community_events for insert to anon with check (true);
revoke all on public.community_events from anon;
grant select (id, name, start_date, end_date, city, country, region, kind, talk, url) on public.community_events to anon;
grant insert (name, start_date, end_date, city, country, region, kind, talk, url, contact) on public.community_events to anon;

-- 2. Contra spam: datas possíveis, sem repetir evento, no máximo 10 sugestões por hora -----------------
create or replace function public.community_events_antispam() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.start_date < current_date or new.start_date > current_date + 730 then
    raise exception 'data_invalida';
  end if;
  if exists (select 1 from community_events where lower(name) = lower(new.name) and start_date = new.start_date) then
    raise exception 'evento_duplicado';
  end if;
  if (select count(*) from community_events where created_at > now() - interval '1 hour') >= 10 then
    raise exception 'limite_por_hora';
  end if;
  new.approved := false;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists community_events_antispam on public.community_events;
create trigger community_events_antispam before insert on public.community_events
  for each row execute function public.community_events_antispam();

-- 3. Denúncias: 3 denúncias tiram o evento da agenda até você revisar ------------------------------
create table if not exists public.event_reports (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.community_events(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 40),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now()
);
alter table public.event_reports enable row level security;
drop policy if exists "denunciar evento" on public.event_reports;
create policy "denunciar evento" on public.event_reports for insert to anon with check (true);
grant insert (event_id, reason, note) on public.event_reports to anon;

create or replace function public.event_reports_hide() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from event_reports where event_id = new.event_id) >= 3 then
    update community_events set approved = false where id = new.event_id;
  end if;
  return new;
end $$;
drop trigger if exists event_reports_hide on public.event_reports;
create trigger event_reports_hide after insert on public.event_reports
  for each row execute function public.event_reports_hide();
