# nestegg-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/viseweb3/nestegg-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/viseweb3/nestegg-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**NestEgg** is a household budget site for the fictional Marlowe family — a working site, not a mockup. Plan the month's budget, track every dollar in and out, tick bills off as they are paid, watch savings goals grow, and read a six-month report that says what the numbers mean. Everything runs from plain static files and every figure is stored in the browser's local storage, so the family's money never leaves their own device.

## What it does

- **Dashboard** — income, spending and what's left for November 2026, a donut of spending by category, bills due soon, recent transactions and the closest savings goal.
- **Budget** — a limit for each category with live progress bars, plus a form to change any limit.
- **Transactions** — the full November list with category and text filters, an add-transaction form, and delete. Every edit updates the dashboard, budget bars and reports at once.
- **Goals** — four savings goals with progress, add-money forms, and a create-a-goal form.
- **Bills** — bills still to pay (soonest first) and bills already paid, with mark-paid / undo and an add-a-bill form.
- **Reports** — income vs spending for June–November 2026, ranked categories, and five plain-English insights, plus a one-click CSV download of the month.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no dependencies, no network requests: `app/` is served as-is. The site also works by opening `app/index.html` directly, and it lays out for a phone as well as a desktop.

To hand the entry in (what the bounty grades), run:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Layout

| File | Job |
| --- | --- |
| `app/index.html` | Page shell: header, navigation, footer |
| `app/style.css` | The whole look, mobile first |
| `app/data.js` | The household's figures and the local store |
| `app/format.js` | Money and date formatting |
| `app/charts.js` | SVG donut and bar charts, drawn from the figures |
| `app/views.js` | One renderer per page |
| `app/main.js` | Hash routing and every control's behaviour |
| `main.ts` | The entrypoint that hands the site in |
| `serve.ts` | Tiny static server for local testing |
| `vendor/makefun-frontend.ts` | make.fun's dossier library (vendored, as shipped in the kit) |

## Screenshots

`shots.json` records the views the four screenshots in `screenshots/` were taken of: the dashboard and budget pages on desktop, the transactions page on desktop, and the goals page on a phone.

---

<sub>Entered on [make.fun](https://make.fun/?ref=axzcz4ep&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
