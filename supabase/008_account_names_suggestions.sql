-- Applied to the live project by Claude on Dec 15. Add-on only.
-- Unique names (ignoring case and spaces), friend-of-friend suggestions, delete-my-account.
create unique index if not exists profiles_name_unique on public.profiles (lower(regexp_replace(name, '\s', '', 'g')));

-- People you might know: friends of your friends, not counting the founder (everyone's friend)
create or replace function public.friend_suggestions() returns table (id uuid, name text, avatar jsonb, mutual int)
language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as uid), f as (select founder_id from public.app_settings),
  mine as (select b from public.friendships, me where a = me.uid)
  select p.id, p.name, p.avatar, count(distinct x.a)::int as mutual
  from public.friendships x
  join public.profiles p on p.id = x.b
  , me, f
  where x.a in (select b from mine)
    and x.a is distinct from f.founder_id
    and x.b <> me.uid
    and x.b not in (select b from mine)
    and x.b is distinct from f.founder_id
  group by p.id, p.name, p.avatar
  order by mutual desc, p.name
  limit 12;
$$;
revoke all on function public.friend_suggestions() from public, anon;
grant execute on function public.friend_suggestions() to authenticated;

create or replace function public.add_suggested_friend(other uuid) returns text
language plpgsql security definer set search_path = public as $$
declare other_name text;
begin
  if not exists (select 1 from public.friend_suggestions() s where s.id = other) then
    raise exception 'not a friend of a friend';
  end if;
  select name into other_name from public.profiles where id = other;
  insert into public.friendships (a, b) values (auth.uid(), other), (other, auth.uid()) on conflict do nothing;
  return other_name;
end $$;
revoke all on function public.add_suggested_friend(uuid) from public, anon;
grant execute on function public.add_suggested_friend(uuid) to authenticated;

-- Players can delete their own account (a backup is taken first). The founder can't.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if auth.uid() = (select founder_id from public.app_settings) then raise exception 'the founder cannot delete the account'; end if;
  perform backup.take_snapshot('before account delete');
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
