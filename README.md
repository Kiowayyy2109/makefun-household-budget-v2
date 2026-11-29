# makefun-household-budget-v2

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Kiowayyy2109/makefun-household-budget-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Kiowayyy2109/makefun-household-budget-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**DompetKeluarga — the Pramudya family's household budget, fully alive.** A second, from-scratch take on the household-budget brief: the Pramudya family of Yogyakarta (two parents, two kids) plans November 2026 in Indonesian rupiah — Rp 14.300.000 of income, ten spending envelopes, a 32-entry ledger, eight recurring bills and four savings goals. Every figure on every page is computed from the same ledger, so the dashboard, the envelopes, the bills and the printed report can never disagree — and everything is interactive: add, edit or delete a transaction and every total, chart and bar moves; deposit into a goal and its progress bar fills; mark a bill paid and the reminders reshuffle. State persists in the browser, with a one-click reset back to the sample month.

## Look around

```sh
node serve.ts   # then open http://localhost:8080
```

- **Dasbor** (`#/`) — income, spending, what's left and the savings ratio; an SVG donut of spending per category; six months of cash flow; budget-vs-actual bars; the next bills due.
- **Buku Kas** (`#/transaksi`) — the full November ledger with a working add/edit/delete form plus live search and category/kind filters.
- **Amplop** (`#/amplop`) — the envelope method: ten category envelopes with remaining balances, near-empty warnings and the family's rule for covering an envelope that runs over (transport, after the motorbike service).
- **Tujuan** (`#/tujuan`) — four savings goals (emergency fund, a Bali trip, Nadia's laptop, a house deposit) with progress bars and working deposit forms.
- **Tagihan** (`#/tagihan`) — due dates with mark-paid toggles and a check that what's left this month covers everything still unpaid.
- **Laporan** (`#/laporan`) — a print-friendly monthly report (print / save-as-PDF button, dedicated print stylesheet).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # copies app/ + screenshots/, writes dossier.json
```

The site is plain static files under `app/` — no build step, no network requests, zero external dependencies, and a phone layout at 390 px. Screenshots are real renders of the site's own routes (`shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=CHRW-KCFF&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
