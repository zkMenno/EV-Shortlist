# T-186 UK hero: stop unpriced luxury fill-ins (Lucid Air, Lotus Eletre, Zeekr 7X) at low budgets and stop unpriced fill-ins displacing closest cars
Role: builder   Lane: WS2 (apps/web/src/lib/shortlist.ts, apps/web/e2e/hero.spec.ts)   Wave: launch (A-38 M1 — must-fix before public launch)
Status: review (Antigravity: batch T-186 PR-280, 2026-11-30)

## Goal
A UK buyer with a £15,000 budget never sees £80k–£100k+ unpriced luxury EVs (Lucid Air, Lotus Eletre, Zeekr 7X) above "Closest at your budget", and unpriced fill-ins never crowd out real priced closest cars.

## Acceptance criteria
- [x] `farOverBudget()` in `apps/web/src/lib/shortlist.ts` filters out unpriced luxury fill-ins in non-EUR countries (UK) when the segment has no local-currency `price_new`: convert held EUR prices and EUR segment median new list prices using the latest ECB rate already carried in the release's `used_bands[country]` (`how.fx.r`, Decision 093) — for exclusion only, never inventing or displaying a price.
- [x] `rankHero()` fills `closest` (Decision 094) up to `SHORTLIST_N - priced` (not `SHORTLIST_N - picks.length`), so unpriced fill-ins never steal "Closest at your budget" slots from real priced cars within budget.
- [x] `closerThan()` in `apps/web/src/lib/shortlist.ts` sorts `band === "not-enough-data"` alongside `ruled-out` (after known-data misses), so unknown-range/DC cars (`renault-zoe-ph1-*`, `dacia-spring-gen1-electric-45`) do not outrank known-data 50 kWh cars (`peugeot-e-208-p21-50kwh`, `opel-corsa-e-f-50kwh`) in €15k/£15k Closest (A-38 M1 should-fix).
- [x] On release 7, UK £15k road-tripper, daily driver and kerbside show **0** Lucid Air, Lotus Eletre or Zeekr 7X cards; UK £15k road-tripper and kerbside each show **5** priced cards (passing + closest) within £15,000.
- [x] Unit tests in `apps/web/src/lib/shortlist.test.ts` cover UK GBP `farOverBudget` (segment with no GBP `price_new`, falling back to EUR segment median × `fx.r`), `closest` count (`SHORTLIST_N - priced` when unpriced fill-ins exist), and `closerThan` sorting `not-enough-data` below known-data misses.
- [x] E2E tests in `apps/web/e2e/hero.spec.ts` (rule G-76):
  - Expand the T-152 luxury fill-in check to **all 7 launch countries** (including `/uk/en`) and include `lotus-eletre` and `zeekr-7x` in the luxury regex.
  - Add `uk` to `FIT_COUNTRIES` in the T-138 profile-fit test.
  - Count **priced** passing cards (`[data-testid="hero-shortlist"] [data-testid="hero-card"]` + `[data-testid="hero-more"] [data-testid="hero-card"]`, excluding `[data-price-basis="none"]`) in the T-180 closest-cars test so unpriced fill-ins can never satisfy the `>= 5` bar.
- [x] Build on top of `main` **after** T-185 (#280) is fresh-reviewed and merged (both touch `apps/web/src/lib/shortlist.ts` and `apps/web/e2e/hero.spec.ts`).
- [x] 360/1280 px light + dark (+ 6 % wider letters), axe clean, fresh review in its own worktree, `Verified:` on every commit.

## Inputs
audits/A-38-launch-recheck.md (M1, M3, `hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-kerbside-15k-1280-light.png`, `hero-uk-daily-15k-1280-light.png`, `hero-nl-roadtripper-15k-1280-light.png`); Decisions 064, 092, 093, 094, 095, 096; T-152, T-180, T-182, T-183, T-185 (#280).

### Root cause (verified on release 7)
1. Only 3 of 419 variants carry `price_new.UK` (`hyundai-ioniq-6-gen1-77kwh-rwd`, `skoda-enyaq-gen1-60-2024`, `skoda-enyaq-gen1-85`), covering only segments `D` and `J-medium`. Segments `A`, `B`, `C`, `E`, `F`, `J-large`, `J-small` have **zero** GBP new list prices.
2. `farOverBudget()` skips other currencies (`heldPrices` + `segNew` check `currency === "GBP"` only), so `seg.get("F")` (Lucid Air) and `seg.get("J-large")` (Lotus Eletre, Zeekr 7X) are `undefined` in the UK and all three pass into `unpricedAll` at £15k across road-tripper, daily driver, and kerbside.
3. Because `closest` slices `Math.max(0, SHORTLIST_N - picks.length)` and `picks` includes up to 3 unpriced fill-ins, those 3 luxury cars steal 3 of the 5 slots on UK £15k road-tripper (leaving 1 priced + 3 unpriced luxury + 1 closest), UK £15k kerbside (leaving 0 priced + 3 unpriced luxury + 2 closest), and also reduce closest counts on DE/FR/ES/IT €15k (e.g. daily €15k: 2–3 priced + 3 unpriced + 0 closest).

## Out of scope
Adding cited UK GBP list prices (separate ongoing WS3 work); changing EUR pricing curves or `list_fx` schema.

## Handoff notes
- Branched `t-186-uk-unpriced-luxury-fillins` from `main` `867b448` (after PR #280 merged).
- **Release 7 BEFORE vs AFTER repro (G-51):**
  - **BEFORE:**
    - UK £15k road-tripper: `priced=1`, `unpriced=3` (`lucid-air-gen1-pure`, `lotus-eletre-gen1-base`, `zeekr-7x-gen1-100-kwh-extended-range`), `closest=1` (`renault-zoe-ph1-r110`).
    - UK £15k daily: `priced=5`, `unpriced=3` (`lotus-eletre-gen1-base`, `lucid-air-gen1-pure`, `zeekr-7x-gen1-100-kwh-extended-range`), `closest=0`.
    - UK £15k kerbside: `priced=0`, `unpriced=3` (`lucid-air-gen1-pure`, `lotus-eletre-gen1-base`, `zeekr-7x-gen1-100-kwh-extended-range`), `closest=2` (`kia-niro-ev-de-64kwh`, `renault-zoe-ph1-r110`).
    - NL €15k road-tripper: `closest=4` led by `renault-zoe-ph1-q90` (`not-enough-data`, 3m) and `dacia-spring-gen1-electric-45` (`not-enough-data`, 3m) ahead of `peugeot-e-208-p21-50kwh` and `opel-corsa-e-f-50kwh`.
  - **AFTER:**
    - UK £15k road-tripper: `priced=1`, `unpriced=3` (`ford-mustang-mach-e-gen1-extended-range`, `citroen-e-c4-c41-54kwh`, `mg-mg4-gen1-standard-long-range`), `closest=4` (`peugeot-e-208-p21-50kwh`, `opel-corsa-e-f-50kwh`, `hyundai-kona-electric-os-39kwh`, `volkswagen-e-golf-mk75-36kwh`) → **5 priced cards**, **0** luxury fill-ins.
    - UK £15k daily: `priced=5`, `unpriced=3` (`ford-mustang-mach-e-gen1-extended-range`, `hyundai-kona-electric-os-64kwh`, `hyundai-ioniq-electric-gen1-38kwh`), `closest=0` → **0** luxury fill-ins.
    - UK £15k kerbside: `priced=0`, `unpriced=3` (`ford-mustang-mach-e-gen1-premium`, `citroen-e-c4-c41-54kwh`, `mg-mg4-gen1-standard-long-range`), `closest=5` (`kia-niro-ev-de-64kwh`, `peugeot-e-208-p21-50kwh`, `opel-corsa-e-f-50kwh`, `seat-mii-electric-gen1-ev`, `renault-zoe-ph1-r110`) → **5 priced cards**, **0** luxury fill-ins.
    - NL/BE/DE/FR/ES/IT €15k road-tripper & kerbside: all **5 priced cards** (`priced + closest = 5`), with `peugeot-e-208-p21-50kwh` / `opel-corsa-e-f-50kwh` ranked ahead of `not-enough-data` Zoe / Spring 45.
- **Local web gate (release 7):** `tsc` + `eslint` clean; `vitest` 66/66 files, 584/584 tests; `next build` 5,794 static pages + 5,768 CSP hashes; `budget.mjs` Landing 180.2 KB / Explore 174.0 KB / catalogue 202.1 KB gzip (Perf budget: OK); Playwright `hero.spec.ts` + `hero-sheet.spec.ts` 55/55 passed (1 skipped) incl. G-76 7-country UK checks; `a11y.spec.ts -g "hero-"` 24/24 passed; UK £15k road-tripper/daily/kerbside × 1280/360 px × light/dark + `+0.06em` wide letters + axe: 12/12 checks, 0 violations, 0 px overflow.
- **Ponytail note (G-77):** Reused existing `how.fx` (`CompactBand[5]?.fx`), `heldPrices()`, and `CURRENCY_OF` in `shortlist.ts` with zero schema or UI changes; no new dependencies. Also marks T-185 (`tasks/T-185-hero-trip-distance.md`) `done` with its Round-3 PASS SHA `84b5613` (`#issuecomment-7285348472`, merged `#280` at `867b448`).

## Review

