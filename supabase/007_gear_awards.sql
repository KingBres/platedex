-- Award-only gear (applied to the live project by Claude on Dec 15). Add-on only.
-- Give someone an item:   insert into public.gear_awards (user_id, slot, item, note)
--                          select id, 'shirt', 'contest-jan-2027', 'January winner' from public.profiles where name = 'Dani';
-- Register a new award-only item first: insert into public.award_gear values ('shirt', 'contest-jan-2027', 'tee', 'January winner hoodie');
create table if not exists public.award_gear (
  slot text not null, item text not null, fallback text not null, label text,
  primary key (slot, item)
);
create table if not exists public.gear_awards (
  user_id uuid not null references auth.users (id) on delete cascade,
  slot text not null, item text not null,
  note text, awarded_at timestamptz not null default now(),
  primary key (user_id, slot, item),
  foreign key (slot, item) references public.award_gear (slot, item) on delete cascade
);
alter table public.award_gear enable row level security;
alter table public.gear_awards enable row level security;
grant select on public.award_gear, public.gear_awards to authenticated;
drop policy if exists "award gear readable" on public.award_gear;
create policy "award gear readable" on public.award_gear for select to authenticated using (true);
drop policy if exists "own awards readable" on public.gear_awards;
create policy "own awards readable" on public.gear_awards for select to authenticated using (user_id = auth.uid());

insert into public.award_gear (slot, item, fallback, label) values ('hat', 'crown', 'none', 'Crown') on conflict do nothing;
insert into public.gear_awards (user_id, slot, item, note)
  select founder_id, 'hat', 'crown', 'The founder' from public.app_settings where founder_id is not null
  on conflict do nothing;

create or replace function public.check_award_gear() returns trigger
language plpgsql security definer set search_path = public as $$
declare g record;
begin
  if new.avatar is null then return new; end if;
  for g in select * from public.award_gear loop
    if new.avatar ->> g.slot = g.item and not exists (
      select 1 from public.gear_awards w where w.user_id = new.id and w.slot = g.slot and w.item = g.item) then
      new.avatar := jsonb_set(new.avatar, array[g.slot], to_jsonb(g.fallback));
    end if;
  end loop;
  return new;
end $$;
drop trigger if exists crown_is_founders on public.profiles;
drop function if exists public.crown_is_founders();
drop trigger if exists check_award_gear on public.profiles;
create trigger check_award_gear before insert or update of avatar on public.profiles
  for each row execute function public.check_award_gear();
