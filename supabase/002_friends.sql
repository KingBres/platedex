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
