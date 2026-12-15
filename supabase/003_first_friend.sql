-- Platedex: King Bres is everyone's first friend (like Tom on Myspace).
-- Run once in Supabase (SQL Editor > New query > paste > Run), after 002_friends.sql.
--
-- Every new player starts out friends with the founder. They can remove him,
-- but once removed he can never be added back (by either side).

create table if not exists public.app_settings (
  id boolean primary key default true check (id), -- one row only
  founder_id uuid references auth.users (id) on delete set null
);
insert into public.app_settings (id) values (true) on conflict do nothing;
alter table public.app_settings enable row level security;
grant select on public.app_settings to authenticated;
drop policy if exists "settings readable" on public.app_settings;
create policy "settings readable" on public.app_settings for select to authenticated using (true);

-- Players who removed the founder. No one can read or change this from the app.
create table if not exists public.founder_removals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  removed_at timestamptz not null default now()
);
alter table public.founder_removals enable row level security;

-- New player joins: make them friends with the founder
create or replace function public.befriend_founder() returns trigger
language plpgsql security definer set search_path = public as $$
declare f uuid;
begin
  select founder_id into f from public.app_settings;
  if f is null then
    -- First player to join (after setup or a reset) becomes the founder
    update public.app_settings set founder_id = new.id where id;
    return new;
  end if;
  if f <> new.id
     and not exists (select 1 from public.founder_removals where user_id = new.id) then
    insert into public.friendships (a, b) values (new.id, f), (f, new.id) on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists befriend_founder on public.profiles;
create trigger befriend_founder after insert on public.profiles
  for each row execute function public.befriend_founder();

-- Adding a friend: the founder can't come back once removed
create or replace function public.add_friend(code text) returns text
language plpgsql security definer set search_path = public as $$
declare
  other uuid;
  other_name text;
  f uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select id, name into other, other_name from public.profiles
    where friend_code = upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g'));
  if other is null then raise exception 'no player with that code'; end if;
  if other = auth.uid() then raise exception 'that is your own code'; end if;
  select founder_id into f from public.app_settings;
  if (other = f and exists (select 1 from public.founder_removals where user_id = auth.uid()))
     or (auth.uid() = f and exists (select 1 from public.founder_removals where user_id = other)) then
    raise exception 'founder removed for good';
  end if;
  insert into public.friendships (a, b) values (auth.uid(), other), (other, auth.uid())
    on conflict do nothing;
  return other_name;
end $$;

-- Removing a friend: if it's the founder, remember it forever
create or replace function public.remove_friend(other uuid) returns void
language plpgsql security definer set search_path = public as $$
declare f uuid;
begin
  select founder_id into f from public.app_settings;
  delete from public.friendships
   where (a = auth.uid() and b = other) or (a = other and b = auth.uid());
  if other = f then
    insert into public.founder_removals (user_id) values (auth.uid()) on conflict do nothing;
  elsif auth.uid() = f then
    insert into public.founder_removals (user_id) values (other) on conflict do nothing;
  end if;
end $$;

revoke all on function public.add_friend(text) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
grant execute on function public.add_friend(text) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;

-- Make someone the founder and befriend everyone who hasn't removed them.
-- Usage (after you've signed up in the app):
--   select public.set_founder('you@example.com');
create or replace function public.set_founder(founder_email text) returns text
language plpgsql security definer set search_path = public, auth as $$
declare f uuid; n int;
begin
  select id into f from auth.users where lower(email) = lower(founder_email);
  if f is null then raise exception 'no user with that email. Sign up in the app first.'; end if;
  update public.app_settings set founder_id = f where id;
  insert into public.friendships (a, b)
    select p.id, f from public.profiles p
     where p.id <> f and not exists (select 1 from public.founder_removals r where r.user_id = p.id)
    on conflict do nothing;
  insert into public.friendships (a, b)
    select f, p.id from public.profiles p
     where p.id <> f and not exists (select 1 from public.founder_removals r where r.user_id = p.id)
    on conflict do nothing;
  get diagnostics n = row_count;
  return 'Founder set. Befriended ' || n || ' players.';
end $$;
revoke all on function public.set_founder(text) from public, anon, authenticated;
