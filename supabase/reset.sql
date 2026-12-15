-- Platedex: WIPE EVERYTHING. Deletes every player, every spotted plate and every friendship.
-- DANGER: this file WIPES every player. The live game has real players now: never run it again.
-- This cannot be undone. Run in Supabase (SQL Editor > New query > paste > Run).
-- Tables, rules and settings stay; only the data is removed.

delete from public.spots;
delete from public.friendships;
delete from public.founder_removals;
delete from public.profiles;
update public.app_settings set founder_id = null where id;
delete from auth.users;
