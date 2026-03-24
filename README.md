# West End Badminton — Tournament App

Full tournament management: Round Robin → Pool assignment → Pool finals.  
Navy + gold theme. Real-time sync via Supabase.

---

## Tournament flow

| Phase | What happens |
|-------|-------------|
| `setup` | Add 12 teams in bulk, configure courts |
| `round1` | Auto-generated inter-group fixtures, score entry |
| `transition` | Admin reviews standings, confirms pool assignments |
| `round2` | Platinum / Diamond / Gold pool round robins |
| `done` | Final standings |

---

## Admin URL

`https://YOUR-DOMAIN.vercel.app/adminwestend`

Password-protected. Set password via `REACT_APP_ADMIN_PASSWORD` env var.

Admin panel tabs:
- **Teams** — bulk add (multiline paste), single add, group assignment
- **Schedule** — generate Round 1, view fixtures, advance phase
- **Pools** — review standings, confirm pool assignments, generate Round 2
- **Corrections** — withdraw team, swap pool, replace with new team
- **Config** — courts, scoring rules, reset

---

## Bulk team entry format

```
Alex Chen, Jordan Kim
Team Smash: Sarah Lee, Mike Park
Rita Singh, Tom Wu
```

Groups auto-assigned A/B/C (4 per group in order).

---

## Scoring rules (per photo)

- First to 21, win by 2, cap at 25
- Tiebreaker: net points, then head-to-head

---

## Deploy

1. Push to GitHub
2. Vercel → New Project → Import
3. Add env vars:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
   - `REACT_APP_ADMIN_PASSWORD`
4. Deploy

## Supabase setup

Run `supabase-setup.sql` in Supabase SQL Editor.

## Club website embed

```html
<iframe src="https://YOUR-DOMAIN.vercel.app"
  width="100%" height="700"
  style="border:none; border-radius:12px;"
  title="Tournament Scores">
</iframe>
```

## Local dev

```bash
cp .env.example .env.local
npm install
npm start
```
