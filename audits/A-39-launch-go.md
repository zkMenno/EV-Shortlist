# A-39 — Final public-launch GO audit on staging release 8 (QA, 2026-12-01)

**Reviewer:** QA batch chat (fresh agent, no build context), `Antigravity: QA A-39 final GO (2026-12-01)` · **Site reviewed:** `https://staging.evshortlist.com` (`/health` → `{"status":"ok","release":8,"time":"2026-12-02T00:09:17.479Z"}`) · **Deployed `main` SHA:** `ccf7398463474d4930ce7c64166c02fe4dade526` (`T-175: car pages Nerd switch, used-price basis provenance, popover licence & clickable source URLs (A-38 N7) (#309)`, `Images` run `46769883690`, `deploy ev-staging: success`) · **Release:** `data-v8` (generated `2026-12-01T22:18:22+00:00`, `ev release verify 8` = `ok`, PR `#285`) · **Checklist:** `REVIEW.md` from `origin/main` · **Scope:** `docs/spec/launch-scope.md` rev 2 (English only, Decision 082) · **Decisions checked:** 051, 065, 066, 082, 091–095, 098 · **Previous review:** [A-38](A-38-launch-recheck.md)

## Public launch verdict: **GO** (0 engineering/data/UX/a11y blockers; 1 human editorial sign-off left: Menno's approval of the 3 `/learn` draft banners, T-176 / S3)

Every must-fix and pre-launch should-fix from A-37 and A-38 is **verified PASS on live `staging.evshortlist.com`** with **Data release 8** + **T-185** + **T-186** + **T-188** + **T-179** + **T-175** deployed:
- **PR #309 (T-175) already merged & deployed green** prior to this walk (`ccf7398`, merged `2026-12-01T23:27:03Z`; `Images` workflow run `46769883690` `deploy ev-staging: success`).
- **552 / 552 live staging runs (+ 138 wide-letter `+0.06em` G-44 checks) PASS:** **0** non-200 responses, **0** page errors, **0** HTTP ≥ 400 errors, **0 px** horizontal overflow, **0 px** `+0.06em` wide-letter overflow, **0** axe WCAG 2.2 AA violations, and **0** over-budget cards across all 7 launch countries (`NL`, `BE`, `DE`, `FR`, `ES`, `IT`, `UK`), 4 standard profiles + 3 T-185 distance configs, 3 budgets (`15k`, `25k`, `35k`), 12 core pages, 360 px + 1280 px, light + dark.
- **A-38's sole remaining must-fix (T-186) is resolved:** UK £15k (all 4 profiles + T-185 distances) shows **0** luxury unpriced fill-ins (Lucid Air, Lotus Eletre, Zeekr 7X) and full `SHORTLIST_N - priced` Decision 094 closest priced cars (4 on road-tripper & kerbside: Peugeot e-208, Opel Corsa-e, Hyundai Kona Electric, VW e-Golf) with real 50 kWh cars ahead of `not-enough-data` cars.
- **T-185 distance step, T-179 rows 6–10 + budget-aware count line, T-188 rural/sitemap/keyboard/a11y, T-175 car-page Nerd switch + used-price provenance + clickable popover URLs, and Data release 8 spot-checks all PASS.**
- **Only remaining non-code step before flipping public DNS:** Menno's editorial approval of the 3 launch `/learn` guides (`winter-range`, `charging-2026`, `batteries-and-health`) to remove the visible `"Draft: review needed"` banners (T-176 / S3, already in Menno's queue on `BOARD.md`).

---

## What was run (evidence)

| Check | Result |
|---|---|
| Staging health + deploy SHA | `curl -sS https://staging.evshortlist.com/health` → `200`, `{"status":"ok","release":8,"time":"2026-12-02T00:09:17.479Z"}`; `Images` run `46769883690` (`deploy ev-staging: success`) on `main` SHA `ccf7398463474d4930ce7c64166c02fe4dade526` (includes PR #309 T-175 + PR #285 Data release 8) |
| Release 8 integrity (`data/releases/8/`) | `uv --directory pipeline run ev release fetch 8 --via-gh` + `ev release verify 8` → `ok`; all 6 blocking `qa.json` checks pass (`provenance` 10,192/0, `licence_gate` 182 sources / 70,482 facts / 0 problems, `images` 119 ok, `source_ids` 182 sources / 512 cited facts / 0 errors, `release_diff` 0 blocking / 1,757 approved / 17,715 review, `price_coverage` 30/30 × 7); `plausibility` 0 withheld; `top_figures` `0/107` missing |
| Standard hero walk on staging | **4 profiles** (`roadtripper`, `daily`, `runabout`, `kerbside`) × **7 countries** (`NL`, `BE`, `DE`, `FR`, `ES`, `IT`, `UK`) × **3 budgets** (`€/£15k`, `25k`, `35k`) × **2 widths** (`1280`, `360` px) × **2 themes** (`light`, `dark`) = **336 runs** (+ **84** `+0.06em` G-44 runs at 360 px): **0** non-200, **0** page errors, **0** HTTP ≥ 400, **0 px** overflow, **0 px** wide-letter overflow, **0** axe WCAG 2.2 AA violations, **0** over-budget cards, **0** luxury fill-ins on £/€15k |
| T-185 distance hero walk + interactive wizard | **3 distance configs** (`km=250` one-way, `km=120&back=1` there-and-back, `km=80` one-way) × **7 countries** × **2 budgets** (`15k`, `25k`) × **2 widths** × **2 themes** = **168 runs** (+ **42** `+0.06em` G-44 runs): **0** failures, **0** axe violations, **0 px** overflow, **0** luxury fill-ins on 15k. Interactive `/nl/en?q=use&area=town` verified live (`120 km` one-way → `170 km` real range; `There and back` → `240 km` / `340 km` real range; `Next` → `?q=charge&role=main&trips=few_a_year&area=town&km=120&back=1`; 360 px + `+0.06em` clean) |
| T-186 UK £15k + Decision 094 closest check | UK £15k all 4 profiles (`roadtripper`, `daily`, `runabout`, `kerbside`) + 3 T-185 distances: **0** Lucid Air, **0** Lotus Eletre, **0** Zeekr 7X; UK £15k road-tripper & kerbside show `1` priced (Kia Niro EV) + `4` closest priced cars (`Peugeot e-208`, `Opel Corsa-e`, `Hyundai Kona Electric`, `Volkswagen e-Golf`); `0` `not-enough-data` cars jumping ahead of 50 kWh cars |
| T-179 rows 6–10 + budget-aware count line | Across all 84 standard hero combos: **311 / 311** `hero-more` rows have `@hero-why` (**0** missing) AND `@hero-listings` (**0** missing, **0** wrong country domains); **0** `"1 models"` grammar errors; low-budget count lines accurately report priced vs driving fits (e.g. `"1 of 53 cars that fit your driving are within £15,000."`) |
| T-188 rural penalty + `/cars` link + sitemap + keyboard | Country `AnswerTiles` (`[data-testid="hero-country-nl"]`) `ArrowRight` moved `nl` → `de` and `Enter` navigated; `Refine` links to `/{cc}/en/cars` (**0** dead `#explore` anchors across 84 combos); `/sitemap.xml` HTTP `200` with **7/7** `/{cc}/en/cars` and **0** non-EN routes; `area=countryside` displays `Road-tripper · countryside` and matches `shortlist.py` rural penalty |
| T-175 car pages (Variant, Generation, Model) | 7 car pages tested live (`5` variant + `1` generation + `1` model): **7/7** show `Simple / Detailed / Nerd` switch and update `?level=nerd`; `UsedByYear` renders basis, curve source + date + licence, exact `list_source_ids` citation + licence, and Nerd `list × kept %`; `<Num>` popovers render **0** links when closed, `Licence:` + clickable `https://` URLs when open, `Escape` closes (`aria-expanded="false"`) and returns focus (`focusReturned: true`) |
| Data release 8 spot-checks | **Ioniq 6 `boot_l = 401 l`** cited (`manual-cite-143f60ad` / `manual-cite-fde2da84`) on `53kwh-rwd`, `77kwh-awd`, `77kwh-rwd` (live on `/nl/en/ev/hyundai/ioniq-6/gen1/77kwh-rwd` + `/gen1`; 3 alias variants still `null`, logged as nit); **Model Y Juniper LR RWD NL** (`price_new.NL = €51,340`) used estimate `€34,400–€43,800` (`p50 = €39,100` <= list price, Decision 098) with `list_source_ids = ['manual-cite-bf2ff9ed']`; **0** bare `manual` / **0** bare `maker-docs` in `used_prices.json` `list_source_ids` (`540` exact `manual-cite-*` IDs across `4,037` bands); `open/variants.csv` sha256 `f8c83ef5900474f57334cbbf3ac2c06903555a722c1abbdc748363d9c5999f83` matches `/nl/en/data` (`Release 8`) |
| Non-hero core pages + English-only redirects | **12 core pages** (`landing`, `wizard_budget`, `catalogue`, `generation`, `model`, `variant`, `compare`, `data`, `learn_index`, `learn_guide`, `about`, `uk_landing`) × 360/1280 px × light/dark = **48 runs** (+ **12** `+0.06em` G-44 runs): **0** failures, **0** axe WCAG 2.2 AA violations, **0 px** overflow; all 6 hidden-language redirects (`/nl/nl`, `/de/de`, `/fr/fr`, `/es/es`, `/it/it`, `/be/fr`) return HTTP `308` → `/{cc}/en` |

Screenshots: [A-39-screens/](A-39-screens/) (18 PNGs, 5.94 MB, 128-colour).

---

## Feature & data verification

### 1. T-186 (A-38 sole remaining must-fix): UK £15k luxury fill-ins & Decision 094 closest — **PASS**
- **UK £15k road-tripper** (`hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-roadtripper-15k-360-dark.png`): `1` priced shortlist car (**Kia Niro EV**, `£13.2k–£16.9k`, `"Estimate from EU list price ⓘ"`), `3` plausible unpriced fill-ins (**Ford Mustang Mach-E**, **Citroën ë-C4**, **MG MG4** — with `"Left out: 35 more cars without a price here. The prices we know for them, or for cars like them, are more than twice your budget."`), and **4** Decision 094 closest priced cars (**Peugeot e-208**, **Opel Corsa-e**, **Hyundai Kona Electric 39 kWh**, **Volkswagen e-Golf**).
- **UK £15k daily** (`hero-uk-daily-15k-1280-light.png`): `5` priced cars, `0` luxury fill-ins. **UK £15k runabout:** `10` priced cars (`13 of 35`). **UK £15k kerbside** (`hero-uk-kerbside-15k-1280-light.png`): `1` priced + `4` closest priced cars, `0` luxury fill-ins.
- Across all **7 countries** × **15k** (standard + T-185 distances): **0** Lucid Air, **0** Lotus Eletre, **0** Zeekr 7X.

### 2. T-185: Hero distance step (`One way` / `There and back`) — **PASS**
- Interactive check on `/nl/en?q=use&area=town` (`t185-distance-step-1280-light.png`, `t185-distance-step-360-light.png`): entering `120 km` one-way displays `"That's 120 km on one charge. In winter, arriving with a little to spare, that takes about 170 km of real range."`; toggling `"There and back"` updates live to `"That's 240 km on one charge. In winter, arriving with a little to spare, that takes about 340 km of real range."`; clicking `Next` advances cleanly to `?q=charge&role=main&trips=few_a_year&area=town&km=120&back=1`.
- **168 / 168** T-185 distance URL runs (`km=250` one-way, `km=120&back=1` there-and-back, `km=80` one-way × 7 countries × 15k/25k × 1280/360 px × light/dark + 42 `+0.06em` G-44 runs): **0** failures, **0** axe WCAG 2.2 AA violations, **0 px** overflow.

### 3. T-179: Rows 6–10 (`Also worth a look`) + budget-aware count line — **PASS**
- **311 / 311** `hero-more` rows across all 84 standard hero combos render both `@hero-why` (one-line reason) and `@hero-listings` (`See listings` pointing to the exact country marketplace domain: `autoscout24.nl`, `2dehands.be`, `mobile.de`, `leboncoin.fr`, `wallapop.com`, `autoscout24.it`, `autotrader.co.uk`).
- Budget-aware count lines verified at low and mid budgets (e.g. `uk:roadtripper:15000` `"1 of 53 cars that fit your driving are within £15,000."`, `uk:trip250-oneway:15000` `"1 of 45 cars that fit your driving are within £15,000."`, `uk:daily:15000` `"5 of 70 cars that fit your driving are within £15,000."`), with **0** `"1 models"` grammar errors.

### 4. T-188: Rural penalty, `/cars` link, sitemap & keyboard/a11y — **PASS**
- Country `AnswerTiles` keyboard navigation on `/nl/en`: `ArrowRight` moves radio selection `nl` → `de` without premature navigation; `Enter` navigates to `/de/en?...`.
- `Refine` links to `/{cc}/en/cars` on all 7 countries (**0** dead `#explore` anchors).
- `/sitemap.xml` returns `200`, includes `/{cc}/en/cars` for all **7/7** launch countries, and excludes hidden non-English routes.
- `area=countryside` displays `Road-tripper · countryside` and aligns with `pipeline/ev_pipeline/derive/shortlist.py` rural penalty.

### 5. T-175: Car pages Nerd switch, used-price provenance & clickable popover URLs — **PASS**
- **Simple / Detailed / Nerd switch (`?level=`):** Present and working on all 7 tested car pages — Variant (`t175-juniper-nl-nerd-1280-light.png`, `t175-ioniq6-nl-nerd-1280-light.png`, `t175-elroq-uk-nerd-1280-light.png`, Enyaq 85 UK, Audi e-tron GT DE), Generation (`t175-gen-ioniq6-nerd-1280-light.png`), and Model (`/nl/en/ev/hyundai/ioniq-6`). Clicking `Nerd` updates `?level=nerd` and reveals inline provenance + `list × kept %`.
- **Used-price provenance (`UsedByYear`):** Verified live on Model Y Juniper LR RWD NL:
  - `2025: €34,400 to €43,800` / `list €51,300 × 76 % kept`
  - `Curve source: Depreciation curve fitted on our own used price samples (T-113) (2026-11-17, CC-BY-4.0).`
  - `List price source: Manual entries (hand-entered, cited by URL): RDW Open Data, 'Open Data RDW: Gekentekende_voertuigen' (m9d7-ebf2), median catalogusprijs per group (facts cited, no licence).`
- **UK Decision 093 control:** `/uk/en/ev/skoda/elroq/gen1/85` shows `3` `"Estimate from EU list price"` labels + ECB rate; `/uk/en/ev/skoda/enyaq/gen1/85` (cited GBP) shows `0`.
- **`<Num>` popovers (A-38 N7):** **0** links in DOM while closed; clicking opens popover showing `Licence:` + clickable `https://` source URLs (e.g. `https://opendata.rdw.nl/d/gr7t-qfnb`, `https://github.com/open-ev-data/open-ev-data-dataset`, `https://cdn.skoda-storyboard.com/2025/06/Skoda_Elroq_Technical_data_d5686460.pdf`); `Escape` closes (`aria-expanded="false"`) and returns focus to the trigger (`focusReturned: true`, `t175-popover-clickable-url.png`).

### 6. Data release 8 spot-checks — **PASS**
- **All 6 blocking QA checks pass** (`provenance`, `licence_gate`, `images`, `source_ids`, `release_diff`, `price_coverage` 30/30 × 7); `top_figures` `0/107` missing; `plausibility` `0` withheld.
- **Model Y Juniper LR RWD NL (Decision 098):** `price_new.NL = €51,340`; used estimate `p25 = €34,400`, `p50 = €39,100`, `p75 = €43,800` (`p50 <= list_price`); `volkswagen-id4-gen1-pure` NL all 6 bands <= `€39,720`.
- **Exact `list_source_ids` citations:** Across `4,037` used bands (`3,723` with `list_source_ids`), **`0`** bare `manual` and **`0`** bare `maker-docs` remain (`540` exact `manual-cite-*` IDs, down from `539` bare `manual` in release 7).
- **Ioniq 6 `boot_l = 401 l`:** Cited (`401.0 l`) on `hyundai-ioniq-6-gen1-53kwh-rwd`, `hyundai-ioniq-6-gen1-77kwh-awd`, and `hyundai-ioniq-6-gen1-77kwh-rwd` (verified live on `/nl/en/ev/hyundai/ioniq-6/gen1/77kwh-rwd` and `/nl/en/ev/hyundai/ioniq-6/gen1`). See non-blocking nit N1 below for the 3 alias variants.

---

## Full hero walk matrix (7 countries × 4 profiles × 3 budgets, release 8 live)

Priced cards shown per country (`[roadtripper, daily, runabout, kerbside]`):
- **NL:** 15k `[0, 2, 9, 0]` · 25k `[9, 10, 10, 9]` · 35k `[10, 10, 10, 10]` (`hero-nl-roadtripper-25k-1280-light.png`, `hero-nl-roadtripper-25k-360-light.png`)
- **BE:** 15k `[0, 2, 10, 0]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]`
- **DE:** 15k `[1, 3, 10, 1]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]` (`hero-de-roadtripper-25k-1280-light.png`)
- **FR:** 15k `[0, 2, 10, 0]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]` (`hero-fr-roadtripper-25k-360-dark.png`)
- **ES:** 15k `[0, 2, 10, 0]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]` (`hero-es-kerbside-35k-1280-light.png`)
- **IT:** 15k `[0, 2, 9, 0]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]`
- **UK:** 15k `[1, 5, 10, 1]` · 25k `[10, 10, 10, 10]` · 35k `[10, 10, 10, 10]` (`hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-roadtripper-15k-360-dark.png`, `hero-uk-daily-15k-1280-light.png`, `hero-uk-kerbside-15k-1280-light.png`)

All **336/336** standard runs + **168/168** T-185 distance runs + **48/48** core page runs = **552/552** runs (+ **138** `+0.06em` wide-letter G-44 checks): **0** failures, **0** axe WCAG 2.2 AA violations, **0 px** overflow.

---

## Editorial prerequisite & non-blocking post-launch nits

### Pre-DNS editorial item (human, tracked on `BOARD.md`)
- **T-176 / S3 (`/learn` draft banners):** `/nl/en/learn` (`learn_index-1280-light.png`) and `/nl/en/learn/winter-range` still show `"Draft: review needed"` awaiting Menno's editorial approval (INBOX 2026-11-29 03:00 UTC).

### Non-blocking post-launch nits
- **A-39 N1 (WS3):** `boot_l = 401 l` is cited on `hyundai-ioniq-6-gen1-{53kwh-rwd,77kwh-awd,77kwh-rwd}`, but the 3 alias variants (`hyundai-ioniq-6-gen1-{long-range,standard-range,awd}`) still have `boot_l: null`, causing `"Not known yet: boot space"` on `hyundai-ioniq-6-gen1-long-range` in 15 €35k hero runs (e.g. `es:kerbside:35000`). Add `401 l` to those 3 variants in the next data refresh.
- **A-39 N2 (WS2):** While a `<Num>` popover is open, axe reports WCAG 2.2 AA `target-size` on the compact `text-xs` glossary `<a>` links (`num-term-estimate`, `num-term-oneSource`) stacked inside the popover (`0` violations when closed; add small vertical padding or keep inline in a sentence).
- **A-39 N3 (WS0/WS1):** One counted variant-level NL band (`tesla-model-3-highland-rear-wheel-drive`, `basis=band`, `p50=€38,000` vs `price_new.NL=€37,290`, +1.9% — likely options/recent price cut; Decision 098 guards generation-level fallback estimates). Also `FieldProvenance` per-fact retrieval date schema follow-up (noted in T-175).
- **Carryover polish nits (non-blocking):** A-37 N1 (`Night drive` button label in both themes), N2 (repeated years on catalogue cards), N3 (Popular intro wording on DE/FR/ES/IT), N4 (`PROVISIONAL` label in popover), A-38 N6 (stacked `ⓘ ⓘ` on kerbside header).
