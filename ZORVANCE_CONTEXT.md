# Zorvance — Badminton Tournament Context
> Paste this at the start of any Claude session (VS Code, mobile, claude.ai) for full context.

## Project
West End Badminton Club tournament tracker.  
Repo: `westend-v3`  
Live URL: (add after Vercel deploy)  
Admin URL: `<live-url>/adminwestend`

## Stack
- React (Create React App)
- Supabase (Postgres + real-time)
- Vercel (deploy)
- Navy + gold theme (Barlow Condensed + Barlow fonts)

## Tournament format (from photo)
- 12 teams, doubles, random draw
- **Round 1:** 3 groups (A/B/C), 4 teams each, inter-group round robin
  - Each team plays 8 games (vs all teams from the other 2 groups)
  - Single set, first to 21, win by 2, cap at 25
- **After Round 1:** rank all 12 by wins / net points
  - Top 4 → Platinum Pool
  - Mid 4 → Diamond Pool
  - Bottom 4 → Gold Pool
- **Round 2:** Round robin within each pool
  - Winner = most wins / net points
  - Tiebreaker: net points, then head-to-head

## Admin features
- `/adminwestend` — password protected (env var: REACT_APP_ADMIN_PASSWORD)
- Bulk team entry (multiline paste: "P1, P2" or "Team Name: P1, P2")
- Auto-generate Round 1 schedule by courts (configurable, default 3)
- Time-slotted court rotation schedule
- Auto standings → auto pool assignment after Round 1
- Corrections: withdraw team, swap pool, replace team with new team

## Env vars needed
- REACT_APP_SUPABASE_URL
- REACT_APP_SUPABASE_ANON_KEY
- REACT_APP_ADMIN_PASSWORD

## Key files
- src/lib/tournament.js — schedule gen, standings, pool assignment logic
- src/lib/useStore.js — Supabase real-time sync + localStorage fallback
- src/pages/AdminPanel.jsx — full admin UI
- src/pages/PublicView.jsx — read-only public scores/standings
- src/pages/ScoreEntry.jsx — tap-to-score interface
- supabase-setup.sql — run once in Supabase SQL editor

## Open items
- [ ] Confirm admin password before going live
- [ ] Add Supabase keys to Vercel env vars
- [ ] Test with actual team names after draw
- [ ] Sponsor: Spectaco Kids (Milton / Mississauga)
