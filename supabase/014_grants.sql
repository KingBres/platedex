-- 014: This project does NOT auto-grant new tables to app users. Every new table/column
-- needs explicit grants (RLS still decides which rows). Applied Dec 15 after 010-013.
grant update (levels, bingo) on public.profiles to authenticated;
grant select, insert, delete on public.trips to authenticated;
grant select on public.friend_requests to authenticated;
grant select, insert, update, delete on public.reactions to authenticated;
grant select on public.clubs, public.club_members, public.club_wins to authenticated;
grant select on public.parties, public.party_members to authenticated;
grant select, insert, delete on public.party_spots to authenticated;
