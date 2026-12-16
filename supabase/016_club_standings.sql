-- 016: Club standings. Every signed-in player can see every club's name, size and
-- this week's goal progress. No player names, plates or club codes are exposed.
-- Read-only: awards still only happen in club_info().
create or replace function public.club_standings() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  wk date := date_trunc('week', (now() at time zone 'America/New_York'))::date;
  kind text := (array['plates', 'states', 'bingo'])[1 + (extract(week from date_trunc('week', (now() at time zone 'America/New_York'))::date)::int % 3)];
  mine bigint := public.my_club_id();
  out jsonb := '[]'; c record; n int; target int; reached int;
begin
  if auth.uid() is null then return '[]'; end if;
  for c in select id, name from public.clubs loop
    select count(*) into n from public.club_members where club_id = c.id;
    if n = 0 then continue; end if;
    if kind = 'plates' then
      target := least(60, greatest(10, 5 * n));
      select count(*) into reached from public.spots s join public.club_members m on m.user_id = s.user_id
        where m.club_id = c.id and s.spotted_at >= wk;
    elsif kind = 'states' then
      target := least(20, 4 + 2 * n);
      select count(distinct upper(split_part(s.plate_id, '-', 1))) into reached from public.spots s
        join public.club_members m on m.user_id = s.user_id where m.club_id = c.id and s.spotted_at >= wk;
    else
      target := least(40, greatest(6, 4 * n));
      select coalesce(sum(greatest(0, coalesce((p.bingo -> to_char(wk, 'YYYY-MM-DD') ->> 'hits')::int, 0) - 1)), 0) into reached
        from public.profiles p join public.club_members m on m.user_id = p.id where m.club_id = c.id;
    end if;
    out := out || jsonb_build_array(jsonb_build_object(
      'id', c.id, 'name', c.name, 'size', n, 'kind', kind, 'target', target, 'reached', reached,
      'won', reached >= target or exists (select 1 from public.club_wins w where w.club_id = c.id and w.week = wk),
      'wins', (select count(*) from public.club_wins w where w.club_id = c.id),
      'season', (select count(*) from public.club_wins w where w.club_id = c.id and date_trunc('month', w.week) = date_trunc('month', wk)),
      'mine', c.id = mine));
  end loop;
  return coalesce((select jsonb_agg(x order by (x->>'won')::boolean desc, (x->>'reached')::numeric / greatest(1, (x->>'target')::int) desc, (x->>'wins')::int desc)
    from jsonb_array_elements(out) x), '[]');
end $$;

revoke all on function public.club_standings() from public, anon;
grant execute on function public.club_standings() to authenticated;
