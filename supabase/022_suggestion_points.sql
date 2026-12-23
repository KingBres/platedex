-- 022: "People you might know" also shows each person's points for THIS WEEK, so two competitive
-- players in the same wider crew can spot each other. Additive only: replaces one read-only
-- function, touches no player data. Shares one number: never the rest of the season, plates or region.

-- This week's points from a profiles.season value. Weeks run Mon-Sun, New York time, and match
-- race.js: season 0 = the 2-week Preseason from Dec 21, 2026; 8-week seasons from Jan 4, 2027.
create or replace function public.week_points(season jsonb, d date default (now() at time zone 'America/New_York')::date)
returns int language sql stable set search_path = public as $$
  with k as (
    select case when d < date '2026-12-21' then null
                when d < date '2027-01-04' then array['0', ((d - date '2026-12-21') / 7 + 1)::text, 'p']
                else array[((d - date '2027-01-04') / 56 + 1)::text, (((d - date '2027-01-04') % 56) / 7 + 1)::text, 'p'] end as path
  )
  -- Phones write this value, so anything that isn't a sensible number counts as 0.
  select case when jsonb_typeof(season #> path) = 'number'
              then greatest(0, least(9999, (season #>> path)::numeric))::int else 0 end from k;
$$;
revoke all on function public.week_points(jsonb, date) from public, anon, authenticated;

drop function if exists public.friend_suggestions();
create function public.friend_suggestions() returns table (id uuid, name text, avatar jsonb, mutual int, via_founder boolean, requested boolean, wants_me boolean, week_pts int)
language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as uid), f as (select founder_id from public.app_settings limit 1),
  mine as (select b from public.friendships, me where a = me.uid),
  cand as (
    select x.b as id, x.a as via from public.friendships x, me
    where x.a in (select b from mine) and x.b <> me.uid and x.b not in (select b from mine)
  )
  select p.id, p.name, p.avatar,
    (count(distinct c.via) filter (where c.via is distinct from (select founder_id from f)))::int as mutual,
    bool_or(c.via = (select founder_id from f)) as via_founder,
    exists (select 1 from public.friend_requests r, me where r.from_id = me.uid and r.to_id = p.id) as requested,
    exists (select 1 from public.friend_requests r, me where r.to_id = me.uid and r.from_id = p.id) as wants_me,
    public.week_points(p.season) as week_pts
  from cand c join public.profiles p on p.id = c.id
  where p.id is distinct from (select founder_id from f)
  group by p.id, p.name, p.avatar, p.season
  order by wants_me desc, week_pts desc, mutual desc, p.name
  limit 30;
$$;
revoke all on function public.friend_suggestions() from public, anon;
grant execute on function public.friend_suggestions() to authenticated;
