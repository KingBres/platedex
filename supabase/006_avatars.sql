-- Avatars (applied to the live project by Claude on Dec 15). Add-on only.
alter table public.profiles add column if not exists avatar jsonb
  check (avatar is null or (jsonb_typeof(avatar) = 'object' and pg_column_size(avatar) < 2000));
grant update (avatar) on public.profiles to authenticated;

-- (Superseded by 007_gear_awards.sql, which replaces this crown rule.)
-- Only the founder may wear the crown. Anyone else's crown is quietly removed.
create or replace function public.crown_is_founders() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.avatar ->> 'hat' = 'crown'
     and new.id is distinct from (select founder_id from public.app_settings) then
    new.avatar := jsonb_set(new.avatar, '{hat}', '"none"');
  end if;
  return new;
end $$;
drop trigger if exists crown_is_founders on public.profiles;
create trigger crown_is_founders before insert or update of avatar on public.profiles
  for each row execute function public.crown_is_founders();
