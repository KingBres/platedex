-- 013: Road trip parties. Everyone in the car joins one shared trip board by code.
-- Additive only. Snapshot taken first. No location is stored: just plates and times.
create table if not exists public.parties (
  id bigint generated always as identity primary key,
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create table if not exists public.party_members (
  party_id bigint not null references public.parties(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (party_id, user_id)
);
create table if not exists public.party_spots (
  id bigint generated always as identity primary key,
  party_id bigint not null references public.parties(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plate_id text not null check (char_length(plate_id) <= 60),
  kind text not null default 'new' check (kind in ('new', 'again')),
  at timestamptz not null default now()
);
create index if not exists party_spots_party on public.party_spots (party_id, at);
alter table public.parties enable row level security;
alter table public.party_members enable row level security;
alter table public.party_spots enable row level security;

create or replace function public.in_party(pid bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.party_members where party_id = pid and user_id = auth.uid());
$$;
drop policy if exists "party readable" on public.parties;
create policy "party readable" on public.parties for select using (public.in_party(id));
drop policy if exists "party members readable" on public.party_members;
create policy "party members readable" on public.party_members for select using (public.in_party(party_id));
drop policy if exists "party spots readable" on public.party_spots;
create policy "party spots readable" on public.party_spots for select using (public.in_party(party_id));
drop policy if exists "party spots insert" on public.party_spots;
create policy "party spots insert" on public.party_spots for insert with check (
  user_id = auth.uid() and public.in_party(party_id)
  and exists (select 1 from public.parties p where p.id = party_id and p.ended_at is null));
drop policy if exists "own party spots delete" on public.party_spots;
create policy "own party spots delete" on public.party_spots for delete using (user_id = auth.uid());

create or replace function public.start_party() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text; pid bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  loop
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') into c from generate_series(1, 6);
    exit when not exists (select 1 from public.parties where code = c);
  end loop;
  insert into public.parties (code, host) values (c, auth.uid()) returning id into pid;
  insert into public.party_members (party_id, user_id) values (pid, auth.uid());
  return jsonb_build_object('id', pid, 'code', c, 'host', true);
end $$;

create or replace function public.join_party(party_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p record; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.parties where code = upper(regexp_replace(party_code, '[^A-Za-z0-9]', '', 'g'));
  if p.id is null then raise exception 'no party with that code'; end if;
  if p.ended_at is not null then raise exception 'that trip already ended'; end if;
  select count(*) into n from public.party_members where party_id = p.id;
  if n >= 8 and not public.in_party(p.id) then raise exception 'that car is full'; end if;
  insert into public.party_members (party_id, user_id) values (p.id, auth.uid()) on conflict do nothing;
  return jsonb_build_object('id', p.id, 'code', p.code, 'host', p.host = auth.uid());
end $$;

-- The host ends the trip for everyone. Anyone else just stops logging to it.
create or replace function public.end_party(pid bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.parties set ended_at = now() where id = pid and host = auth.uid() and ended_at is null;
end $$;

create or replace function public.party_info(pid bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.in_party(pid) then raise exception 'not in that party'; end if;
  return (select jsonb_build_object(
    'id', p.id, 'code', p.code, 'host', p.host, 'ended', p.ended_at is not null, 'started', p.created_at,
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'name', pr.name, 'avatar', pr.avatar) order by m.joined_at), '[]')
                from public.party_members m join public.profiles pr on pr.id = m.user_id where m.party_id = p.id),
    'spots', (select coalesce(jsonb_agg(jsonb_build_object('u', s.user_id, 'p', s.plate_id, 'k', s.kind, 't', s.at) order by s.at), '[]')
              from public.party_spots s where s.party_id = p.id))
    from public.parties p where p.id = pid);
end $$;

revoke all on function public.start_party(), public.join_party(text), public.end_party(bigint), public.party_info(bigint), public.in_party(bigint) from public, anon;
grant execute on function public.start_party(), public.join_party(text), public.end_party(bigint), public.party_info(bigint), public.in_party(bigint) to authenticated;
