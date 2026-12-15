-- 010: friend requests (meet friends of friends without codes), shared road trips, weekly bingo scores.
-- Additive only: new tables/columns with defaults. Snapshot taken first.

-- Weekly bingo score per player: { "2026-12-14": {"hits":3,"lines":0,"full":false} }
alter table public.profiles add column if not exists bingo jsonb not null default '{}'::jsonb;

-- Finished road trips (no location: just counts, states and the best plate)
create table if not exists public.trips (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  spotted int not null default 0 check (spotted between 0 and 10000),
  fresh int not null default 0 check (fresh between 0 and 10000),
  states text[] not null default '{}' check (cardinality(states) <= 60),
  best text check (char_length(best) <= 60),
  unique (user_id, started_at)
);
alter table public.trips enable row level security;
drop policy if exists "trips readable" on public.trips;
create policy "trips readable" on public.trips for select using (user_id = auth.uid() or public.is_friend(user_id));
drop policy if exists "own trips insert" on public.trips;
create policy "own trips insert" on public.trips for insert with check (user_id = auth.uid());
drop policy if exists "own trips delete" on public.trips;
create policy "own trips delete" on public.trips for delete using (user_id = auth.uid());

-- Friend requests: ask, the other person accepts. Nobody gets added without saying yes.
create table if not exists public.friend_requests (
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);
alter table public.friend_requests enable row level security;
drop policy if exists "requests readable" on public.friend_requests;
create policy "requests readable" on public.friend_requests for select using (from_id = auth.uid() or to_id = auth.uid());

-- Suggestions now also go through the founder (everyone's first friend), so two of
-- King Bres's friends can find each other. Mutual count leaves the founder out.
drop function if exists public.friend_suggestions();
create function public.friend_suggestions() returns table (id uuid, name text, avatar jsonb, mutual int, via_founder boolean, requested boolean, wants_me boolean)
language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as uid), f as (select founder_id from public.app_settings limit 1),
  mine as (select b from public.friendships, me where a = me.uid),
  cand as (
    select x.b as id, x.a as via from public.friendships x, me
    where x.a in (select b from mine) and x.b <> me.uid and x.b not in (select b from mine)
  )
  select p.id, p.name, p.avatar,
    count(distinct c.via) filter (where c.via is distinct from (select founder_id from f))::int as mutual,
    bool_or(c.via = (select founder_id from f)) as via_founder,
    exists (select 1 from public.friend_requests r, me where r.from_id = me.uid and r.to_id = p.id) as requested,
    exists (select 1 from public.friend_requests r, me where r.to_id = me.uid and r.from_id = p.id) as wants_me
  from cand c join public.profiles p on p.id = c.id
  where p.id is distinct from (select founder_id from f)
  group by p.id, p.name, p.avatar
  order by wants_me desc, mutual desc, p.name
  limit 30;
$$;
revoke all on function public.friend_suggestions() from public, anon;
grant execute on function public.friend_suggestions() to authenticated;

-- Ask to be crew. If they already asked you, you become friends right away.
create or replace function public.request_friend(other uuid) returns text
language plpgsql security definer set search_path = public as $$
declare other_name text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.friend_suggestions() s where s.id = other) then
    raise exception 'not a friend of a friend';
  end if;
  select name into other_name from public.profiles where id = other;
  if exists (select 1 from public.friend_requests where from_id = other and to_id = auth.uid()) then
    insert into public.friendships (a, b) values (auth.uid(), other), (other, auth.uid()) on conflict do nothing;
    delete from public.friend_requests where (from_id = other and to_id = auth.uid()) or (from_id = auth.uid() and to_id = other);
    return 'friends:' || other_name;
  end if;
  insert into public.friend_requests (from_id, to_id) values (auth.uid(), other) on conflict do nothing;
  return 'requested:' || other_name;
end $$;
revoke all on function public.request_friend(uuid) from public, anon;
grant execute on function public.request_friend(uuid) to authenticated;

-- Older app versions call this; it now sends a request instead of adding instantly.
create or replace function public.add_suggested_friend(other uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  return split_part(public.request_friend(other), ':', 2);
end $$;

-- Incoming requests with the asker's name and look.
create or replace function public.my_requests() returns table (id uuid, name text, avatar jsonb, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.avatar, r.created_at from public.friend_requests r join public.profiles p on p.id = r.from_id
  where r.to_id = auth.uid() order by r.created_at desc;
$$;
revoke all on function public.my_requests() from public, anon;
grant execute on function public.my_requests() to authenticated;

create or replace function public.answer_request(other uuid, accept boolean) returns text
language plpgsql security definer set search_path = public as $$
declare other_name text;
begin
  if not exists (select 1 from public.friend_requests where from_id = other and to_id = auth.uid()) then
    raise exception 'no such request';
  end if;
  select name into other_name from public.profiles where id = other;
  if accept then
    insert into public.friendships (a, b) values (auth.uid(), other), (other, auth.uid()) on conflict do nothing;
  end if;
  delete from public.friend_requests where (from_id = other and to_id = auth.uid()) or (from_id = auth.uid() and to_id = other);
  return other_name;
end $$;
revoke all on function public.answer_request(uuid, boolean) from public, anon;
grant execute on function public.answer_request(uuid, boolean) to authenticated;

-- Backups also keep trips and requests.
alter table backup.snapshots add column if not exists extra jsonb;
create or replace function backup.take_snapshot(why text default 'daily') returns bigint
language plpgsql security definer set search_path = public, backup as $$
declare new_id bigint;
begin
  insert into backup.snapshots (label, users, profiles, spots, friendships, founder_removals, app_settings, extra)
  values (
    why,
    (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', email, 'created_at', created_at)), '[]') from auth.users),
    (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from public.profiles p),
    (select coalesce(jsonb_agg(to_jsonb(s)), '[]') from public.spots s),
    (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.friendships f),
    (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.founder_removals r),
    (select coalesce(jsonb_agg(to_jsonb(a)), '[]') from public.app_settings a),
    jsonb_build_object(
      'trips', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.trips t),
      'friend_requests', (select coalesce(jsonb_agg(to_jsonb(q)), '[]') from public.friend_requests q))
  ) returning id into new_id;
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
