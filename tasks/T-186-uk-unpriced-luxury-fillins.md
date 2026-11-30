# T-186 UK hero: stop unpriced luxury fill-ins (Lucid Air, Lotus Eletre, Zeekr 7X) at low budgets and stop unpriced fill-ins displacing closest cars
Role: builder   Lane: WS2 (apps/web/src/lib/shortlist.ts, apps/web/e2e/hero.spec.ts)   Wave: launch (A-38 M1 — must-fix before public launch)
Status: todo

## Goal
A UK buyer with a £15,000 budget never sees £80k–£100k+ unpriced luxury EVs (Lucid Air, Lotus Eletre, Zeekr 7X) above "Closest at your budget", and unpriced fill-ins never crowd out real priced closest cars.

## Acceptance criteria
- [ ] `farOverBudget()` in `apps/web/src/lib/shortlist.ts` filters out unpriced luxury fill-ins in non-EUR countries (UK) when the segment has no local-currency `price_new`: convert held EUR prices and EUR segment median new list prices using the latest ECB rate already carried in the release's `used_bands[country]` (`how.fx.r`, Decision 093) — for exclusion only, never inventing or displaying a price.
- [ ] `rankHero()` fills `closest` (Decision 094) up to `SHORTLIST_N - priced` (not `SHORTLIST_N - picks.length`), so unpriced fill-ins never steal "Closest at your budget" slots from real priced cars within budget.
- [ ] `closerThan()` in `apps/web/src/lib/shortlist.ts` sorts `band === "not-enough-data"` alongside `ruled-out` (after known-data misses), so unknown-range/DC cars (`renault-zoe-ph1-*`, `dacia-spring-gen1-electric-45`) do not outrank known-data 50 kWh cars (`peugeot-e-208-p21-50kwh`, `opel-corsa-e-f-50kwh`) in €15k/£15k Closest (A-38 M1 should-fix).
- [ ] On release 7, UK £15k road-tripper, daily driver and kerbside show **0** Lucid Air, Lotus Eletre or Zeekr 7X cards; UK £15k road-tripper and kerbside each show **5** priced cards (passing + closest) within £15,000.
- [ ] Unit tests in `apps/web/src/lib/shortlist.test.ts` cover UK GBP `farOverBudget` (segment with no GBP `price_new`, falling back to EUR segment median × `fx.r`), `closest` count (`SHORTLIST_N - priced` when unpriced fill-ins exist), and `closerThan` sorting `not-enough-data` below known-data misses.
- [ ] E2E tests in `apps/web/e2e/hero.spec.ts` (rule G-76):
  - Expand the T-152 luxury fill-in check to **all 7 launch countries** (including `/uk/en`) and include `lotus-eletre` and `zeekr-7x` in the luxury regex.
  - Add `uk` to `FIT_COUNTRIES` in the T-138 profile-fit test.
  - Count **priced** passing cards (`[data-testid="hero-shortlist"] [data-testid="hero-card"]` + `[data-testid="hero-more"] [data-testid="hero-card"]`, excluding `[data-price-basis="none"]`) in the T-180 closest-cars test so unpriced fill-ins can never satisfy the `>= 5` bar.
- [ ] Build on top of `main` **after** T-185 (#280) is fresh-reviewed and merged (both touch `apps/web/src/lib/shortlist.ts` and `apps/web/e2e/hero.spec.ts`).
- [ ] 360/1280 px light + dark (+ 6 % wider letters), axe clean, fresh review in its own worktree, `Verified:` on every commit.

## Inputs
audits/A-38-launch-recheck.md (M1, M3, `hero-uk-roadtripper-15k-1280-light.png`, `hero-uk-kerbside-15k-1280-light.png`, `hero-uk-daily-15k-1280-light.png`, `hero-nl-roadtripper-15k-1280-light.png`); Decisions 064, 092, 093, 094, 095, 096; T-152, T-180, T-182, T-183, T-185 (#280).

### Root cause (verified on release 7)
1. Only 3 of 419 variants carry `price_new.UK` (`hyundai-ioniq-6-gen1-77kwh-rwd`, `skoda-enyaq-gen1-60-2024`, `skoda-enyaq-gen1-85`), covering only segments `D` and `J-medium`. Segments `A`, `B`, `C`, `E`, `F`, `J-large`, `J-small` have **zero** GBP new list prices.
2. `farOverBudget()` skips other currencies (`heldPrices` + `segNew` check `currency === "GBP"` only), so `seg.get("F")` (Lucid Air) and `seg.get("J-large")` (Lotus Eletre, Zeekr 7X) are `undefined` in the UK and all three pass into `unpricedAll` at £15k across road-tripper, daily driver, and kerbside.
3. Because `closest` slices `Math.max(0, SHORTLIST_N - picks.length)` and `picks` includes up to 3 unpriced fill-ins, those 3 luxury cars steal 3 of the 5 slots on UK £15k road-tripper (leaving 1 priced + 3 unpriced luxury + 1 closest), UK £15k kerbside (leaving 0 priced + 3 unpriced luxury + 2 closest), and also reduce closest counts on DE/FR/ES/IT €15k (e.g. daily €15k: 2–3 priced + 3 unpriced + 0 closest).

## Out of scope
Adding cited UK GBP list prices (separate ongoing WS3 work); changing EUR pricing curves or `list_fx` schema.

## Handoff notes

## Review
