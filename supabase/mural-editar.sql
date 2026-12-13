-- BreakVerso: permite editar e apagar o próprio perfil do mural.
-- Rode uma vez no Supabase: SQL Editor > New query > cole tudo > Run.

alter table public.partners add column if not exists edit_token text
  check (edit_token is null or char_length(edit_token) between 32 and 64);

-- O código de edição nunca pode ser lido pelo site: só as colunas públicas.
revoke select on public.partners from anon;
grant select (id, created_at, name, city, country, crew, speaks, wants, level, availability, instagram, bio) on public.partners to anon;
grant insert on public.partners to anon;

create or replace function public.update_partner(p_id uuid, p_token text, p jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update partners set
    name = p->>'name', instagram = p->>'instagram',
    city = nullif(p->>'city',''), country = nullif(p->>'country',''), crew = nullif(p->>'crew',''),
    level = nullif(p->>'level',''), speaks = nullif(p->>'speaks',''), wants = nullif(p->>'wants',''),
    availability = nullif(p->>'availability',''), bio = nullif(p->>'bio',''), created_at = now()
  where id = p_id and edit_token is not null and edit_token = p_token;
  return found;
end $$;

create or replace function public.delete_partner(p_id uuid, p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from partners where id = p_id and edit_token is not null and edit_token = p_token;
  return found;
end $$;

revoke execute on function public.update_partner(uuid, text, jsonb), public.delete_partner(uuid, text) from public;
grant execute on function public.update_partner(uuid, text, jsonb), public.delete_partner(uuid, text) to anon;
