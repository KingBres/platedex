-- =====================================================================
-- DANGER: this file WIPES every player. The live game has real players now: never run it again.
-- PLATEDEX: ONE-TIME SETUP (and fresh start)
-- Paste this whole file into Supabase > SQL Editor > New query, then Run.
-- It sets everything up and WIPES all existing players and plates.
-- After it runs, the FIRST person to sign up in the app becomes the
-- founder: everyone's first friend. So sign up yourself first!
-- =====================================================================

-- Platedex: friends features.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

-- Each player's display name
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  created_at timestamptz not null default now()
);

-- Every plate each player has spotted
create table if not exists public.spots (
  user_id uuid not null references auth.users (id) on delete cascade,
  plate_id text not null check (char_length(plate_id) <= 64),
  spotted_at timestamptz not null default now(),
  primary key (user_id, plate_id)
);
create index if not exists spots_plate_idx on public.spots (plate_id, spotted_at);

-- Let the app reach these tables (row level security below still limits what each player can change).
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.spots to authenticated;

alter table public.profiles enable row level security;
alter table public.spots enable row level security;

-- Signed-in players can see everyone (it's a friends group), but only change their own rows.
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "spots readable" on public.spots;
create policy "spots readable" on public.spots for select to authenticated using (true);
drop policy if exists "own spots insert" on public.spots;
create policy "own spots insert" on public.spots for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "own spots update" on public.spots;
create policy "own spots update" on public.spots for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own spots delete" on public.spots;
create policy "own spots delete" on public.spots for delete to authenticated using (auth.uid() = user_id);


-- Platedex: friends-only crew.
-- Run once in Supabase (SQL Editor > New query > paste > Run), after schema.sql.
-- After this, players only see themselves and the friends they've added by code.

-- 1. Every player gets a short friend code to share
create or replace function public.gen_friend_code() returns text
language plpgsql as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- no 0/O or 1/I mix-ups
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where friend_code = code);
  end loop;
  return code;
end $$;

alter table public.profiles add column if not exists friend_code text;
update public.profiles set friend_code = public.gen_friend_code() where friend_code is null;
alter table public.profiles alter column friend_code set default public.gen_friend_code();
alter table public.profiles alter column friend_code set not null;
create unique index if not exists profiles_friend_code_key on public.profiles (friend_code);

-- 2. Friendships, stored both ways (a is friends with b, and b with a)
create table if not exists public.friendships (
  a uuid not null references auth.users (id) on delete cascade,
  b uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
alter table public.friendships enable row level security;
grant select on public.friendships to authenticated;
drop policy if exists "see own friendships" on public.friendships;
create policy "see own friendships" on public.friendships for select to authenticated using (a = auth.uid());

create or replace function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.friendships where a = auth.uid() and b = other);
$$;

-- 3. Only see yourself and your friends
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_friend(id));

drop policy if exists "spots readable" on public.spots;
create policy "spots readable" on public.spots for select to authenticated
  using (user_id = auth.uid() or public.is_friend(user_id));

-- Players can't change their own friend code
revoke update on public.profiles from authenticated;
grant update (name) on public.profiles to authenticated;

-- 4. Add a friend by their code (both of you become friends)
create or replace function public.add_friend(code text) returns text
language plpgsql security definer set search_path = public as $$
declare
  other uuid;
  other_name text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select id, name into other, other_name from public.profiles
    where friend_code = upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g'));
  if other is null then raise exception 'no player with that code'; end if;
  if other = auth.uid() then raise exception 'that is your own code'; end if;
  insert into public.friendships (a, b) values (auth.uid(), other), (other, auth.uid())
    on conflict do nothing;
  return other_name;
end $$;

-- 5. Remove a friend (removes it for both of you)
create or replace function public.remove_friend(other uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.friendships
   where (a = auth.uid() and b = other) or (a = other and b = auth.uid());
$$;

revoke all on function public.add_friend(text) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
grant execute on function public.add_friend(text) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.is_friend(uuid) to authenticated;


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


-- Platedex: WIPE EVERYTHING. Deletes every player, every spotted plate and every friendship.
-- This cannot be undone. Run in Supabase (SQL Editor > New query > paste > Run).
-- Tables, rules and settings stay; only the data is removed.

delete from public.spots;
delete from public.friendships;
delete from public.founder_removals;
delete from public.profiles;
update public.app_settings set founder_id = null where id;
delete from auth.users;
