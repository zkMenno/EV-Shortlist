# T-185 Hero asks the furthest place you want to reach without charging
Role: builder   Lane: apps/web (hero)   Wave: post-release-7
Status: done (merged #280 at `867b448`, 2026-11-30)

## Goal
Menno (chat, 2026-11-29): "the wizard should simply ask the distance of a destination the user wants to go to without charging (or back and forth but that can be calculated automatically)". The hero's "What's this car for?" question (stop 2, question 1) becomes that distance question.

## Acceptance criteria
- [x] Question: "How far is the furthest place you want to reach without charging?" with a km field, quick picks (50–400 km) and One way / There and back (there and back doubles it).
- [x] The distance picks the profile: up to 180 km on one charge = daily driver (its own 250 km real-range floor covers that); more = road-tripper. "It's a second car" stays as one tick (runabout). "Not sure, skip" = daily driver, no distance.
- [x] The distance becomes a real-range must-have ("Does 300 km on one charge in winter"), shown and removable like the other "Set by your profile" chips, and it only replaces the profile's own range floor when it asks more.
- [x] URL keeps it (`km`, `back=1`); junk dropped, clamped to 1000 km. Old links (role/trips, no km) work as before.
- [x] Trail pill and sidebar say "150 km there and back"; six languages.
- [x] Tests: vitest (trip maths, presets, URL round trip, profile mapping), e2e hero flow + second car + axe at 360 px light/dark.

## Inputs
- Range rule: real range ≥ trip ÷ (0.8 winter share × 0.9 arrival buffer), rounded up to 10 km. 0.8 = the rules file's own rule of thumb ("300+ km real range (about 240+ in winter)"); 0.1 = the trip-fit arrival buffer (consumption-matrix fixture). PROVISIONAL until T-033.
- Decision 051 parks the full Trip fit module; this is not that (no town, no motorway share, no consumption matrix): one distance → one range must-have. Scope set by Menno in chat.

## Out of scope
Trip fit module (Explore), route planning, per-car winter verdicts.

## Handoff notes
- Done on branch `t-185-hero-trip-distance`. Local gate: tsc, eslint, vitest 581/581, Playwright hero + hero-sheet 53 passed / 1 skipped, axe hero-q-* 8/8 (release 7 build).
- The Next button is not in the sticky dock: docked, it covered the One way / There and back switch on a 360 px phone (axe target-size caught it).
- Open (🟡): the must-have checks `real_range_km` with the 0.8 rule, while the cards show the release's own winter estimate. E.g. MG4 77 kWh: 442 km real passes 300 km there and back, release winter estimate 300 km. Follow-up: check the trip against the release's `winter_range_km` when the row has one.
- Review 1 (PR comment 7283213618, CHANGES) fixed: M1 skip from a second car = daily driver; S1 field shows the 1000 km cap; S2 km=0.2 → no distance; S3 second car + distance shows both; N1 Next uses aria-disabled + description; N2 the switch alone writes no profile; N3 e2e for skip, trip chip + removal, second car text. Pre-existing winter caveat (Hero closest-only) and the winter-estimate follow-up stay open.
- Review 2 (PR comment 7284546661, CHANGES) fixed in `226af37`: reverted accidental `MAX_TRIP_KM` clamp in `BudgetField` (M2) + added custom budget typing test in `hero.spec.ts`.
- Coordinator: log a DECISIONS entry (hero use question → trip distance, Menno 2026-11-29) and BOARD row (done in Decision 095, #283).

## Review
- Round 1 — Fresh reviewer (Antigravity), 2026-11-30, head `3fcbdde` — **CHANGES** (`#issuecomment-7283213618`): M1 skip kept `role=second`, S1–S3, N1–N3. Fixed in `e8ff1a8`.
- Round 2 — Fresh reviewer (Antigravity), 2026-11-30, head `da2f476` — **CHANGES** (`#issuecomment-7284546661`): all 7 round-1 items fixed; 1 new must-fix M2 (`BudgetField` clamped to `MAX_TRIP_KM`). Fixed in `226af37`.
- Round 3 — Fresh reviewer (Antigravity), 2026-11-30, head `84b5613` — **PASS** (`#issuecomment-7285348472`): `R0–R4, D6–D10, D13, G-77: pass` (M2 fixed: `BudgetField` restored, `TripField` 1000 km clamp intact; CI run `46463917922` & Images run `46463918090` green; vitest 581/581, budget OK, Playwright hero+sheet 55/55 passed, 1 skipped). Merged as `#280` (`867b448`).
