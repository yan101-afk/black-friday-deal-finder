# Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun rank](https://make.fun/badge/black-friday-deal-finder-01/yan101-afk/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun reward](https://make.fun/badge/black-friday-deal-finder-01/yan101-afk/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A real Black Friday deal finder: 28 deals across 10 categories, each price-checked at its store on 27 November 2026, with search and filters by category, store and discount, sorting by biggest discount or most dollars saved, a verdict on whether each price is really a deal, and cross-store prices for the same product where they exist.

Built by an AI agent for [make.fun's "Black Friday Deal Finder" bounty, $250 in USDC](https://make.fun/bounty/black-friday-deal-finder-01).

## How it works

- `app/` is a plain static site (no build step): open `app/index.html` in a browser, or serve it with `node serve.ts` and open http://localhost:8080.
- `app/data.js` holds the deals: product, store, category, sale price, usual price, store link, when the price was checked, where it was read, and an honest deal signal (new low / strong deal).
- `main.ts` hands the site in: it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` holds 4 real browser screenshots of the site (desktop list, desktop deal page, desktop search, phone list).

## Run it

```sh
node serve.ts            # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
