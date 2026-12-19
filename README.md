# Platedex

Spot license plates. Tap them. Fill your dex.

A license plate collecting game for me and my friends. It runs in Safari, and you add it to your iPhone home screen so it feels like a real app. No App Store needed.

## How it works

- Pick a state and see every plate it has on the road.
- Saw one? Tap it to check it off. Tap it again to see details or uncheck it.
- Old, rare designs are **shinies** and get a special reveal.
- Honor system: if you think you saw it, check it off. It's your checklist, after all.

Progress is saved on your phone (no accounts yet).

## Adding or changing plates

Everything lives in [`plates.json`](plates.json). Each state has a list of plates:

```json
{ "id": "ma-spirit", "name": "Spirit of America", "years": "1987-now", "rarity": "common",
  "look": "Short description shown in the app",
  "art": { "bg": "#FFFFFF", "fg": "#B3202A", "accent": "#1F3F8F", "slogan": "The Spirit of America" } }
```

- `id` must be unique and never change (it's how your collection remembers the plate).
- `rarity` is one of `common`, `uncommon`, `rare`, `shiny`.
- Add `"specialty": true` for specialty plates.
- `art` is a rough color sketch: `bg` is the plate background (any CSS color or gradient), `fg` is the serial color, `accent` is the state name color.

To add a new state, add a new entry to `states` with `id` (two-letter code), `name`, `region` and `plates`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page and bottom tabs |
| `styles.css` | The Road Atlas look |
| `app.js` | Screens, tapping to collect, saving progress |
| `plates.json` | The plate catalog |
| `sw.js` | Opens the app instantly from saved copies (even with no signal). Every push to main must bump its VERSION (tools/ship.sh does), or phones keep the old version |
| `manifest.webmanifest`, `icons/` | Home screen name and icon |

No build step. To try it on a computer, serve the folder with any static server, for example `npx http-server .`, and open it in a browser.

## Crew (friends) setup

The crew features use a free [Supabase](https://supabase.com) project. Only the owner needs a Supabase account; friends just sign in inside Platedex with an emailed 6-digit code.

1. In Supabase, open **SQL Editor**, paste [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. Then do the same with [`supabase/002_friends.sql`](supabase/002_friends.sql) (friend codes: players only see friends they've added), then [`supabase/003_first_friend.sql`](supabase/003_first_friend.sql) (everyone's first friend is the founder). After signing up in the app, run `select public.set_founder('your@email');`.
   - [`supabase/reset.sql`](supabase/reset.sql) wipes every player and plate. It can't be undone.
2. Open **Authentication > Emails > Templates > Magic Link** and make sure the email shows the code: add `{{ .Token }}` to the body. Do the same for **Confirm signup** (for example, `Your Platedex code is {{ .Token }}`).
3. Put the **Project URL** and **anon public key** in [`config.js`](config.js).

Note: Supabase's built-in email sender only allows a few emails per hour. That's fine for a small group; for more people, connect your own email sender in Supabase.
