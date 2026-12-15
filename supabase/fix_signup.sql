-- Platedex fix (Dec 15): saving your name failed for the very first player.
-- Supabase refuses an UPDATE with no WHERE when it comes from the app, and the
-- "first player becomes founder" step had one. Safe to run any number of times.
create or replace function public.befriend_founder() returns trigger
language plpgsql security definer set search_path = public as $$
declare f uuid;
begin
  select founder_id into f from public.app_settings;
  if f is null then
    -- First player to join (after setup or a reset) becomes the founder
    update public.app_settings set founder_id = new.id where id;
    return new;
  end if;
  if f <> new.id
     and not exists (select 1 from public.founder_removals where user_id = new.id) then
    insert into public.friendships (a, b) values (new.id, f), (f, new.id) on conflict do nothing;
  end if;
  return new;
end $$;
