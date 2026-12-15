-- 011: reactions on friends' spots ("No way!"). Additive only. Snapshot taken first.
create table if not exists public.reactions (
  spot_user uuid not null references auth.users(id) on delete cascade,
  plate_id text not null check (char_length(plate_id) <= 60),
  from_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('noway', 'envy', 'nice', 'honk')),
  created_at timestamptz not null default now(),
  primary key (spot_user, plate_id, from_id),
  check (spot_user <> from_id)
);
alter table public.reactions enable row level security;
drop policy if exists "reactions readable" on public.reactions;
create policy "reactions readable" on public.reactions for select
  using (spot_user = auth.uid() or from_id = auth.uid() or public.is_friend(spot_user));
drop policy if exists "own reactions insert" on public.reactions;
create policy "own reactions insert" on public.reactions for insert
  with check (from_id = auth.uid() and public.is_friend(spot_user));
drop policy if exists "own reactions update" on public.reactions;
create policy "own reactions update" on public.reactions for update
  using (from_id = auth.uid()) with check (from_id = auth.uid() and public.is_friend(spot_user));
drop policy if exists "own reactions delete" on public.reactions;
create policy "own reactions delete" on public.reactions for delete using (from_id = auth.uid());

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
      'reactions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.reactions x))
  ) returning id into new_id;
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
