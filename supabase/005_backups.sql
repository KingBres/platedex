-- Private daily backups (applied to the live project by Claude on Dec 15).
-- A full copy of every player's data goes into backup.snapshots at 3 AM Boston time
-- (08:00 UTC). The "backup" schema is invisible to the app's API.
-- Take a manual copy before any change:  select backup.take_snapshot('before <change>');
create extension if not exists pg_cron;
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table if not exists backup.snapshots (
  id bigint generated always as identity primary key,
  taken_at timestamptz not null default now(),
  label text not null default 'daily',
  users jsonb, profiles jsonb, spots jsonb, friendships jsonb, founder_removals jsonb, app_settings jsonb
);

create or replace function backup.take_snapshot(why text default 'daily') returns bigint
language plpgsql security definer set search_path = public, backup as $$
declare new_id bigint;
begin
  insert into backup.snapshots (label, users, profiles, spots, friendships, founder_removals, app_settings)
  values (
    why,
    (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', email, 'created_at', created_at)), '[]') from auth.users),
    (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from public.profiles p),
    (select coalesce(jsonb_agg(to_jsonb(s)), '[]') from public.spots s),
    (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.friendships f),
    (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.founder_removals r),
    (select coalesce(jsonb_agg(to_jsonb(a)), '[]') from public.app_settings a)
  ) returning id into new_id;
  -- keep 60 daily copies; manual (pre-change) copies are kept forever
  delete from backup.snapshots where label = 'daily' and id not in
    (select id from backup.snapshots where label = 'daily' order by id desc limit 60);
  return new_id;
end $$;
revoke all on function backup.take_snapshot(text) from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'platedex-daily-backup';
select cron.schedule('platedex-daily-backup', '0 8 * * *', $$select backup.take_snapshot('daily')$$);
