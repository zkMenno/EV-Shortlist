# T-179 Hero results: cards 6–10, the count line, a stale feature-map row
Role: builder   Lane: WS2 (apps/web Hero, e2e/feature-map.yaml)   Wave: launch (A-37 S6, S7, S9; should-fix)
Status: todo

## Goal
Every top-10 card explains itself and links out, the count line matches the list, and the feature map can pass.

## Acceptance criteria
- [ ] "Also worth a look" rows (6–10) show the one-line reason and "See listings" (launch scope §1), in the compact layout; if UX/WS0 decide the compact rows stay without them, WS0 changes the launch-scope sentence instead and this item closes.
- [ ] The count line says how many cars fit the answers **and** the budget (e.g. "4 of 23 cars that fit your driving are within €30,000"), not a number larger than the list without explanation.
- [ ] `feature-map.yaml` `country-spain-italy` uses selectors that exist after T-132 (country step or header select), and passes on staging.
- [ ] 360/1280 light + dark, axe clean; fresh review; `Verified:` on every commit.

- [ ] `checkMap` fails when a `feature-map.yaml` testid has no match in `apps/web/src` (A-37 retro proposal 4); test-config change in its own gate PR (G-06).

## Inputs
audits/A-37-launch-review-3.md S6, S7, S9 (`hero-more-de-daily-360.png`, `results-360-dark.png`); T-132, T-146.

## Out of scope
Ranking rules (T-138).

## Handoff notes

## Review
