# T-180 Hero: show the closest cars when fewer than 5 pass (Decision 094)
Role: builder   Lane: WS2 (apps/web/src/lib/shortlist.ts, hero results components, i18n)   Wave: launch (must-fix before the QA re-check)
Status: todo

## Goal
A road-tripper at €15k sees honest near-misses instead of an empty list.

## Acceptance criteria
- [ ] When fewer than 5 cars pass the active must-haves, fill up to 5 with the nearest misses in a separate "Closest at your budget" group below the passing cars; passing cars always rank first.
- [ ] Each closest car says which must-have it misses and by how much (e.g. "boot 330 l, you asked 380 l"), or "not known yet" for an unknown figure (Decision 092); nearest = fewest misses, then smallest relative shortfall (document the formula in shortlist.ts).
- [ ] The left-out note from T-138 still counts the rest.
- [ ] English (EN + EN-GB) only at launch (Decision 082, REVIEW D6): put new strings in the English catalogue; other languages fill in after launch. 360/1280 px light + dark (+ ~6 % wider letters), axe clean, keyboard.
- [ ] Unit tests (0, 3 and ≥ 5 passing; unknown vs known miss); hero e2e; staging walk after deploy: road-tripper and kerbside at €/£15k and 35k in all 7 countries show ≥ 5 cards (passing or marked closest).
- [ ] Fresh review in its own worktree; `Verified:` on every commit.

## Inputs
Decisions 065, 092, 094; T-138 (#251); T-173 notes (release 5 walk numbers); `data/editorial/shortlist_rules.yaml`.

## Out of scope
Changing the must-have thresholds; data fills (T-178).

## Handoff notes

## Review
