# T-138 Hero: a car with no data on its profile's must-have fields is never a ranked pick
Role: builder   Lane: WS2: apps/web/src/lib/shortlist.ts, hero components (+ WS0 decides the rule; WS3 fills the Spring facelift row)   Wave: launch fixes (A-36)
Status: done (WS2 rule #250 + #251, 2026-11-28; Decision 092. WS3 Spring facelift row moved to T-178)

## Goal
The road-tripper and kerbside shortlists never put a car first whose range and fast-charging figures are unknown (A-36 B1: Dacia Spring 2024 facelift is the only road-tripper and kerbside pick at €15k in NL, DE, FR, ES and IT).

## Acceptance criteria
- [x] WS0 decides the rule (brief 2026-11-28 supersedes the proposal: **an unknown must-have counts as not met for ranking**; the car stays in Show all cars with "—"). Decision entry: asked WS0 in INBOX (supersedes the preset half of Decision 055). Original proposal: a car whose value is unknown on **every** preset field of the profile (road-tripper: real range, DC km in 20 min, boot) is listed with "not known yet" after the cars with known values, without a place number, like an unpriced car (Decision 064 pattern); logged as a decision
- [x] `presetCheck` callers implement it (`rankHero`); unit test with a fixture row that has no range, no DC and no boot data
- [x] Profile-fit acceptance test on the **published** release (REVIEW R4; e2e `hero: every numbered road-tripper and kerbside card has its must-have figures…`, 6 € countries × 3 answer sets × €15k/25k/35k; staging walk after deploy): for road-tripper and kerbside at €15k and €35k in all launch countries, every numbered card has a known real range or winter range
- [ ] (open, WS3) `dacia-spring-gen1-facelift-65` gets its WLTP range and DC figures from the maker sheet (cited), so the row is no longer empty
- [ ] Fresh review (REVIEW.md from origin/main) passes; `## Review` marks A-36 B1 fixed

## Inputs
**A-37 (2026-11-28, QA):** still the only road-tripper pick at €15k in NL/BE/DE/FR/ES/IT on release 4, and the only pick at DE €25k for `role=main&trips=monthly&charge=home`. audits/A-37-launch-review-3.md M1.
audits/A-36-launch-review-2.md B1; screenshots `audits/A-36-screens/hero-*-roadtripper-15k-*.png`; Decisions 050, 064, 065; launch-scope.md §1 ("hard filters first")

## Out of scope
Changing the release scores or the shortlist rules themselves (WS1 / WS0).

## Handoff notes
- 2026-11-28 (batch T-138): `rankHero` leaves out a car with any unknown active preset (must-have), after the budget, score, gate and far-price checks, and counts its models in `unknownMustHave` + `unknownFields`. Visitors see a note (`hero-left-out-unknown`): "Left out: N more cars that may fit, but we don't know their … yet. Show all cars lists them". Removing a preset (pxoff) brings such cars back. `presetUnknown` on picks is gone (always empty now).
- Release 4 effect (vitest sim, 6 € countries × 6 answer sets × 5 budgets): Spring facelift ranked in **0 of 180** runs (was 150). Road-tripper/kerbside at €15–25k: **0 ranked picks** (the Spring was the only one); €30k: 2–3 (was 4–7); €35k: 3–4 (was 8–10). Runabout unchanged (10).
- Main cause of the thin road-tripper list: **`boot_l` is known on 163 of 419 rows**. Tesla Model 3 Highland RWD, Model 3 gen1 LR, Model Y, Ioniq 6 LR and ID.3 GTX drop out only for unknown boot. A WS3 boot-volume fill (cited) brings them back with no code change.
- Spring facelift row (WS3): not filled here. The seed row's locator already mentions "308 L boot, 225 km WLTP" from the Dacia NL price list PDF, but the PDF fetch needed Menno's approval and wasn't answered, so no quoted values were added.
- Tests changed (Test-change lines in the PR): properties.test.ts Decision 055 properties now state the T-138 rule; shortlist.test.ts "unscored" fixture runs with presets off; hero.spec.ts count-10 checks use "min(10, models that fit)" and the €25k road-tripper layout tests use €40k.

## Review
<!-- Reviewer: name, date, head SHA, REVIEW.md items + verdicts; mark A-36 B1 fixed. -->
- fresh subagent, 2026-11-28: #250 4ee12f3 R0–R4 pass; #251 e3b3170 R0–R4, D3, D6 pass, D8 partial (e2e 360 px, no axe) → PASS WITH NITS both. **A-36 B1 / A-37 M1 fixed (code)**: Spring facelift never a card in 54 e2e runs on release 4. Should-fix 1 (data-dependent note check in the #250 map) fixed in 24ce480; should-fix 2 (Test-change line for the €15k/€35k e2e) added to the #251 body. Nits left: a model can appear in both left-out notes (rare); DE/ES draft wording of the note; hero-results e2e vs map use different answer sets.
COORDINATOR 2026-11-28: done. #250 (rubric) + #251 (code) fresh review PASS WITH NITS, should-fixes fixed; staging walk on 63e936c: Spring facelift on 0 of 19 runs, left-out note on all 19. Rule logged as Decision 092. Open WS3 part (cited Spring facelift row) → T-178. → done
