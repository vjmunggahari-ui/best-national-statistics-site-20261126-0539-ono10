# WorldLedger — National Statistics, Open & Sourced

[![bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/competitions/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/vjmunggahari-ui/best-national-statistics-site-20261126-0539-ono10/rank.svg)](https://make.fun/competitions/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/vjmunggahari-ui/best-national-statistics-site-20261126-0539-ono10/reward.svg)](https://make.fun/competitions/best-national-statistics-site-20261126-0539)

A static national-statistics site: **36 countries × 10 indicators**, every
figure with its source and year. No build step, no network at run time — all
data is baked into `app/data.js`. Open `app/index.html` in a browser, or
serve the folder (`python3 -m http.server` inside `app/`).

## What it does

- **Overview** — KPI totals (6.46B people, $94.18T combined GDP, median life
  76.3 yrs, median GDP per capita $9,131), a population-share strip (every
  segment is one country, sized by its 2024 population), search, region
  filters, and a sortable table of all 36 countries × 10 indicators.
- **Country profile** (`#/country/JPN`) — big numbers, a 2015–2024
  population line chart, "how it compares" bars against the regional median,
  and the full 10-indicator table with rank of 36, year, and World Bank code.
- **Compare** (`#/compare/USA,CHN,IND`) — pick 2–4 countries; grouped bar
  charts (each indicator scaled to its own leader) plus a side-by-side table
  that marks the best value in every row.
- **Rankings** (`#/rankings`) — per-indicator top-10 bar charts and the full
  36-country ranking. For unemployment, inflation and infant mortality, #1
  is the lowest.
- **Sources** (`#/sources`) — every dataset by name, World Bank code,
  coverage, and the years actually in use, plus the method and honest gaps.

## Data sources + years

One source for all ten indicators: the **World Bank, World Development
Indicators**, fetched from `api.worldbank.org` on 2026-11-26 (WDI vintage
last updated 2026-11-11). WorldLedger is not affiliated with the World Bank.

| Indicator | World Bank code | Years in use |
| --- | --- | --- |
| Population | SP.POP.TOTL | 2024 |
| GDP | NY.GDP.MKTP.CD | 2024 |
| GDP per capita | NY.GDP.PCAP.CD | 2024 |
| Life expectancy | SP.DYN.LE00.IN | 2024 |
| Unemployment | SL.UEM.TOTL.ZS | 2021, 2024 |
| Inflation (CPI) | FP.CPI.TOTL.ZG | 2024 |
| Infant mortality | SP.DYN.IMRT.IN | 2024 |
| Internet users | IT.NET.USER.ZS | 2020, 2024 |
| Forest area | AG.LND.FRST.ZS | 2024 |
| Urban population | SP.URB.TOTL.IN.ZS | 2024 |

Rule: latest available value per country in 2020–2024; almost everything is
2024. Population trends are the published yearly totals, 2015–2024.

## Honest limits

- **Inflation is missing for two countries.** The World Bank publishes no
  consumer-price inflation for DR Congo or Myanmar in 2020–2024. Those cells
  show "—", never a zero.
- **Two older vintages.** Ukraine's unemployment is 2021 (9.83%) and
  Myanmar's internet use is 2020 (45.4%) — the latest published, labelled
  with their year wherever they appear.
- **Egypt's forests.** Forest area is 0.004% of Egypt's land area — shown as
  0.00%. Egypt has effectively no forest; the number is real, not a rounding
  error.
- **36 countries, not the world.** The ledger covers the 36 most populous
  countries with complete WDI coverage; it does not claim global totals.
- **No map.** Regional grouping is by the UN geoscheme (Türkiye in Asia,
  Russia in Europe); there is no choropleth — the region panels and the
  population-share strip carry the geography instead.
- **CO2 was dropped.** The WDI CO2 indicators returned "indicator not found"
  at fetch time, so urban population is the tenth indicator instead.

## Approach

- **Design:** Tufte-style information density — paper background, one teal
  data hue, serif display type, tabular numerals, rust only for problem
  flags. No gradients, no stock imagery, no library: charts are hand-rolled
  canvas (horizontal bars, grouped bars, line).
- **Files, one job each:** `app/data.js` (verified dataset),
  `app/format.js` (number formatting), `app/charts.js` (canvas renderers),
  `app/views.js` (the five views), `app/main.js` (hash router + state),
  `app/index.html` (shell), `app/style.css` (design tokens). First load is
  ~35 KB of source; there is nothing else to download.
- **Candidates:** two home layouts were built and tested head-to-head with
  two independent model judges in both orders (Groq gpt-oss-120b, Xkiro
  cohere/command-r). The table-first home won 3 of 4 (Xkiro A/A, Groq B/A);
  the story-led variant was removed. A cruel-judge review then added the
  population-share strip to the hero — the biggest fixable loss reason was
  the absence of any visual device on the cover.
- **Verification:** every value in `app/data.js` was machine-checked against
  the raw World Bank API dump (0 mismatches across 36 countries × 10
  indicators + 10-year trends). Every view was screenshot in real headless
  Chromium at 1280×800 and 390×844; the four shipped screenshots are in
  `screenshots/`.

## Build / grade

`main.ts` (Node 22 stdlib only) copies `app/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` and writes `dossier.json` via the vendored
`buildDossier`. It throws if `MAKEFUN_OUTPUT_DIR` is unset, and pins the
dossier's sha256 + byte length. The repo is mounted read-only at grade time;
the only writable directory is the output dir.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
