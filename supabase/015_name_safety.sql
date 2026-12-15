-- 015: Name safety. Additive only. Snapshot taken first.
-- 1) Bad-word filter on player and club names (catches leetspeak like 5h1t).
-- 2) Players can report a name; only the founder sees reports.
-- 3) The founder can reset a bad name with one tap; the player is asked to pick a new one.

create table if not exists public.banned_words (word text primary key, whole boolean not null default false);
alter table public.banned_words enable row level security;   -- no policies: the app can't read the list
-- whole = only when it is the whole word (so "Cassidy" and "Dickens" are fine)
insert into public.banned_words (word, whole) values
  ('fuck', false), ('shit', false), ('cunt', false), ('nigg', false), ('nigga', false), ('faggot', false), ('fagot', false),
  ('retard', false), ('whore', false), ('slut', false), ('bitch', false), ('bastard', false), ('motherf', false),
  ('chink', false), ('spic', true), ('kike', false), ('wetback', false), ('tranny', false), ('dyke', true),
  ('coon', true), ('gook', true), ('beaner', false), ('raghead', false), ('towelhead', false), ('cracker', true),
  ('nazi', false), ('hitler', false), ('kkk', false), ('rapist', true), ('rape', true), ('pedo', true), ('pedophile', false), ('molest', false),
  ('porn', false), ('pussy', false), ('penis', false), ('vagina', false), ('dildo', false), ('jizz', false), ('cum', true),
  ('ass', true), ('asshole', false), ('dick', true), ('dickhead', false), ('cock', true), ('cocksucker', false),
  ('tits', true), ('titties', false), ('boobs', false), ('fag', true), ('homo', true), ('twat', false), ('wanker', false), ('prick', true)
  on conflict do nothing;

create or replace function public.name_ok(n text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare raw text; col text; w_raw text[]; w_col text[]; b record;
begin
  if n is null then return true; end if;
  -- lower case and undo leetspeak; also try with repeated letters collapsed ("shiiit")
  raw := translate(lower(n), '013457@$!|', 'oieastasil');
  col := regexp_replace(raw, '([a-z])\1+', '\1', 'g');
  w_raw := regexp_split_to_array(btrim(regexp_replace(raw, '[^a-z]+', ' ', 'g')), ' ');
  w_col := regexp_split_to_array(btrim(regexp_replace(col, '[^a-z]+', ' ', 'g')), ' ');
  raw := regexp_replace(raw, '[^a-z]', '', 'g');
  col := regexp_replace(col, '[^a-z]', '', 'g');
  for b in select word, whole from public.banned_words loop
    if b.whole then
      if b.word = any(w_raw) or b.word = any(w_col) then return false; end if;
    elsif position(b.word in raw) > 0 or position(b.word in col) > 0 then return false; end if;
  end loop;
  return true;
end $$;

create or replace function public.check_name() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.name_ok(new.name) then raise exception 'name not allowed' using errcode = 'P0001'; end if;
  return new;
end $$;
drop trigger if exists check_profile_name on public.profiles;
create trigger check_profile_name before insert or update of name on public.profiles for each row execute function public.check_name();
drop trigger if exists check_club_name on public.clubs;
create trigger check_club_name before insert or update of name on public.clubs for each row execute function public.check_name();

-- Reset flag: set by the founder, cleared when the player picks a new name.
alter table public.profiles add column if not exists must_rename boolean not null default false;
create or replace function public.clear_must_rename() returns trigger
language plpgsql as $$
begin
  if new.name is distinct from old.name and current_setting('platedex.reset', true) is distinct from '1' then new.must_rename := false; end if;
  return new;
end $$;
drop trigger if exists clear_must_rename on public.profiles;
create trigger clear_must_rename before update of name on public.profiles for each row execute function public.clear_must_rename();

create table if not exists public.name_reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_user uuid references auth.users(id) on delete cascade,
  target_club bigint references public.clubs(id) on delete cascade,
  reported_name text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check ((target_user is null) <> (target_club is null))
);
alter table public.name_reports enable row level security;  -- only reachable through the functions below

create or replace function public.report_name(kind text, target text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.name_reports where reporter = auth.uid() and created_at > now() - interval '1 day') >= 20 then
    raise exception 'too many reports today';
  end if;
  if kind = 'user' then
    insert into public.name_reports (target_user, reported_name)
      select id, name from public.profiles where id = target::uuid and id <> auth.uid()
      and not exists (select 1 from public.name_reports r where r.reporter = auth.uid() and r.target_user = target::uuid and r.resolved_at is null);
  elsif kind = 'club' then
    insert into public.name_reports (target_club, reported_name)
      select id, name from public.clubs where id = target::bigint
      and not exists (select 1 from public.name_reports r where r.reporter = auth.uid() and r.target_club = target::bigint and r.resolved_at is null);
  end if;
end $$;

create or replace function public.is_founder() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_settings where founder_id = auth.uid());
$$;

create or replace function public.founder_reports() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_founder() then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(x order by x->>'last' desc), '[]') from (
    select jsonb_build_object('kind', case when target_user is not null then 'user' else 'club' end,
      'id', coalesce(target_user::text, target_club::text),
      'name', coalesce((select name from public.profiles where id = target_user), (select name from public.clubs where id = target_club), max(reported_name)),
      'count', count(*), 'last', max(created_at)) x
    from public.name_reports where resolved_at is null group by target_user, target_club) q);
end $$;

create or replace function public.founder_resolve(kind text, target text, reset boolean) returns void
language plpgsql security definer set search_path = public as $$
declare tag text := upper(substr(md5(random()::text), 1, 4));
begin
  if not public.is_founder() then raise exception 'founder only'; end if;
  if reset then
    perform set_config('platedex.reset', '1', true);
    if kind = 'user' then update public.profiles set name = 'Spotter ' || tag, must_rename = true where id = target::uuid;
    else update public.clubs set name = 'Club ' || tag where id = target::bigint; end if;
  end if;
  update public.name_reports set resolved_at = now()
    where resolved_at is null and ((kind = 'user' and target_user = target::uuid) or (kind = 'club' and target_club = target::bigint));
end $$;

-- Clubs can be renamed by any member (so a reset club can pick a new name).
create or replace function public.rename_club(new_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.clubs set name = btrim(new_name) where id = public.my_club_id();
end $$;

revoke all on function public.name_ok(text), public.report_name(text, text), public.is_founder(), public.founder_reports(), public.founder_resolve(text, text, boolean), public.rename_club(text) from public, anon;
grant execute on function public.name_ok(text), public.report_name(text, text), public.is_founder(), public.founder_reports(), public.founder_resolve(text, text, boolean), public.rename_club(text) to authenticated;
