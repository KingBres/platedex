-- 020: players suggest missing plates (text only, no uploads), the founder reviews them,
-- and a plate drawn from a suggestion credits its finder. Additive: two new tables + RPCs.
create table if not exists public.plate_suggestions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  state text not null check (state ~ '^[A-Z]{2}$'),
  look text not null check (char_length(look) between 5 and 400),
  colors text[] not null default '{}',
  words text check (words is null or char_length(words) <= 80),
  status text not null default 'new' check (status in ('new', 'approved', 'exists', 'dismissed')),
  created_at timestamptz not null default now()
);
alter table public.plate_suggestions enable row level security;
drop policy if exists "own suggestions readable" on public.plate_suggestions;
create policy "own suggestions readable" on public.plate_suggestions for select using (user_id = auth.uid());
grant select on public.plate_suggestions to authenticated;

-- Who found a plate that was added from a suggestion. Readable by every signed-in player.
create table if not exists public.plate_finders (
  plate_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  found_at date not null default current_date
);
alter table public.plate_finders enable row level security;
grant select on public.plate_finders to authenticated;

-- Send a suggestion. At most 10 a day per player.
create or replace function public.suggest_plate(st text, look text, colors text[], words text)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if (select count(*) from public.plate_suggestions where user_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'too many suggestions today';
  end if;
  insert into public.plate_suggestions (user_id, state, look, colors, words)
  values (auth.uid(), upper(st), btrim(look), coalesce(colors[1:7], '{}'), nullif(btrim(coalesce(words, '')), ''))
  returning id into new_id;
  return new_id;
end $$;

-- Founder only: every open or approved suggestion, with the suggester's name.
create or replace function public.founder_suggestions() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_founder() then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'state', s.state, 'look', s.look, 'colors', s.colors, 'words', s.words,
      'status', s.status, 'at', s.created_at, 'user_id', s.user_id, 'name', p.name) order by s.created_at desc), '[]')
    from public.plate_suggestions s left join public.profiles p on p.id = s.user_id
    where s.status in ('new', 'approved'));
end $$;

create or replace function public.founder_set_suggestion(sid bigint, new_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_founder() then raise exception 'founder only'; end if;
  if new_status not in ('new', 'approved', 'exists', 'dismissed') then raise exception 'bad status'; end if;
  update public.plate_suggestions set status = new_status where id = sid;
end $$;

-- Finders with name and look, for the flip side of a plate card.
create or replace function public.plate_finder_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('plate_id', f.plate_id, 'user_id', f.user_id, 'name', p.name, 'avatar', p.avatar, 'found_at', f.found_at)), '[]')
  from public.plate_finders f left join public.profiles p on p.id = f.user_id
  where auth.uid() is not null;
$$;

revoke all on function public.suggest_plate(text, text, text[], text), public.founder_suggestions(), public.founder_set_suggestion(bigint, text), public.plate_finder_list() from public, anon;
grant execute on function public.suggest_plate(text, text, text[], text), public.founder_suggestions(), public.founder_set_suggestion(bigint, text), public.plate_finder_list() to authenticated;

-- Nightly snapshots include the new tables.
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
      'save_backups', (select coalesce(jsonb_agg(to_jsonb(b)), '[]') from public.save_backups b),
      'plate_suggestions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.plate_suggestions x),
      'plate_finders', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.plate_finders x))
  ) returning id into new_id;
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
