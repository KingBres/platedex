-- 017: Fair play for competitions (club goals, club standings). Additive only.
-- 1) Daily cap: only each player's first 5 new plates per day (New York time) count.
-- 2) Witness bonus: a plate logged in a road-trip party that someone else in the car
--    confirms ("I saw it too") counts double.
-- 3) Final stretch: on Sundays (the last day of the Mon-Sun week) progress is hidden.
-- Collecting itself is never capped; this only changes competition scoring.

create table if not exists public.party_witness (
  spot_id bigint not null references public.party_spots(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (spot_id, user_id)
);
alter table public.party_witness enable row level security;
drop policy if exists "witness readable" on public.party_witness;
create policy "witness readable" on public.party_witness for select using (
  exists (select 1 from public.party_spots s where s.id = spot_id and public.in_party(s.party_id)));
grant select on public.party_witness to authenticated;

-- "I saw it too" on someone else's spot in your car. Tap again to take it back.
create or replace function public.witness_spot(sid bigint) returns boolean
language plpgsql security definer set search_path = public as $$
declare s record;
begin
  select ps.*, p.ended_at into s from public.party_spots ps join public.parties p on p.id = ps.party_id where ps.id = sid;
  if s is null or not public.in_party(s.party_id) then raise exception 'not in that party'; end if;
  if s.user_id = auth.uid() then raise exception 'cannot witness your own spot'; end if;
  if s.ended_at is not null and s.ended_at < now() - interval '1 hour' then raise exception 'party ended'; end if;
  if exists (select 1 from public.party_witness where spot_id = sid and user_id = auth.uid()) then
    delete from public.party_witness where spot_id = sid and user_id = auth.uid();
    return false;
  end if;
  insert into public.party_witness (spot_id, user_id) values (sid, auth.uid());
  return true;
end $$;

-- Party board now carries spot ids and who witnessed each.
create or replace function public.party_info(pid bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.in_party(pid) then raise exception 'not in that party'; end if;
  return (select jsonb_build_object(
    'id', p.id, 'code', p.code, 'host', p.host, 'ended', p.ended_at is not null, 'started', p.created_at,
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'name', pr.name, 'avatar', pr.avatar) order by m.joined_at), '[]')
                from public.party_members m join public.profiles pr on pr.id = m.user_id where m.party_id = p.id),
    'spots', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'u', s.user_id, 'p', s.plate_id, 'k', s.kind, 't', s.at,
                'w', (select coalesce(jsonb_agg(w.user_id), '[]') from public.party_witness w where w.spot_id = s.id)) order by s.at), '[]')
              from public.party_spots s where s.party_id = p.id))
    from public.parties p where p.id = pid);
end $$;

-- Competition-counted spots for a set of players in [wk, wk + 7 days): capped at 5 per
-- player per day, worth 2 when witnessed in a party.
create or replace function public.fair_spots(uids uuid[], wk date)
returns table (user_id uuid, plate_id text, pts int)
language sql stable security definer set search_path = public as $$
  with s as (
    select s.user_id, s.plate_id, s.spotted_at,
      row_number() over (partition by s.user_id, (s.spotted_at at time zone 'America/New_York')::date order by s.spotted_at) as n
    from public.spots s
    where s.user_id = any(uids)
      and s.spotted_at >= (wk::timestamp at time zone 'America/New_York')
      and s.spotted_at < ((wk + 7)::timestamp at time zone 'America/New_York'))
  select s.user_id, s.plate_id,
    1 + (exists (select 1 from public.party_spots ps join public.party_witness w on w.spot_id = ps.id
                 where ps.user_id = s.user_id and ps.plate_id = s.plate_id and ps.kind = 'new' and w.user_id <> s.user_id))::int
  from s where s.n <= 5;
$$;

-- One club's progress for one week.
create or replace function public.club_progress(cid bigint, wk date)
returns table (kind text, target int, reached int, contrib jsonb)
language plpgsql stable security definer set search_path = public as $$
declare n int; uids uuid[];
begin
  select count(*), array_agg(m.user_id) into n, uids from public.club_members m where m.club_id = cid;
  kind := (array['plates', 'states', 'bingo'])[1 + (extract(week from wk)::int % 3)];
  if kind = 'plates' then
    target := least(60, greatest(10, 5 * n));
    select coalesce(sum(f.pts), 0) into reached from public.fair_spots(uids, wk) f;
    select coalesce(jsonb_object_agg(u, coalesce(x.k, 0)), '{}') into contrib from unnest(uids) u
      left join (select f.user_id, sum(f.pts) k from public.fair_spots(uids, wk) f group by f.user_id) x on x.user_id = u;
  elsif kind = 'states' then
    target := least(20, 4 + 2 * n);
    select count(distinct upper(split_part(f.plate_id, '-', 1))) into reached from public.fair_spots(uids, wk) f;
    select coalesce(jsonb_object_agg(u, coalesce(x.k, 0)), '{}') into contrib from unnest(uids) u
      left join (select f.user_id, count(distinct split_part(f.plate_id, '-', 1)) k from public.fair_spots(uids, wk) f group by f.user_id) x on x.user_id = u;
  else
    target := least(40, greatest(6, 4 * n));
    select coalesce(sum(greatest(0, coalesce((p.bingo -> to_char(wk, 'YYYY-MM-DD') ->> 'hits')::int, 0) - 1)), 0) into reached
      from public.profiles p where p.id = any(uids);
    select coalesce(jsonb_object_agg(p.id, greatest(0, coalesce((p.bingo -> to_char(wk, 'YYYY-MM-DD') ->> 'hits')::int, 0) - 1)), '{}') into contrib
      from public.profiles p where p.id = any(uids);
  end if;
  return next;
end $$;

-- Award a week's win (cap + jacket) if reached and not yet recorded.
create or replace function public.club_award(cid bigint, wk date) returns boolean
language plpgsql security definer set search_path = public as $$
declare pr record; cname text; wins int;
begin
  if exists (select 1 from public.club_wins where club_id = cid and week = wk) then return true; end if;
  select * into pr from public.club_progress(cid, wk);
  if pr.reached < pr.target then return false; end if;
  select name into cname from public.clubs where id = cid;
  insert into public.club_wins (club_id, week, kind, target, reached) values (cid, wk, pr.kind, pr.target, pr.reached) on conflict do nothing;
  insert into public.gear_awards (user_id, slot, item, note)
    select user_id, 'hat', 'clubcap', 'Club weekly win: ' || cname from public.club_members where club_id = cid on conflict do nothing;
  select count(*) into wins from public.club_wins where club_id = cid and date_trunc('month', week) = date_trunc('month', wk);
  if wins >= 3 then
    insert into public.gear_awards (user_id, slot, item, note)
      select user_id, 'shirt', 'seasonjacket', 'Club season champs: ' || cname from public.club_members where club_id = cid on conflict do nothing;
  end if;
  return true;
end $$;

create or replace function public.final_stretch() returns boolean
language sql stable as $$ select extract(isodow from (now() at time zone 'America/New_York')) = 7 $$;

create or replace function public.club_info() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cid bigint := public.my_club_id();
  cl record; wk date; pr record; won boolean; hide boolean := public.final_stretch(); season_wins int;
begin
  if cid is null then return null; end if;
  select * into cl from public.clubs where id = cid;
  wk := date_trunc('week', (now() at time zone 'America/New_York'))::date;
  perform public.club_award(cid, wk - 7); -- a goal finished late last week still counts
  won := public.club_award(cid, wk);
  select * into pr from public.club_progress(cid, wk);
  select count(*) into season_wins from public.club_wins where club_id = cid and date_trunc('month', week) = date_trunc('month', wk);
  return jsonb_build_object(
    'id', cl.id, 'name', cl.name, 'code', cl.code, 'week', wk,
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'avatar', p.avatar) order by m.joined_at), '[]')
                from public.club_members m join public.profiles p on p.id = m.user_id where m.club_id = cid),
    'challenge', jsonb_build_object('kind', pr.kind, 'target', pr.target,
       'reached', case when hide and not won then null else pr.reached end, 'won', won,
       'contrib', case when hide and not won then '{}'::jsonb else pr.contrib end, 'hidden', hide and not won),
    'wins', (select coalesce(jsonb_agg(jsonb_build_object('week', w.week, 'kind', w.kind) order by w.week desc), '[]') from public.club_wins w where w.club_id = cid),
    'season_wins', season_wins);
end $$;

create or replace function public.club_standings() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  wk date := date_trunc('week', (now() at time zone 'America/New_York'))::date;
  mine bigint := public.my_club_id(); hide boolean := public.final_stretch();
  out jsonb := '[]'; c record; n int; pr record; won boolean;
begin
  if auth.uid() is null then return '[]'; end if;
  for c in select id, name from public.clubs loop
    select count(*) into n from public.club_members where club_id = c.id;
    if n = 0 then continue; end if;
    select * into pr from public.club_progress(c.id, wk);
    won := exists (select 1 from public.club_wins w where w.club_id = c.id and w.week = wk);
    out := out || jsonb_build_array(jsonb_build_object(
      'id', c.id, 'name', c.name, 'size', n, 'kind', pr.kind, 'target', pr.target,
      'reached', case when hide and not won then null else pr.reached end, 'won', won, 'hidden', hide and not won,
      'wins', (select count(*) from public.club_wins w where w.club_id = c.id),
      'season', (select count(*) from public.club_wins w where w.club_id = c.id and date_trunc('month', w.week) = date_trunc('month', wk)),
      'mine', coalesce(c.id = mine, false)));
  end loop;
  return coalesce((select jsonb_agg(x order by (x->>'won')::boolean desc,
      case when (x->>'hidden')::boolean then 0 else (x->>'reached')::numeric / greatest(1, (x->>'target')::int) end desc,
      (x->>'wins')::int desc, x->>'name')
    from jsonb_array_elements(out) x), '[]');
end $$;

-- Rivals: a friend's (or my own) witnessed spots, so the rival race can count them double too.
create or replace function public.witnessed_spots(since timestamptz) returns table (user_id uuid, plate_id text)
language sql stable security definer set search_path = public as $$
  select distinct ps.user_id, ps.plate_id from public.party_spots ps join public.party_witness w on w.spot_id = ps.id
  where ps.kind = 'new' and ps.at >= since and w.user_id <> ps.user_id
    and (ps.user_id = auth.uid() or public.is_friend(ps.user_id));
$$;

revoke all on function public.witness_spot(bigint), public.fair_spots(uuid[], date), public.club_progress(bigint, date),
  public.club_award(bigint, date), public.witnessed_spots(timestamptz) from public, anon;
grant execute on function public.witness_spot(bigint), public.witnessed_spots(timestamptz), public.final_stretch() to authenticated;
