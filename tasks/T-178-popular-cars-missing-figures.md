# T-178 Popular cars: missing range and fast-charging figures
Role: builder   Lane: WS3 (data/manual cited facts) (+ WS1 rebuild)   Wave: launch (A-37 S5, should-fix)
Status: todo

## Goal
The variants buyers see first have a real range and a "km in 20 min".

## Acceptance criteria
- [ ] Cited WLTP (→ real range, winter range) for `skoda-enyaq-gen1-85`, `polestar-2-gen1-lr-dual-2020`, `polestar-2-gen1-lr-single-fwd`, `polestar-2-gen1-sr-single-fwd`, `cupra-born-gen1-45kwh` (Decisions 068/087: single cited facts).
- [ ] DC figures for as many as possible of the 16 top-30-generation variants without `dc_km_per_20min` (list in the PR); the rest listed with why.
- [ ] Release QA reports the count of top-30 variants missing real range / DC km in 20 min.
- [ ] Data release; fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S5 (`hero-de-daily-35k-1280.png`: Enyaq 85 #2 with "not known yet").

## Out of scope
Dacia Spring facelift (T-138); citation display (T-139).

## Handoff notes

## Review
