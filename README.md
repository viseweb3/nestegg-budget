# NestEgg — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/viseweb3/nestegg-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/viseweb3/nestegg-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Alvarez family (Maya, Dimas, and Sofia), built
for the make.fun "best household budget site" bounty. It runs entirely offline
from static files: open `app/index.html` in a browser, or serve it with
`node serve.ts` and visit http://localhost:8080.

## What it does

Six pages, every one reached from the top navigation, every control working:

- **Dashboard** — income, spending, what is left to spend, and a safe-to-spend
  daily figure computed from the days left in the month; where the money went,
  bills still to pay, savings goals, and the latest transactions.
- **Budget** — one envelope per category with a progress bar, a monthly limit
  you can edit, and a form to add a new envelope.
- **Transactions** — search and filter the month's spending and income, add a
  transaction, delete one, or download the lot as CSV.
- **Goals** — savings goals with progress, contributions, and a form to start
  a new goal.
- **Bills** — every bill of the month with its due day, mark paid or unpaid,
  and a form to add a bill.
- **Reports** — pick September, October, or November 2026; a bar chart of
  spending by category, a side-by-side comparison with the month before, and a
  three-month history table.

All data lives in the browser's localStorage under `nestegg-v1`. Nothing is
sent anywhere. "Reset demo data" on the dashboard restores the original
November 2026 figures.

## The numbers

The seed data is the household's real November 2026: $6,850 of income
(Maya's salary $3,900, Dimas's $2,650, tutoring $300), $3,481.64 spent across
nine categories, $3,368.36 left to spend. September and October history ships
with it so the Reports page has something honest to compare.

## Layout

- `main.ts` — the entry program (Node 22, standard library only). It copies
  `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `serve.ts` — a tiny static server for local testing.
- `app/` — the site: `index.html`, `style.css`, and one JavaScript file per
  job (`data.js` the numbers, `format.js` the formatting, `charts.js` the bar
  chart, `views.js` the six pages, `main.js` the router and wiring).
- `screenshots/` — four renders of the site running in a browser, the first
  the cover and the last at a phone's size.
- `vendor/makefun-frontend.ts` — the kit's library, unchanged.

## License

MIT. See `LICENSE`.
