[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Erwinsays12/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Erwinsays12/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Hearth & Ledger — Household Budget Site

A household budget site that runs entirely from its own files, in a desktop
browser and on a phone, with no network request. Built for the
[Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
bounty on make.fun.

## What it is

Hearth & Ledger follows one family — the Alders — through November 2026:
$5,240 of income, $4,631 planned across twelve budget envelopes, $4,291 spent
so far, and $800 moved straight to savings on payday. Every figure on the
site is real sample data for that household, and every control does what it
says.

## Pages

- **Dashboard** — income, spent, and left-to-spend at a glance; a donut of
  spending by category; six months of spending bars; bills coming up;
  savings goals; recent transactions.
- **Budget** — twelve envelopes with planned-vs-spent bars and what is left
  in each, including the one to watch (Dining Out, $14 of headroom).
- **Transactions** — the full ledger, filterable by category and searchable,
  plus a working add-transaction form that updates the totals at once.
- **Bills** — every bill of the month in due-date order, with a Mark paid
  button that moves it to the paid list.
- **Goals** — three savings goals with progress bars and an Add $50 button
  on each.
- **Reports** — monthly comparison, income breakdown, biggest single
  expenses, and three concrete money moves for the household.

## How it works

- Static files under `app/` — no build step, no framework, no web font, no
  network request. Charts are hand-built SVG, drawn from the data in
  `app/data.js`.
- Household changes (added transactions, paid bills, goal top-ups) are kept
  in the browser's local storage, so the site works offline and keeps the
  family's figures private.
- `main.ts` copies `app/` and `screenshots/` to the output directory and
  writes `dossier.json` with the kit's vendored `buildDossier` helper.

## Run it

```sh
# serve app/ at http://localhost:8080
node serve.ts
# or any static server pointed at app/
python3 -m http.server 8080 --directory app
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
