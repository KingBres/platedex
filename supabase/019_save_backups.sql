-- 019: a private backup of each player's phone-only progress (spot log, road trips,
-- bingo, streaks, rally, home region, settings), so a new phone gets everything back.
-- Additive: one new table, owner-only. Nobody else (not even friends) can read it.
create table if not exists public.save_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint save_backups_size check (octet_length(data::text) < 3000000)
);
alter table public.save_backups enable row level security;
drop policy if exists "own backup select" on public.save_backups;
drop policy if exists "own backup insert" on public.save_backups;
drop policy if exists "own backup update" on public.save_backups;
create policy "own backup select" on public.save_backups for select using (user_id = auth.uid());
create policy "own backup insert" on public.save_backups for insert with check (user_id = auth.uid());
create policy "own backup update" on public.save_backups for update using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.save_backups to authenticated;

-- Daily server snapshots now include these backups too.
create or replace function backup.take_snapshot(why text default 'daily')
returns bigint language plpgsql security definer set search_path = public, backup as $$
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
      'gear_awards', (select coalesce(jsonb_agg(to_jsonb(g)), '[]') from public.gear_awards g),
      'save_backups', (select coalesce(jsonb_agg(to_jsonb(b)), '[]') from public.save_backups b))
  ) returning id into new_id;
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
