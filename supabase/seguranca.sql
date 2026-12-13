-- BreakVerso: segurança do mural, denúncias e "Fale com a gente".
-- Rode uma vez no Supabase: SQL Editor > New query > cole tudo > Run.
-- Pode rodar de novo sem problema. Precisa ter rodado antes mural-supabase.sql e mural-editar.sql.

-- 1. Perfis escondidos (por denúncia) não aparecem no mural --------------------------------
alter table public.partners add column if not exists hidden boolean not null default false;
drop policy if exists "ler perfis recentes" on public.partners;
create policy "ler perfis recentes" on public.partners for select to anon
  using (created_at > now() - interval '60 days' and not hidden);

-- 2. Contra spam: um perfil por Instagram a cada 20 horas e no máximo 30 perfis novos por hora --
create or replace function public.partners_antispam() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from partners where lower(instagram) = lower(new.instagram) and created_at > now() - interval '20 hours') then
    raise exception 'perfil_duplicado';
  end if;
  if (select count(*) from partners where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'limite_por_hora';
  end if;
  new.hidden := false;          -- ninguém publica já escondido
  new.created_at := now();      -- a data vem do servidor, não do site
  return new;
end $$;
drop trigger if exists partners_antispam on public.partners;
create trigger partners_antispam before insert on public.partners
  for each row execute function public.partners_antispam();

-- 3. Denúncias: 3 denúncias escondem o perfil até você revisar --------------------------------
-- Para revisar: Table Editor > reports. Para reexibir um perfil: Table Editor > partners > hidden = false.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 40),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
drop policy if exists "enviar denuncia" on public.reports;
create policy "enviar denuncia" on public.reports for insert to anon with check (true);
grant insert (partner_id, reason, note) on public.reports to anon;

create or replace function public.reports_hide() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from reports where partner_id = new.partner_id) >= 3 then
    update partners set hidden = true where id = new.partner_id;
  end if;
  return new;
end $$;
drop trigger if exists reports_hide on public.reports;
create trigger reports_hide after insert on public.reports
  for each row execute function public.reports_hide();

-- 4. Fale com a gente: bugs, sugestões e pedidos sobre dados -----------------------------------
-- Para ler: Table Editor > feedback.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('bug', 'sugestao', 'dados', 'outro')),
  message text not null check (char_length(message) between 5 and 1000),
  contact text check (contact is null or char_length(contact) <= 120),
  lang text check (lang is null or char_length(lang) <= 5),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists "enviar mensagem" on public.feedback;
create policy "enviar mensagem" on public.feedback for insert to anon with check (true);
grant insert (kind, message, contact, lang) on public.feedback to anon;
