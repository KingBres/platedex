-- Tiny public heartbeat so a scheduled job can keep the free project from pausing.
-- (Already applied to the live project by Claude on Dec 15.)
create or replace function public.ping() returns int language sql stable as $$ select count(*)::int from public.app_settings $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
