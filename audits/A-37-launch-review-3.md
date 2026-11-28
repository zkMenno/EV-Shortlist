# A-37 — Launch review 3 (QA, 2026-11-28)

**Reviewer:** QA batch chat (fresh agent, no build context), https://claude.ai/code/session_01JuyZEXv4dqqXhS6WXQA3WM · **Site reviewed:** `https://staging.evshortlist.com` (`/health` → release 4, 2026-11-28 ~15:00 UTC) · **Code:** `main` @ `2b623b6` · **Release:** data-v4 (generated 2026-11-27) · **Checklist:** `REVIEW.md` from `origin/main` · **Scope:** `docs/spec/launch-scope.md` rev 2 (English only, Decision 082) · **Last review:** [A-36](A-36-launch-review-2.md)

**Verdict: not ready for public launch. 4 must-fix** (2 are A-36 blockers whose tasks, T-138 and T-139, were never built), **9 should-fix, 4 nits.**

What got better since A-36: staging now runs the whole release (ranked hero, photos with credits), English only is done (every hidden language redirects to `/{cc}/en`, no language picker), the image builds, axe is clean on 44 page × width × theme runs, nothing scrolls sideways at 360 px (also with ~6 % wider letters), the hero works by keyboard, and the open data download matches its sha256. What still fails is **what a buyer gets for a normal budget**: below about €30k the road-tripper (the most common answer set) gets one car, and it is a car we know almost nothing about; the UK gets nothing; and every hand-entered or maker-sheet number names the wrong source.

Ratings follow REVIEW.md: **must-fix** (blocks public launch), **should-fix** (before public), **nit**. Every finding names the check that caught it or would have.

## What was run (evidence)

| Check | Result |
|---|---|
| Feature map (`apps/web/scripts/verify.mjs --url https://staging.evshortlist.com`, every flow in `e2e/feature-map.yaml`, through the session proxy) | **21 / 22 pass.** `country-spain-italy` fails at step 2: `@hero-countries` no longer exists anywhere in `apps/web/src` (stale row since the T-132 redesign; S9) |
| Hero walk (`workstreams/QA/tools/hero-walk.mjs`) | **7 countries** (NL, BE, DE, FR, ES, IT, UK) × 4 profiles × €/£15k and 35k × 1280 / 360 px = 112 runs: 0 errors, 0 px sideways scroll, 0 shortlisted cards over budget. Ranked cards: NL 57, BE 52, DE 53, FR 52, ES 52, IT 52, **UK 3** |
| Extra hero runs | road-tripper (`role=main&trips=monthly&charge=home`) at FR €30k, NL €20k, DE €25k (`herocards.mjs` in the PR description) |
| Catalogue walk (`catalogue-walk.mjs`) + provenance probe (`probe-trace.mjs`) | 6 variant pages (one per € country + UK), 348 popovers (value + ⓘ) read from the DOM; Nerd mode on `/cars` (cards + table) and on the hero |
| a11y + layout (`probe-a11y.mjs`) | 11 pages (hero steps 1–3, results, catalogue, generation, variant, compare, data, /learn, about) × 360 / 1280 × light / dark = 44 runs: **axe (WCAG 2.2 AA tags) 0 violations, 0 px overflow, 0 page errors**; 22 extra runs at 360 px with `letter-spacing: 0.06em`: 0 px overflow |
| Keyboard | Tab order: skip link → nav → country select → theme → hero radios → popular section; focus ring visible on all 14 stops. Hero completed by keyboard alone (Tab + Space per question) at 360 px; focus moves to the new question heading |
| Release files (data-v4 assets via the REST API) | `catalogue.json`, `used_prices.json`, `shortlist_scores.json`, `open.variants.csv` (sha256 `17ba1324…` = the one on `/data`), `open.LICENSE`, `open.ATTRIBUTION.md` |
| Languages | `/nl/nl`, `/de/de`, `/fr/fr`, `/es/es`, `/it/it`, `/be/fr` → redirect to `/{cc}/en`, `<html lang="en">`, no language picker (A-36 B4 fixed) |

Screenshots: [A-37-screens/](A-37-screens/) (25 small PNGs).

## Must-fix

### M1 · A car with no range, charging or boot data is the road-tripper's only pick below ~€30k · WS2 + WS0 + WS3 · **T-138 (A-36 B1, still todo, not on the Launch board)**
- `dacia-spring-gen1-facelift-65` in release 4: `wltp_range_km`, `real_range_km`, `real_range_winter_km`, `dc_km_per_20min`, `boot_l` all null (only `dc_peak_kw` 30, `battery_kwh_net` 26.8).
- It is the **only numbered card** for road-tripper and kerbside at €15k in NL, BE, DE, FR, ES and IT (24 of 24 runs; the other 3 cards are unpriced Lotus Eletre, Porsche Macan, Zeekr 7X). Reason line: "The newest version, €1,500 under budget" (`hero-nl-roadtripper-15k-360.png`).
- Worse than A-36: at the everyday road-tripper answers (`role=main&trips=monthly&charge=home`) it is the **only pick at DE €25k** ("Your top 1", while the page says "18 models fit your answers"), #2 at NL €20k, #3 at FR €30k.
- **Check that would catch it:** the profile-fit acceptance test proposed in A-36 (R4 on the published release). Still not built; T-138 has it as an acceptance criterion.

### M2 · Every hand-entered and every maker-sheet number names one wrong source · WS1 (+ WS2) · **T-139 (A-36 B2, still todo) + A-37 addendum**
- Release 4 `sources`: `manual` = "Manual entries (hand-entered, cited by URL): Volkswagen Ireland, ID. heat pump page" (390 field values); **new:** `maker-docs` = "Tesla Support United Kingdom, 'Vehicle Power Consumption' (WLTP table)" (281 field values).
- On the site: Audi e-tron GT facelift quattro 622 km WLTP → "Source: Manual entries…: Volkswagen Ireland, ID. heat pump page" (`trace-manual-citation.png`); Audi e-tron S 370 kW → "Source: …Tesla Support United Kingdom". On `/cars?level=nerd` the Volkswagen Ireland line sits under Tesla, Kia and Hyundai numbers.
- Open data: `open.variants.csv` cites `manual` in 2 353 cells, but `open.ATTRIBUTION.md` has no row for `manual` (or `maker-docs`), and the CSV carries no per-fact URL, so a reuser can't trace those values at all.
- **Check that would catch it:** blocking release QA "one source id = one name + URL" (A-36 rule 2), plus "every source id used in `open.variants.csv` has an ATTRIBUTION row".

### M3 · The UK has no prices, so the UK hero is empty · WS1 + WS3 (or Menno: UK later) · **T-172, Q-095**
- `used_prices.json`: UK bands for **1** variant (NL 196, BE 188, DE 170, IT 157, FR 155, ES 155); `price_new.UK` on 1 row. All 30 most popular generations have no UK price.
- UK hero: 3 unpriced cards and "no priced cars" at £15k for every profile; at £35k one or zero ranked cars (`hero-uk-roadtripper-15k-1280.png`, `hero-uk-daily-35k-1280.png`).
- UK is a launch country (Decision 066). Either it gets prices or it waits (scope: Menno, Q-095).
- **Check that would catch it:** release QA "share of the top-30 popular generations priced, per launch country ≥ 80 %" (blocking for launch releases).

### M4 · The most popular used EVs have no price in most countries · WS1 + WS3 · **T-173**
- Of the 30 most popular generations: Tesla **Model 3 gen1** (#2 most popular) unpriced in DE, FR, ES, IT, UK; **Model Y Juniper** unpriced outside NL; **Kia EV3**, **Zeekr 001** unpriced everywhere; **Volvo EX30** priced only in BE. Missing per country: UK 30, DE/FR/ES/IT 5, BE/NL 3.
- Effect: the road-tripper at DE €25k has no Model 3 (the car most buyers with that budget would look at) and lands on M1's Dacia. 282 of 321 priced hero cards are "rough estimate"; 38 come from counted listings (NL/BE only) (A-36 S6, still open).
- **Check that would catch it:** the same coverage gate as M3.

## Should-fix (before public)

| # | Finding | Evidence | Owner | Task | Check that catches it |
|---|---|---|---|---|---|
| S1 | **Parked features visible (D9):** "Lease per month" toggle on `/cars`, car pages and Compare (it opens "Lease offers … coming later"); a **favourites heart** ("Save … to favourites") on every catalogue card. Launch scope: no lease figures; favourites after launch; brand doc: one shortlist, no hearts | `catalogue-1280-dark.png`, `catalogue-lease-mode.png`; `/cars?pay=lease` | WS2 | T-174 | `parked.spec.ts`: no `pay=lease`, no favourites button with flags off |
| S2 | **Car pages have no Simple / Detailed / Nerd** (`SpecValue.tsx` fixes `level="detailed"`): popovers give source + confidence + release date, but no licence and no retrieval date (A-36 S1 open); the **used price band on car pages has no source and no date** (the hero's Nerd mode does show "curve … (2026-11-17), list price source: RDW Open Data") | `probe-trace.mjs`: 6 pages, 126 value popovers with source + release date, 0 with licence; `hero-nerd-price-de.png` | WS2 (+ WS0 schema for the date) | T-175 | D7 run on car pages, not only Explore |
| S3 | **/learn beyond scope, all drafts:** 6 guides listed, 3 outside the launch list (plugs-and-bidirectional, chemistries, voltage-classes); all 6 say "Draft: review needed. An agent wrote this text…"; glossary still has parked terms (v2g, v2h, v2b, v2l, lease, private-lease, trip-fit, known-issues) (A-36 S3 open) | `learn-360-dark.png`; catalogue walk | WS3 + Menno (review) | T-176 | D9 on `/learn` list |
| S4 | **NL has no "≈ €X a month"** (other € countries and UK do; A-36 S4 open) | hero walk: NL 0 of 57 ranked cards with a monthly figure; BE/DE/FR/ES/IT 31–32 | WS3 | T-177 | feature map: monthly figure per launch country |
| S5 | **Popular cars without headline figures:** Skoda Enyaq 85, Polestar 2 (LR dual 2020, LR single, SR single), Cupra Born 45 kWh have no real range or WLTP; 16 of 107 variants in the top-30 generations have no "km in 20 min". Enyaq 85 is #2 on the DE daily-driver €35k shortlist with "Real range: not known yet" | `hero-de-daily-35k-1280.png`; release query | WS3 | T-178 | release QA: top-30 generation variants have real range + DC km/20 |
| S6 | **Cards 6–10 ("Also worth a look") have no reason line and no "See listings" link.** Launch scope: each card shows why it ranks there and a See listings link. A-36: 794 / 794; now only the top 5 | hero walk: `why` and `listings` count = shortlist count in 56 / 56 runs; `hero-more-de-daily-360.png` | WS2 (or WS0: spec line, if the compact rows are the intended T-132 design) | T-179 | feature map `hero-results`: `@hero-more @hero-why` |
| S7 | **"23 models fit your answers" above "Your top 4"** (FR €30k road-tripper): the count ignores the budget, so the page contradicts itself. Say how many fit the budget, and why fewer than 10 | `results-360-dark.png` | WS2 | T-179 | e2e: count line = number of priced fits |
| S8 | Open data: `manual` cited in 2 353 CSV cells with no ATTRIBUTION row (see M2) | `open.ATTRIBUTION.md` | WS1 | T-139 addendum | M2 check |
| S9 | **A check that can't pass:** feature-map flow `country-spain-italy` uses `@hero-countries`, removed in the T-132 redesign, so `verify` fails on every full run and nobody noticed | verify report above | WS2 | T-179 | CI runs `verify.mjs --only` on map rows whose selectors don't resolve (or `checkMap` greps testids) |

## Nits

- **N1** Theme button reads "☀ Night drive" in light and "☾ Night drive" in dark; the icon and the label disagree about what a tap does (`landing-1280-light.png`).
- **N2** Catalogue cards repeat years: "Model 3 (2019–2023) · 2019–2023" (T-169 fixed this on the landing only; `catalogue-1280-dark.png`).
- **N3** Popular section intro says "people drive most in the Netherlands and the UK" on every country's landing, including DE/FR/ES/IT (true of the data, reads odd for a German visitor).
- **N4** Road-tripper estimate on the Model 3 Highland LR (541 km real) comes from "PROVISIONAL generic ratio … sedan 0.86 × WLTP"; labelled estimate, fine for launch, but the word PROVISIONAL in a public popover reads like a placeholder.

## A-36 findings: fixed or not

| A-36 | Now | Evidence |
|---|---|---|
| B1 data-less car is #1 pick | **open → M1** (worse at €20–30k) | hero walk |
| B2 manual facts cite VW Ireland | **open → M2** (plus `maker-docs`) | popovers, release `sources` |
| B3 main can't build the image | **fixed** | staging serves release 4 with scores, prices, photos (T-168) |
| B4 draft translations public | **fixed** | 6 language routes redirect to `/en`, no picker |
| S1 no licence / date per number | **open → S2** | probe-trace |
| S2 Buy / Loan / Lease toggle | **open → S1** | catalogue, car pages, compare |
| S3 /learn + glossary beyond scope | **open → S3** | catalogue walk |
| S4 NL monthly | **open → S4** | hero walk |
| S5 unpriced premium cars fill €15k lists | **better**: max 3 unpriced fill-ins (T-152); Lotus / Macan / Zeekr still the fill-ins | hero walk |
| S6 most prices are estimates | **open** (folded into M4 / T-173) | 282 estimate vs 38 band |
| S7 Ioniq 5 facelift packs / XPENG | **partly**: XPENG P7+ in catalogue now | `/cars` |
| S8 release 1 files tracked | not re-checked | — |

## Passed

- R1 on main; feature map 21 / 22 on staging; hero structure (top-5 shortlist block, rank, photo + credit, price band with basis label, winter range, km in 20 min, Compare button, shareable URL with every answer).
- Budget: 0 shortlisted cards over budget in 112 runs; €15k ≠ €35k everywhere.
- Currency and marketplaces per country: € in NL/BE/DE/FR/ES/IT, £ in UK; listings on autoscout24.nl, 2dehands.be, mobile.de, leboncoin.fr, wallapop, autoscout24.it, autotrader.co.uk.
- D8: axe 0 violations (44 runs), no sideways scroll at 360 px with normal and ~6 % wider letters, light + dark.
- Keyboard: full hero by keyboard, visible focus on every stop.
- D9 partly: `/top`, `/charging` parked (feature map), hidden languages redirect; but see S1.
- Open data: CC BY 4.0 bundle, 5 files with sha256 that match the downloads; ATTRIBUTION excludes ODbL.
- Photos: credit + licence link under every photo checked; "(opens in a new tab)" for screen readers (T-169).
- Hero Nerd: score table and used-price source + date.

## Proposed rules for WS0 (rules.md)

1. **Launch-blocker tasks go on the Launch board the day the audit lands** (M1, M2: A-36 B1/B2 tasks sat in `todo` for 11 days and the T-138 / T-139 ids never appeared under "Launch" on BOARD.md). A QA audit's must-fix list is copied to BOARD "Now" by WS0 in the same session.
2. **Price coverage gate** in release QA: per launch country, ≥ 80 % of the 30 most popular generations priced; blocking for a release that staging or production will serve (M3, M4).
3. **Source-id integrity** (A-36 rule 2, again): one source id = one name + URL; every id used in open data has an ATTRIBUTION row (M2, S8).
4. **Feature map can't rot:** `checkMap` fails when a `@testid` in a map row doesn't exist in `apps/web/src` (S9).
5. **QA walk against staging, not a local build:** `verify.mjs --url <staging>` and the hero walk run fine from a Claude session through the proxy (patch: `chromium.launch({ proxy })` + `ignoreHTTPSErrors`, see `workstreams/QA/tools/launch.mjs`). The next launch review should start there.

## Follow-ups (filed)

- Must-fix: **T-138** (exists, A-36 B1) · **T-139** (exists, A-36 B2; addendum: `maker-docs`, ATTRIBUTION) · **T-172** UK prices or UK later (Q-095) · **T-173** price coverage of popular generations.
- Should-fix: **T-174** parked lease toggle + favourites hearts · **T-175** car-page Nerd level, used-price source + date, licence + retrieval date · **T-176** /learn to launch scope + Menno review · **T-177** NL monthly estimate · **T-178** popular cars' missing figures · **T-179** hero cards 6–10, count line, stale feature-map row.
