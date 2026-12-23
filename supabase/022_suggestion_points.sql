-- 022: "People you might know" also shows each person's points for THIS WEEK, so two competitive
-- players in the same wider crew can spot each other. Additive only: two new read-only
-- functions, nothing dropped or changed. Shares one number: never the rest of the season, plates or region.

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

-- This week's points for exactly the people friend_suggestions() already shows the caller.
-- friend_suggestions() itself is untouched, so phones on the older app version keep working.
create or replace function public.suggestion_points() returns table (id uuid, week_pts int)
language sql stable security definer set search_path = public as $$
  select s.id, public.week_points(p.season) from public.friend_suggestions() s join public.profiles p on p.id = s.id;
$$;
revoke all on function public.suggestion_points() from public, anon;
grant execute on function public.suggestion_points() to authenticated;
