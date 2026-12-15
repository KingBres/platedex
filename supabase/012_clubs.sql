-- 012: Clubs. Players join one club by code, work together on a weekly challenge,
-- and the club earns rewards (club cap for a weekly win, season jacket for 3 wins in a month).
-- Additive only. Snapshot taken first.
create table if not exists public.clubs (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 2 and 24),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.club_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  club_id bigint not null references public.clubs(id) on delete cascade,
  joined_at timestamptz not null default now()
);
create table if not exists public.club_wins (
  club_id bigint not null references public.clubs(id) on delete cascade,
  week date not null,
  kind text not null,
  target int not null,
  reached int not null,
  won_at timestamptz not null default now(),
  primary key (club_id, week)
);
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.club_wins enable row level security;

create or replace function public.my_club_id() returns bigint
language sql stable security definer set search_path = public as $$
  select club_id from public.club_members where user_id = auth.uid();
$$;
drop policy if exists "own club readable" on public.clubs;
create policy "own club readable" on public.clubs for select using (id = public.my_club_id());
drop policy if exists "club members readable" on public.club_members;
create policy "club members readable" on public.club_members for select using (club_id = public.my_club_id());
drop policy if exists "club wins readable" on public.club_wins;
create policy "club wins readable" on public.club_wins for select using (club_id = public.my_club_id());

insert into public.award_gear (slot, item, fallback, label) values
  ('hat', 'clubcap', 'none', 'Club cap'), ('shirt', 'seasonjacket', 'tee', 'Season champ jacket')
  on conflict do nothing;

create or replace function public.create_club(club_name text) returns text
language plpgsql security definer set search_path = public as $$
declare c text; new_id bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.club_members where user_id = auth.uid()) then raise exception 'leave your club first'; end if;
  loop
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') into c from generate_series(1, 6);
    exit when c ~ '^[A-Z0-9]{6}$' and not exists (select 1 from public.clubs where code = c);
  end loop;
  insert into public.clubs (name, code, created_by) values (btrim(club_name), c, auth.uid()) returning id into new_id;
  insert into public.club_members (user_id, club_id) values (auth.uid(), new_id);
  return c;
end $$;

create or replace function public.join_club(club_code text) returns text
language plpgsql security definer set search_path = public as $$
declare cl record; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into cl from public.clubs where code = upper(regexp_replace(club_code, '[^A-Za-z0-9]', '', 'g'));
  if cl.id is null then raise exception 'no club with that code'; end if;
  if exists (select 1 from public.club_members where user_id = auth.uid()) then raise exception 'leave your club first'; end if;
  select count(*) into n from public.club_members where club_id = cl.id;
  if n >= 30 then raise exception 'that club is full'; end if;
  insert into public.club_members (user_id, club_id) values (auth.uid(), cl.id);
  return cl.name;
end $$;

create or replace function public.leave_club() returns void
language plpgsql security definer set search_path = public as $$
declare cid bigint;
begin
  delete from public.club_members where user_id = auth.uid() returning club_id into cid;
  -- An empty club goes away (its wins with it); rewards already earned are kept.
  if cid is not null and not exists (select 1 from public.club_members where club_id = cid) then
    delete from public.clubs where id = cid;
  end if;
end $$;

-- Everything the club page needs, and it hands out rewards when a goal is reached.
create or replace function public.club_info() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cid bigint := public.my_club_id();
  cl record; wk date; n int; kind text; target int; reached int; contrib jsonb; won boolean;
  season_wins int;
begin
  if cid is null then return null; end if;
  select * into cl from public.clubs where id = cid;
  wk := date_trunc('week', (now() at time zone 'America/New_York'))::date;
  select count(*) into n from public.club_members where club_id = cid;
  kind := (array['plates', 'states', 'bingo'])[1 + (extract(week from wk)::int % 3)];
  if kind = 'plates' then
    target := least(60, greatest(10, 5 * n));
    select count(*) into reached from public.spots s join public.club_members m on m.user_id = s.user_id
      where m.club_id = cid and s.spotted_at >= wk;
    select coalesce(jsonb_object_agg(m.user_id, coalesce(x.k, 0)), '{}') into contrib from public.club_members m
      left join (select user_id, count(*) k from public.spots where spotted_at >= wk group by user_id) x on x.user_id = m.user_id
      where m.club_id = cid;
  elsif kind = 'states' then
    target := least(20, 4 + 2 * n);
    select count(distinct upper(split_part(s.plate_id, '-', 1))) into reached from public.spots s
      join public.club_members m on m.user_id = s.user_id where m.club_id = cid and s.spotted_at >= wk;
    select coalesce(jsonb_object_agg(m.user_id, coalesce(x.k, 0)), '{}') into contrib from public.club_members m
      left join (select user_id, count(distinct split_part(plate_id, '-', 1)) k from public.spots where spotted_at >= wk group by user_id) x on x.user_id = m.user_id
      where m.club_id = cid;
  else
    target := least(40, greatest(6, 4 * n));
    select coalesce(sum(greatest(0, coalesce((p.bingo -> to_char(wk, 'YYYY-MM-DD') ->> 'hits')::int, 0) - 1)), 0) into reached
      from public.profiles p join public.club_members m on m.user_id = p.id where m.club_id = cid;
    select coalesce(jsonb_object_agg(m.user_id, greatest(0, coalesce((p.bingo -> to_char(wk, 'YYYY-MM-DD') ->> 'hits')::int, 0) - 1)), '{}') into contrib
      from public.club_members m join public.profiles p on p.id = m.user_id where m.club_id = cid;
  end if;
  won := exists (select 1 from public.club_wins where club_id = cid and week = wk);
  if not won and reached >= target then
    insert into public.club_wins (club_id, week, kind, target, reached) values (cid, wk, kind, target, reached) on conflict do nothing;
    insert into public.gear_awards (user_id, slot, item, note)
      select user_id, 'hat', 'clubcap', 'Club weekly win: ' || cl.name from public.club_members where club_id = cid
      on conflict do nothing;
    won := true;
  end if;
  select count(*) into season_wins from public.club_wins where club_id = cid and date_trunc('month', week) = date_trunc('month', wk);
  if season_wins >= 3 then
    insert into public.gear_awards (user_id, slot, item, note)
      select user_id, 'shirt', 'seasonjacket', 'Club season champs: ' || cl.name from public.club_members where club_id = cid
      on conflict do nothing;
  end if;
  return jsonb_build_object(
    'id', cl.id, 'name', cl.name, 'code', cl.code, 'week', wk,
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'avatar', p.avatar) order by m.joined_at), '[]')
                from public.club_members m join public.profiles p on p.id = m.user_id where m.club_id = cid),
    'challenge', jsonb_build_object('kind', kind, 'target', target, 'reached', reached, 'won', won, 'contrib', contrib),
    'wins', (select coalesce(jsonb_agg(jsonb_build_object('week', w.week, 'kind', w.kind) order by w.week desc), '[]') from public.club_wins w where w.club_id = cid),
    'season_wins', season_wins);
end $$;

revoke all on function public.create_club(text), public.join_club(text), public.leave_club(), public.club_info(), public.my_club_id() from public, anon;
grant execute on function public.create_club(text), public.join_club(text), public.leave_club(), public.club_info(), public.my_club_id() to authenticated;

-- Backups also keep clubs.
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
      'friend_requests', (select coalesce(jsonb_agg(to_jsonb(q)), '[]') from public.friend_requests q),
      'reactions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.reactions x),
      'clubs', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.clubs c),
      'club_members', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from public.club_members m),
      'club_wins', (select coalesce(jsonb_agg(to_jsonb(w)), '[]') from public.club_wins w),
      'gear_awards', (select coalesce(jsonb_agg(to_jsonb(g)), '[]') from public.gear_awards g))
  ) returning id into new_id;
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
