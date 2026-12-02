# T-179 Hero results: cards 6–10, the count line, a stale feature-map row
Role: builder   Lane: WS2 (apps/web Hero, e2e/feature-map.yaml)   Wave: launch (A-37 S6, S7, S9; should-fix)
Status: done (Antigravity: batch T-179, PR #305 `746651f` + gate #306 `2e5ecf9`, 2026-12-01)

## Goal
Every top-10 card explains itself and links out, the count line matches the list, and the feature map can pass.

## Acceptance criteria
- [x] "Also worth a look" rows (6–10) show the one-line reason and "See listings" (launch scope §1), in the compact layout; if UX/WS0 decide the compact rows stay without them, WS0 changes the launch-scope sentence instead and this item closes.
- [x] The count line says how many cars fit the answers **and** the budget (e.g. "4 of 23 cars that fit your driving are within €30,000"), not a number larger than the list without explanation.
- [x] `feature-map.yaml` `country-spain-italy` uses selectors that exist after T-132 (country step or header select), and passes on staging.
- [x] 360/1280 light + dark, axe clean; fresh review; `Verified:` on every commit.

- [x] `checkMap` fails when a `feature-map.yaml` testid has no match in `apps/web/src` (A-37 retro proposal 4); test-config change in its own gate PR (G-06).

## Inputs
audits/A-37-launch-review-3.md S6, S7, S9 (`hero-more-de-daily-360.png`, `results-360-dark.png`); T-132, T-146.

## Out of scope
Ranking rules (T-138).

## Handoff notes
- **PR 1 (#305, merged `746651f`):** `LineCard` reason + See listings, budget-aware count line (`pricedTotal` / `fitDriving`), `@country-switcher` + `country-spain-italy` fix, `hero-results` `@hero-more` checks, all 6 i18n dicts, unit + e2e tests.
- **PR 2 (`t-179-checkmap-testid-guard`, gate-only per G-06/G-72):** `checkMap()` in `apps/web/scripts/verify.mjs` now extracts all `@testid` / `[data-testid="..."]` / XPath `@data-testid='...'` selectors from `feature-map.yaml` and fails if any has no static or dynamic template match in `apps/web/src`; covered by unit tests in `apps/web/src/lib/verify-map.test.ts`.

## Review
- PR #305 (`3b0455b`): Fresh independent review PASS — `R0–R3, D6, D8, D10: pass (3b0455b)` (https://github.com/zkMenno/EV-Shortlist/pull/305#issuecomment-7322803053).


- PR #306 (`92b0eb4`, gate-only): Fresh independent review PASS — `R0–R3: pass` (`#issuecomment-7323183200`, merged `2e5ecf9`, `Images` `46728938148` green).
