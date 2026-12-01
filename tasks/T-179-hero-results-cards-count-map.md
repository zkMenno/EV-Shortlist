# T-179 Hero results: cards 6–10, the count line, a stale feature-map row
Role: builder   Lane: WS2 (apps/web Hero, e2e/feature-map.yaml)   Wave: launch (A-37 S6, S7, S9; should-fix)
Status: doing (Antigravity: batch T-179, 2026-12-01)

## Goal
Every top-10 card explains itself and links out, the count line matches the list, and the feature map can pass.

## Acceptance criteria
- [x] "Also worth a look" rows (6–10) show the one-line reason and "See listings" (launch scope §1), in the compact layout; if UX/WS0 decide the compact rows stay without them, WS0 changes the launch-scope sentence instead and this item closes.
- [x] The count line says how many cars fit the answers **and** the budget (e.g. "4 of 23 cars that fit your driving are within €30,000"), not a number larger than the list without explanation.
- [x] `feature-map.yaml` `country-spain-italy` uses selectors that exist after T-132 (country step or header select), and passes on staging.
- [x] 360/1280 light + dark, axe clean; fresh review; `Verified:` on every commit.

- [ ] `checkMap` fails when a `feature-map.yaml` testid has no match in `apps/web/src` (A-37 retro proposal 4); test-config change in its own gate PR (G-06).

## Inputs
audits/A-37-launch-review-3.md S6, S7, S9 (`hero-more-de-daily-360.png`, `results-360-dark.png`); T-132, T-146.

## Out of scope
Ranking rules (T-138).

## Handoff notes
- **PR 1 (code, `t-179-hero-results-cards-count-map`):**
  - `apps/web/src/lib/shortlist.ts`: added read-only `pricedTotal` (all models fitting answers with a known price in budget, uncapped by `TOP_N`) and `fitDriving` (all models fitting driving answers/presets/gates/known must-haves regardless of budget) to `HeroResult`; no scoring/ranking changes.
  - `apps/web/src/components/Hero.tsx` + `apps/web/src/app/globals.css`: `countText()` reports `"P of T cars that fit your driving are within <budget>."` (or `"P of T cars that fit your driving have a known price."` when no budget is set and unpriced models exist); `LineCard` (rows 6–10 and no-price rows) now renders `reasonText()` (`@hero-why`) and `"See listings"` (`@hero-listings`) in a compact CSS grid that stays within 360 px with `letter-spacing: 0.06em` (G-44).
  - `apps/web/src/components/Switchers.tsx` + `apps/web/e2e/feature-map.yaml`: added `data-testid="country-switcher"` to `CountrySwitcher`, updated `country-spain-italy` to switch via `@country-switcher`, and added `@hero-more @hero-why` + `@hero-more @hero-listings` checks to `hero-results`.
  - All 6 i18n dictionaries (`en`, `nl`, `de`, `fr`, `es`, `it`) updated with the new count keys (Decision 082).
- **PR 2 (gate-only, `t-179-checkmap-testid-guard`):** follows PR 1 merge so `checkMap` testid validation passes on `main` (G-06, G-72).

## Review

