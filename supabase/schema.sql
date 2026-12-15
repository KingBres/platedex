-- Platedex: friends features.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

-- Each player's display name
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  created_at timestamptz not null default now()
);

-- Every plate each player has spotted
create table if not exists public.spots (
  user_id uuid not null references auth.users (id) on delete cascade,
  plate_id text not null check (char_length(plate_id) <= 64),
  spotted_at timestamptz not null default now(),
  primary key (user_id, plate_id)
);
create index if not exists spots_plate_idx on public.spots (plate_id, spotted_at);

-- Let the app reach these tables (row level security below still limits what each player can change).
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.spots to authenticated;

alter table public.profiles enable row level security;
alter table public.spots enable row level security;

-- Signed-in players can see everyone (it's a friends group), but only change their own rows.
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "spots readable" on public.spots;
create policy "spots readable" on public.spots for select to authenticated using (true);
drop policy if exists "own spots insert" on public.spots;
create policy "own spots insert" on public.spots for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "own spots update" on public.spots;
create policy "own spots update" on public.spots for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own spots delete" on public.spots;
create policy "own spots delete" on public.spots for delete to authenticated using (auth.uid() = user_id);
