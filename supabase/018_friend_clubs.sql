-- 018: show which club each friend is in (name + id only), so the Crew tab can link to it.
-- Additive: one read-only function. No table changes.
create or replace function public.friend_clubs()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('user_id', m.user_id, 'club_id', c.id, 'club_name', c.name)), '[]'::jsonb)
  from public.club_members m join public.clubs c on c.id = m.club_id
  where auth.uid() is not null
    and (m.user_id = auth.uid() or exists (select 1 from public.friendships f where f.a = auth.uid() and f.b = m.user_id));
$$;
revoke all on function public.friend_clubs() from public, anon;
grant execute on function public.friend_clubs() to authenticated;
