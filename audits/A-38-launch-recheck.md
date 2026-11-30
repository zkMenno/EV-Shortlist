# A-38 — Launch re-check of A-37 M1–M4 on staging release 7 (QA, 2026-11-29)

**Reviewer:** QA batch chat (fresh agent, no build context), `Antigravity: QA A-38 re-check (2026-11-29)` · **Site reviewed:** `https://staging.evshortlist.com` (`/health` → `{"status":"ok","release":7,"time":"2026-11-29T14:48:00.758Z"}`) · **Deployed `main` SHA:** `efe2fedfd653ff5a123b8ef084f5b390b949109b` (`Data release 7 (#279)`, `Images` run `46267456204`, `deploy ev-staging: success`) · **Release:** `data-v7` (generated `2026-11-29T12:57:23+00:00`, `ev release verify 7` = `ok`) · **Checklist:** `REVIEW.md` from `origin/main` · **Scope:** `docs/spec/launch-scope.md` rev 2 (English only, Decision 082) · **Decisions checked:** 091–094 · **Previous review:** [A-37](A-37-launch-review-3.md)

## Public launch verdict: **NO-GO** (1 remaining must-fix: **T-186**, plus repeat hero walk after **T-185 #280**)

Staging is dramatically closer to launch than in A-37:
- **A-37 M1, M2 and M4 are resolved**, and **M3's UK pricing and Decision 093 labels are resolved**.
- **4 of 9 A-37 should-fixes are done** (S1, S4, S5, S8) and **1 is waiting only on Menno's editorial approval** (S3 `/learn` draft banners).
- **Accessibility, layout and English-only are clean**: all **336/336** hero walk runs (plus 84 wide-letter `+0.06em` runs at 360 px) and **44/44** non-hero core page runs pass axe WCAG 2.2 AA with **0** violations, **0 px** sideways scroll, and **0** page/HTTP errors.

What still blocks public launch:
1. **Must-fix — T-186 (new, WS2):** On **UK £15,000** (road-tripper, daily driver, and kerbside), three unpriced £80k–£100k+ luxury EVs (**Lucid Air Pure**, **Lotus Eletre Base**, **Zeekr 7X**) appear prominently under *"These fit your answers but have no price yet"* above *"Closest at your budget"*, and steal 3 of the 5 Decision 094 slots so UK £15k road-tripper gets only **1** closest priced car (`hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-roadtripper-15k-360-dark.png`, `hero-uk-kerbside-15k-1280-light.png`). This is wrong for a buyer and must be fixed before public launch.
2. **Open hero change — T-185 (#280, still open, not deployed on staging):** T-185 replaces the hero's *"What's this car for?"* step with the distance question (*"How far is the furthest place you want to reach without charging?"*, one way / there and back). Because #280 is still open and not part of the `efe2fed` deployment tested here, **this verdict covers the hero as deployed on release 7 only, and the full hero walk (every profile/distance × 7 countries × budgets, 360/1280 px, light+dark, axe, 0 overflow) must repeat after T-185 merges and deploys, before public launch.**
3. **Pre-public items already tracked on `BOARD.md`:** Menno's approval of the 3 launch `/learn` guides (draft banners currently visible, S3 / T-176), plus open before-public should-fixes **T-175** (S2 car-page provenance), **T-179** (S6/S7/S9 hero cards 6–10, count line, stale feature-map selector), and **T-181** (release-5 data follow-ups including per-citation `used_prices.json` `list_source_ids`).

---

## What was run (evidence)

| Check | Result |
|---|---|
| Staging health + deploy SHA | `curl -sS https://staging.evshortlist.com/health` → `200`, `{"status":"ok","release":7,"time":"2026-11-29T14:48:00.758Z"}`; `Images` workflow run `46267456204` (`deploy ev-staging: success`) on `main` SHA `efe2fedfd653ff5a123b8ef084f5b390b949109b` |
| Release 7 integrity (`data/releases/7/`) | `uv run ev release fetch 7 --via-gh` + `uv run ev release verify 7` → `ok`; `qa.json` all 6 blocking checks pass (`provenance` 10,193/0, `licence_gate` 178 sources / 70,477 facts / 0 problems, `images` 119 ok, `source_ids` 178 sources / 507 cited facts, `release_diff` 0 blocking / 1,210 approved, `price_coverage` 30/30 × 7); `impossible_values: 0`, `plausibility` withholds `0`, `top_figures` `0/107` missing |
| Full hero walk on staging | **4 profiles** (roadtripper, daily, runabout, kerbside) × **7 countries** (NL, BE, DE, FR, ES, IT, UK) × **3 budgets** (€/£15k, 25k, 35k) × **2 widths** (1280, 360 px) × **2 themes** (light, dark) = **336 runs** (+ **84** wide-letter `+0.06em` runs at 360 px light): **0** non-200, **0** page errors, **0** HTTP ≥ 400 errors, **0 px** overflow, **0 px** wide-letter overflow, **0** axe WCAG 2.2 AA violations, **0** over-budget cards |
| M2 citation spot-check + live DOM + link follow | 10 random cited facts (5 `manual-cite-*`, 5 `maker-docs-cite-*`) across 10 distinct variants + `/de/en/ev/audi/e-tron-gt/facelift/quattro` + `/nl/en/cars?level=nerd`: **10/10** live staging popovers show their own OEM citation (`0` VW Ireland / Tesla UK leaks); **9/10** external URLs HTTP `200` (verified OEM HTML figures / `%PDF-` headers); **1/10** Audi MediaCenter `/download` URL HTTP `404` (`200` without `/download`, nit) |
| M3 UK labels + Nerd ECB rate | Live staging checks on UK hero £25k Nerd (`m3-uk-hero-25k-nerd.png`), NL hero £/€25k control (`0` converted labels), `/uk/en/cars?level=nerd` (`47` converted cards), `/uk/en` Popular used (`12` converted cards), `/uk/en/ev/skoda/elroq/gen1/85` (converted + ECB rate), `/uk/en/ev/skoda/enyaq/gen1/85` (cited GBP → `0` converted labels) |
| Should-fixes S1–S9 + English-only | Live staging checks for lease fallback + hidden hearts (S1), 6 variant pages provenance (S2), `/learn` index + 12 parked 404s + sitemap + 3 draft banners (S3), NL DNB 5.44 % loan + 47/47 NL hero monthly figures (S4), Enyaq 85 + top-30 figures (S5), 305 `hero-more` cards + FR €30k count line (S6/S7), `/nl/en/data` sha256 vs `open/variants.csv` + `ATTRIBUTION.md` (S8), `feature-map.yaml` `@hero-countries` grep (S9), 6 hidden-language redirects (`/nl/nl`, `/de/de`, `/fr/fr`, `/es/es`, `/it/it`, `/be/fr` → `/{cc}/en`, `<html lang="en">`) |
| Non-hero a11y + overflow | 11 core pages (`landing`, `wizard_budget`, `catalogue`, `generation`, `variant`, `compare`, `data`, `learn_index`, `learn_guide`, `about`, `uk_landing`) × 360/1280 px × light/dark = **44 runs** (+ 11 wide-letter `+0.06em` runs at 360 px): **0** axe WCAG 2.2 AA violations, **0 px** overflow, **0 px** wide-letter overflow, **0** page errors |

Screenshots: [A-38-screens/](A-38-screens/) (17 PNGs, 2.15 MB, 128-colour).

---

## Re-check of A-37 must-fixes (M1–M4)

### M1 · No unknown-data car as a road-tripper hero pick (Decision 092); closest cars explain what they miss (Decision 094) — **PASS (with 2 follow-ups)**

- **Dacia Spring facelift (`dacia-spring-gen1-facelift-65`):** Fixed in both data and ranking. In release 7 it now carries cited figures (`wltp_range_km: 225`, `real_range_km: 191.2`, `real_range_winter_km: 123`, `dc_km_per_20min: 36.9`, `boot_l: 308`), is `ruled-out` by `dc-not-terrible`, and appears on **0 / 84** road-tripper and kerbside combos (was 24/24 at €15k and the sole DE €25k pick in A-37).
- **DE €25k road-tripper** (`hero-de-roadtripper-25k-1280-light.png`): now ranks **10 priced cars** — #1 Tesla Model 3 Long Range AWD (334 km winter / +252 km in 20 min / 561 l boot), #2 Skoda Enyaq 80, #3 VW ID.3 Pro (14 models fit).
- **Unknown must-haves (Decision 092):** Across all 84 combos, **0** priced road-tripper or kerbside picks have unknown `real_range_km` or unknown `dc_km_per_20min`, and **0** non-vetted cars with any unknown must-have appear as a ranked pick.
  - **Nuance to log (should-fix / WS0 + WS3):** T-183 (`shortlist.ts:718-721, 780`) added a `vetted(row)` 1-unknown exception for generations present in `menno-picks.yaml` (including verdict `"unrated"`). On release 7, that lets **3** variants rank with 1 unknown must-have: `hyundai-ioniq-6-gen1-long-range` (unknown `boot_l`, verdict `unrated`, 14 runs — e.g. #2 on `hero-es-kerbside-35k-1280-light.png`, displaying *"Not known yet: boot space"* next to the active *"Boot 350+ litres"* chip), `kia-ev3-gen1-standard-range` (unknown `ac_kw`, `consider`, 6 kerbside runs), and `skoda-elroq-gen1-50` (unknown `ac_kw`, `consider`, 1 kerbside run). WS0 should log this amendment to Decision 092 (already flagged in T-183 review) and WS3 should cite Ioniq 6 `boot_l` (401 l).
- **Closest cars (Decision 094):** Every closest card across all 84 combos (`0` exceptions) renders a plain-language `Misses: …` line stating each missed must-have and shortfall (or `"not known yet"`), and every gate-ruled-out closest card renders `"Ruled out by our rules for this profile: …"` with no wrong `"250 km real range"` text (`hero-nl-roadtripper-15k-1280-light.png`, `hero-nl-roadtripper-15k-360-light.png`).
  - **Blocking interaction in UK £15k (filed as T-186):** Unpriced luxury fill-ins steal 3 of the 5 `SHORTLIST_N` slots so UK £15k road-tripper shows only **1** closest car (and kerbside **2**). See M3 below.
  - **Should-fix (closest ordering):** In **10 of 14** €15k road-tripper & kerbside runs (NL, BE, FR, ES, IT), `not-enough-data` cars missing **3** must-haves including unknown range & DC (`renault-zoe-ph1-q90`/`r110`, `dacia-spring-gen1-electric-45`) rank **above** real 50 kWh cars missing only boot (`peugeot-e-208-p21-50kwh`, `opel-corsa-e-f-50kwh`) because unknown range bypasses the `winter-range-floor` gate while e-208/Corsa-e trigger it (`closerThan` sorts `band !== "ruled-out"` ahead of `misses.length`; `hero-nl-roadtripper-15k-1280-light.png`). Fix: sort `not-enough-data` alongside `ruled-out` (or after known-data misses) in `closerThan()`.

---

### M2 · Hand-entered (`manual`) and maker-sheet (`maker-docs`) numbers show their own source — **PASS**

- **Release 7 provenance:** `catalogue.json` has **178** sources (`102` `manual-cite-*`, `61` `maker-docs-cite-*`), **1,037** field values on per-citation IDs, and **0** bare `manual` / **0** bare `maker-docs` provenance entries. Blocking `source_ids` QA check passes (`507 cited facts each on their own citation`).
- **A-37 poster child fixed:** `/de/en/ev/audi/e-tron-gt/facelift/quattro` (`622 km` WLTP) now cites `"Manual entries (hand-entered, cited by URL): Audi media release 'Entering the premium class: Audi e-tron GT quattro combines emotional design, performance, and comfort' (13 May 2025, audi.com)"` (`m2-etron-gt-popover.png`, `0` VW Ireland mentions). `/nl/en/cars?level=nerd` has **0** `"Volkswagen Ireland"` mentions on non-VW cars.
- **10 random cited facts checked on live staging DOM + external URL followed (seed `20261129`, 5 `manual-cite-*` + 5 `maker-docs-cite-*`):**

| # | Source ID | Variant & field | Live DOM popover | External URL followed |
|---|---|---|---|---|
| 1 | `manual-cite-f4468c86` | `mg-mg4-gen1-xpower` `boot_l=388` | PASS (`MG Motor UK, MG4 EV model page`, 0 leaks) | `200` HTML (`mg.co.uk/model/mg4-ev`, contains `388` & `XPOWER`) |
| 2 | `manual-cite-b5501b53` | `skoda-elroq-gen1-60` `dc_peak_kw=165` | PASS (`Škoda Storyboard, Elroq Technical specifications`, 0 leaks) | `200` `%PDF-1.5` (`cdn.skoda-storyboard.com`, 140 KB) |
| 3 | `manual-cite-cc5673a9` | `audi-e-tron-gt-facelift-rs-performance` `dc_km_per_10min=147.9` | PASS (`Audi technical data / press release`, 0 leaks) | **`404`** on `audi-mediacenter.com/.../download` (Audi moved to `audi.com/en/media-releases/...`; **`200`** HTML without `/download`, contains `320`, `18.7`, `RS e-tron GT performance` — **nit for WS3**) |
| 4 | `manual-cite-06c07345` | `volkswagen-id7-gen1-gtx` `dc_avg_10_80_kw=138.9` | PASS (`Volkswagen Newsroom, press kit ID.7 GTX`, 0 leaks) | `200` `%PDF-1.7` (`volkswagen-newsroom.com`, 7.1 MB) |
| 5 | `manual-cite-6fe3bf0d` | `volkswagen-id4-gen1-pure` `dc_minutes_10_80=29.5` | PASS (`Volkswagen Newsroom, press kit ID.4 and ID.5`, 0 leaks) | `200` `%PDF-1.6` (`volkswagen-newsroom.com`, 248 KB) |
| 6 | `maker-docs-cite-6324882c` | `kia-ev3-gen1-awd` `dc_avg_10_80_kw=102.6` | PASS (`Kia UK, EV3 specification page`, 0 leaks) | `200` HTML (`kia.com/uk/new-cars/ev3/specification/`, contains `81.4`, `31`, `128`, `EV3`) |
| 7 | `maker-docs-cite-0b8e3d2c` | `renault-zoe-ph1-q90` `ac_kw=43` | PASS (`Renault UK Press, Renault ZOE Press Information, July 2017`, 0 leaks) | `200` `%PDF-1.5` (`press.renault.co.uk`, 1.24 MB) |
| 8 | `maker-docs-cite-b8ebb2df` | `hyundai-kona-electric-sx2-long-range` `dc_km_per_20min=116.9` | PASS (`Hyundai Motor Europe, KONA Electric Technical Data (09/2023)`, 0 leaks) | `200` `%PDF-1.5` (`hyundai.news`, 132 KB) |
| 9 | `maker-docs-cite-0284de91` | `mercedes-eqb-gen1-base` `real_range_winter_km=276` | PASS (`Mercedes-Benz AG, EQA and EQB upgraded throughout (24 Aug 2023)`, 0 leaks) | `200` `%PDF-1.7` (`mercedes-benz-media.co.uk`, 213 KB) |
| 10 | `maker-docs-cite-d28fb037` | `renault-megane-e-tech-gen1-ev40` `dc_minutes_10_80=27.9` | PASS (`Renault Ireland, Megane E-Tech electric FAQ`, 0 leaks) | `200` HTML (`renault.ie/.../electric-faq.html`, contains `22`, `85`, `40 kWh`) |

- **Non-blocking notes:**
  - `used_prices.json` `list_source_ids` still uses generic `manual` on `539` bands (rendered in hero Nerd mode as `"List price source: Manual entries (hand-entered, cited by URL)"` — no longer a wrong car, just generic; already tracked in **T-181**).
  - `<Num>` popovers render the source name as plain text without a clickable link to the source URL (good polish item for **T-175**).

---

### M3 · UK priced results at £15k / £25k / £35k & converted estimate labels (Decision 093) — **PARTIAL FAIL → Must-fix T-186**

#### What passes (UK pricing + Decision 093 labels)
- **UK data coverage:** `192` variants priced in `used_prices.json` (was `1` in A-37), `30/30` top-30 popular generations priced (`559` converted bands with ECB `list_fx` + `10` direct cited GBP bands on `skoda-enyaq-gen1-85`, `skoda-enyaq-gen1-60-2024`, `hyundai-ioniq-6-gen1-77kwh-rwd`).
- **Decision 093 labels & Nerd ECB rate verified live:**
  - **UK hero £25k Nerd** (`m3-uk-hero-25k-nerd.png`): `5/5` shortlist cards show `"Estimate from EU list price"` + working ⓘ tooltip explaining the VAT swap and ECB annual average conversion; Nerd mode shows exact rate, year, source, and date (e.g. `converted at the ECB 2021 annual average rate of £0.8596 per €. Rate source: ECB euro foreign exchange reference rates, annual average, pound sterling (EXR.A.GBP.EUR.SP00.A), retrieved 2026-11-28`).
  - **NL hero control:** `0` converted labels.
  - **UK `/cars?level=nerd`:** `47` cards with `"Estimate from EU list price"` + Nerd ECB rate (`£0.8466 per €`, 2024).
  - **UK `/uk/en` Popular used:** `12` cards with `"Estimate from EU list price"`.
  - **UK variant pages:** `/uk/en/ev/skoda/elroq/gen1/85` (converted) shows per-year `Estimate from EU list price: Netherlands, £0.8568 per € (2025)` + ECB source line; `/uk/en/ev/skoda/enyaq/gen1/85` (cited GBP) shows **0** converted labels (and UK daily £35k shortlist shows `4/5` converted labels because #3 Enyaq 85 uses its cited GBP list price).
- **UK £25k and £35k hero results:** **10/10** priced cars, **0** unpriced fill-ins, **0** closest needed across all 4 profiles (`hero-uk-roadtripper-25k-1280-light.png`, `hero-uk-roadtripper-35k-1280-light.png`).

#### UK matrix (all 4 profiles × £15k / £25k / £35k, release 7 live on staging)

| Profile | £15k (priced / unpriced / closest) | £25k | £35k |
|---|---|---|---|
| Road-tripper | **1** (Niro EV) / **3** (**Lucid Air, Lotus Eletre, Zeekr 7X**) / **1** (Zoe R110) | 10 / 0 / 0 | 10 / 0 / 0 |
| Daily driver | **5** / **3** (**Lotus Eletre, Lucid Air, Zeekr 7X**) / 0 | 10 / 0 / 0 | 10 / 0 / 0 |
| Runabout | 10 / 0 / 0 | 10 / 0 / 0 | 10 / 0 / 0 |
| Kerbside | **0** / **3** (**Lucid Air, Lotus Eletre, Zeekr 7X**) / **2** (Niro EV, Zoe R110) | 10 / 0 / 0 | 10 / 0 / 0 |

#### Judgement on the known UK £15k issue: **YES — wrong for a buyer → Must-fix [T-186](../tasks/T-186-uk-unpriced-luxury-fillins.md)**
1. **Destroys buyer trust:** A UK visitor with a **£15,000 budget** for road-tripper, daily driver, or kerbside sees **Lucid Air Pure (2023–2025)** (not even sold in RHD in the UK, £80k+), **Lotus Eletre Base (£90k+)**, and **Zeekr 7X (2025)** sitting prominently in the middle of the page — and on kerbside £15k they are the **first 3 cars on screen** (`hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-kerbside-15k-1280-light.png`, `hero-uk-daily-15k-1280-light.png`).
2. **Breaks Decision 094's closest-car guarantee:** Because `rankHero()` slices `closest` to `Math.max(0, SHORTLIST_N - picks.length)` and `picks` includes up to 3 unpriced fill-ins, those 3 luxury cars steal 3 of the 5 slots — leaving UK £15k road-tripper with only **1** closest priced car (instead of 4) and UK £15k kerbside with only **2** (instead of 5). The same slot-stealing also hits DE/FR/ES/IT €15k (e.g., daily €15k shows 2–3 priced + 3 unpriced + 0 closest).
3. **Root cause (`apps/web/src/lib/shortlist.ts`):** Only **3** of 419 variants have `price_new.UK` (covering segments `D` and `J-medium` only; 7 of 9 segments — `A, B, C, E, F, J-large, J-small` — have **0** GBP new list prices). Because `farOverBudget()` skips other currencies, `seg.get("F")` (Lucid Air) and `seg.get("J-large")` (Lotus Eletre, Zeekr 7X) are `undefined` in the UK, bypassing T-152/T-183's segment guard.
4. **Fix (filed in `tasks/T-186-uk-unpriced-luxury-fillins.md`):** (a) Convert held EUR prices and EUR segment medians using the latest ECB `how.fx.r` rate already carried on UK `used_bands` (for exclusion only); (b) compute closest count from `SHORTLIST_N - priced` instead of `SHORTLIST_N - picks.length`; (c) expand `hero.spec.ts` T-152 / T-138 / T-180 checks to include UK, `lotus-eletre`/`zeekr-7x`, and priced-only passing counts.

---

### M4 · Top-30 popular used generations priced in all 7 countries — **PASS**

- **Release 7 `price_coverage` blocking QA gate:** **PASS — 30/30 in all 7 launch countries** (NL, BE, DE, FR, ES, IT, UK; threshold ≥ 80 % blocking).
- **Variants with ≥ 1 used band per country:** NL **208** · BE **210** · DE **191** · FR **191** · ES **191** · IT **191** · UK **192** (was UK 1, FR/ES 155, IT 157, DE 170 in A-37).
- **All 5 A-37 missing popular generations now priced in every country:**
  - `tesla-model-3-gen1` (6/6 variants in all 7 countries)
  - `tesla-model-y-juniper` (3/3 variants in all 7 countries)
  - `kia-ev3-gen1` (2/3 variants in all 7 countries)
  - `zeekr-001-gen1` (2/4 variants in all 7 countries)
  - `volvo-ex30-gen1` (3/4 in NL, 4/4 in BE/DE/FR/ES/IT/UK)
- **Counted bands vs model estimates (transparency note, A-36 S6):** Top-30 generations with counted-listing bands: **NL 15/30** (`228` sample bands + `392` model bands overall), **BE 8/30** (`88` sample + `510` model), **DE / FR / ES / IT / UK 0/30** (100 % model estimates: `566`–`569` bands each). All model bands are clearly labelled as estimates under Decisions 043 & 093.

---

## Full hero walk (every profile × 7 countries × €/£15k, 25k, 35k)

- **Matrix:** 4 profiles (`roadtripper`, `daily`, `runabout`, `kerbside`) × 7 countries (`NL`, `BE`, `DE`, `FR`, `ES`, `IT`, `UK`) × 3 budgets (`15k`, `25k`, `35k`) × 2 widths (`1280`, `360` px) × 2 themes (`light`, `dark`) = **336 runs** (+ **84** wide-letter `+0.06em` runs at 360 px light).
- **Layout, accessibility & stability:**
  - 1280 px (168 runs, light + dark): **0** non-200, **0** page errors, **0** HTTP ≥ 400 errors, **0 px** horizontal overflow, **0** axe WCAG 2.2 AA violations.
  - 360 px (168 runs, light + dark + 84 `+0.06em` wide-letter runs): **0** non-200, **0** page errors, **0** HTTP ≥ 400 errors, **0 px** horizontal overflow, **0 px** wide-letter overflow, **0** axe WCAG 2.2 AA violations (`hero-nl-roadtripper-15k-360-light.png`, `hero-fr-roadtripper-25k-360-dark.png`, `hero-uk-roadtripper-15k-360-dark.png`).
  - **Budget & marketplace invariants:** **0** over-budget cards across all 84 combos (shortlist, more, and closest); all 7 listing domains verified (`autoscout24.nl`, `2dehands.be`, `suchen.mobile.de`, `leboncoin.fr`, `es.wallapop.com`, `autoscout24.it`, `autotrader.co.uk`).
  - **English only (Decision 082):** `/nl/nl`, `/de/de`, `/fr/fr`, `/es/es`, `/it/it`, `/be/fr` all redirect cleanly to `/{cc}/en` with `<html lang="en">` and no language picker.
- **Card counts per country (`priced / unpriced / closest` for `[roadtripper, daily, runabout, kerbside]`):**
  - **NL:** 15k `[0/1/4, 2/0/3, 9/1/0, 0/1/4]` · 25k `[9/1/0, 10/0/0, 10/0/0, 8/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **BE:** 15k `[0/1/4, 2/2/1, 10/0/0, 0/1/4]` · 25k `[10/0/0, 10/0/0, 10/0/0, 9/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **DE:** 15k `[1/2/2, 3/3/0, 10/0/0, 0/2/3]` · 25k `[10/0/0, 10/0/0, 10/0/0, 9/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **FR:** 15k `[0/2/3, 2/3/0, 10/0/0, 0/2/3]` · 25k `[10/0/0, 10/0/0, 10/0/0, 9/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **ES:** 15k `[0/2/3, 2/3/0, 10/0/0, 0/2/3]` · 25k `[10/0/0, 10/0/0, 10/0/0, 9/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **IT:** 15k `[0/2/3, 2/3/0, 9/1/0, 0/2/3]` · 25k `[10/0/0, 10/0/0, 10/0/0, 9/1/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`
  - **UK:** 15k `[1/3/1, 5/3/0, 10/0/0, 0/3/2]` · 25k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]` · 35k `[10/0/0, 10/0/0, 10/0/0, 10/0/0]`

---

## Status of the 9 A-37 should-fixes (S1–S9)

| # | A-37 finding | Status | Task | Release 7 staging evidence |
|---|---|---|---|---|
| S1 | Parked lease toggle & favourites hearts visible | **done** | T-174 (#269) | `/nl/en/cars?pay=lease` and Compare show `Buy outright` + `Loan per month` only, `leaseNoticeCount: 0`, `favButtons: 0` (`catalogue-1280-dark.png`) |
| S2 | Car pages lack Nerd switch, used-price source/date, licence & retrieval date | **open** | T-175 (`todo`) | 6 variant pages with `?level=nerd`: `0/6` level switch; `127/127` spec popovers show source + release date, **`0/127` show licence or retrieval date**; non-UK used-price rows lack curve/list source + date |
| S3 | `/learn` beyond scope, all drafts, parked glossary terms | **changed** (code done; draft banners await Menno) | T-176 (#272) | `/nl/en/learn` lists **only the 3 launch guides** (`learn_index-1280-dark.png`); all 3 non-launch guides + all 9 parked glossary terms return `404` and are absent from `/sitemap.xml`; all 3 launch guides still show `Draft: review needed` pending Menno's approval (INBOX 03:00 UTC) |
| S4 | NL missing `"≈ €X a month"` loan estimate | **done** | T-177 (#274) | **47 / 47** NL hero shortlist cards show `"≈ €X a month"` (was 0/57); `/nl/en/cars?pay=loan&level=nerd` prefills `5.44 %` from DNB Table 5.2.7.1 (`5_2_7_1_BVR`, `2026-09`) with CCD2 warning |
| S5 | Popular cars missing headline figures (Enyaq 85, Polestar 2, Born 45, etc.) | **done** | T-178 (#265/#267) + #275 | Release 7 `top_figures`: **0 / 107** top-30 variants missing `real_range_km`, **0 / 107** missing `dc_km_per_20min`, **0 / 107** missing `boot_l`. Skoda Enyaq 85 shows `465 km mixed / 321 km winter / +153 km in 20 min` on DE daily €35k (`hero-de-daily-35k-1280-light.png`) and on `/de/en/ev/skoda/enyaq/gen1/85` |
| S6 | Cards 6–10 (`Also worth a look`) have no reason line or `See listings` link | **open** | T-179 (`todo`) | Across all 84 combos: **305** `hero-more` cards, **0** with `hero-why`, **0** with `hero-listings` |
| S7 | Count line (`N models fit your answers`) contradicts visible list | **changed** (still open at low budgets) | T-179 (`todo`) | Improved on FR €30k (`29 models fit` with 10 priced cards), but still counts unpriced fill-ins at low budgets (e.g. UK £15k road-tripper says `"11 models fit your answers."` with only 1 priced car; NL €15k says `"1 models fit your answers."` with 0 priced + singular grammar nit) |
| S8 | Open data `variants.csv` vs `ATTRIBUTION.md` | **done** | T-139 (#255) | `open/variants.csv` sha256 `a01abfc943774efb2c5fc06f7a0b4208dc8126fffc7d00ee51fd67d94bec9886` matches `/nl/en/data` (release 7); `0` `manual`/`maker-docs` cells (`587`/`403` withheld); all `11/11` CSV source IDs present in `open/ATTRIBUTION.md` |
| S9 | Stale `country-spain-italy` row in `feature-map.yaml` (`@hero-countries`) | **open** | T-179 (`todo`) | `apps/web/e2e/feature-map.yaml:482,495` still references `@hero-countries`, which has `0` matches in `apps/web/src/` |

---

## Nits (A-37 N1–N4 + new A-38 nits)

- **A-37 N1 (open):** Theme button reads `☀ Night drive` in light mode and `☾ Night drive` in dark mode (`catalogue-1280-dark.png`).
- **A-37 N2 (open):** Catalogue cards repeat years: `Model Y (2021-2024) · 2021–2024` and `Model 3 (2019-2023) · 2019–2023` (`catalogue-1280-dark.png`).
- **A-37 N3 (open):** Popular section intro still says `"The used EVs people drive most in the Netherlands and the UK"` on DE/FR/ES/IT landings (wording clarified to `"the site owner's"` in T-169).
- **A-37 N4 (open):** `"PROVISIONAL"` still appears in the Model 3 Highland LR real-range popover.
- **A-38 N5 (new, WS3):** `manual-cite-cc5673a9` (`audi-e-tron-gt-facelift-rs-performance`) URL ends in `/download` on `audi-mediacenter.com` and returns `404`; dropping `/download` redirects to `200` on `www.audi.com/en/media-releases/...`.
- **A-38 N6 (new, WS2):** Stacked profile header on kerbside (`hero-es-kerbside-35k-1280-light.png`) shows two adjacent bare `ⓘ ⓘ` buttons on their own line below `"Road-tripper · no charger at home · city"`.
- **A-38 N7 (new, WS2):** `<Num>` popovers render source names as plain text with no clickable link to the source URL (fold into T-175).

---

## Follow-ups & proposed rules for WS0 (`rules.md`)

- **Filed must-fix task:** **[T-186](../tasks/T-186-uk-unpriced-luxury-fillins.md)** (WS2) — UK £15k unpriced luxury fill-ins (Lucid Air, Lotus Eletre, Zeekr 7X) + `SHORTLIST_N - priced` closest slots + UK e2e coverage.
- **Should-fixes noted (for WS0 to triage / attach to existing tasks):**
  1. `closerThan()` in `shortlist.ts`: sort `band === "not-enough-data"` after known-data misses so unknown-range/DC Zoe Q90/R110 and Dacia Spring 45 never outrank Peugeot e-208 / Opel Corsa-e in €15k road-tripper Closest.
  2. Log T-183's vetted-generation 1-unknown exception as an amendment to Decision 092, and cite `boot_l` (401 l) for `hyundai-ioniq-6-gen1` (WS3).
  3. **Repeat hero walk required:** once **T-185 (#280)** merges and deploys to staging (together with **T-186**), re-run the full hero walk before public launch GO.
- **Proposed checks for `docs/process/rules.md`:**
  1. **Hero luxury fill-in & profile-fit e2e checks run on all 7 launch countries including UK** (not NL / €-only), and the T-180 closest-cars e2e counts **priced** passing cards only (excludes `data-price-basis="none"`), so unpriced fill-ins in a non-EUR currency can never mask missing closest cars or slip past CI (included in T-186 AC).
  2. **QA external-link liveness spot-check** (or periodic `ev manual check --check-links` advisory job) to catch OEM CMS migrations like Audi MediaCenter `/download` 404s.
