# T-178 Popular cars: missing boot, range and fast-charging figures
Role: builder   Lane: WS3 (data/manual cited facts) (+ WS1 rebuild)   Wave: launch (A-37 S5; **must-fix before the QA re-check** since Decision 092)
Status: doing (batch: T-178, 2026-11-29)

## Goal
The variants buyers see first have a real range and a "km in 20 min".

## Acceptance criteria
- [ ] Cited `boot_l` (l, rear seats up, VDA/maker figure; Decisions 068/087 single cited facts) for every top-30-generation variant that lacks it (release 5: `boot_l` unknown on 52 of 116 hero-relevant variants, 256 of 419 overall): list filled / not found with why in the PR.
- [ ] `dacia-spring-gen1-facelift-65` seed row filled from a cited source (locator names the Dacia NL price list PDF: 308 l boot, 225 km WLTP); if a fetch needs an approval nobody can give, use another public maker page and note it.
- [ ] Cited WLTP (→ real range, winter range) for `skoda-enyaq-gen1-85`, `polestar-2-gen1-lr-dual-2020`, `polestar-2-gen1-lr-single-fwd`, `polestar-2-gen1-sr-single-fwd`, `cupra-born-gen1-45kwh` (Decisions 068/087: single cited facts).
- [ ] DC figures for as many as possible of the 16 top-30-generation variants without `dc_km_per_20min` (list in the PR); the rest listed with why.
- [ ] Release QA reports the count of top-30 variants missing real range / DC km in 20 min.
- [ ] Data release; fresh review; `Verified:` on every commit.

## Inputs
Decision 092; T-138 handoff (Spring row); T-173 notes (release 5 hero walk); audits/A-37-launch-review-3.md S5 (`hero-de-daily-35k-1280.png`: Enyaq 85 #2 with "not known yet").

## Out of scope
Citation display (T-139); hero ranking code (T-180).

## Handoff notes

## Review
