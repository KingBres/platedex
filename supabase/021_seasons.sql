-- 021: Crew seasons. Additive only: one new profile column, nothing else changes.
-- Each player's phone works out its weekly season scores from its own spot log and saves
-- them here, so friends can see them: { "1": { "3": {"p": 28, "c": 7, "s": 1} }, "champs": [1] }
alter table public.profiles add column if not exists season jsonb not null default '{}'::jsonb;
grant update (season) on public.profiles to authenticated;
