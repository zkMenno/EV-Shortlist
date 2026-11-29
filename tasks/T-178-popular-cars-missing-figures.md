# T-178 Popular cars: missing boot, range and fast-charging figures
Role: builder   Lane: WS3 (data/manual cited facts) (+ WS1 rebuild)   Wave: launch (A-37 S5; **must-fix before the QA re-check** since Decision 092)
Status: review (batch: T-178, 2026-11-29; PRs t-178-boot-range-dc + gate/t-178-approvals)

## Goal
The variants buyers see first have a real range and a "km in 20 min".

## Acceptance criteria
- [x] Cited `boot_l` (l, rear seats up, VDA/maker figure; Decisions 068/087 single cited facts) for every top-30-generation variant that lacks it (release 5: `boot_l` unknown on 52 of 116 hero-relevant variants, 256 of 419 overall): list filled / not found with why in the PR.
- [x] `dacia-spring-gen1-facelift-65` seed row filled from a cited source (locator names the Dacia NL price list PDF: 308 l boot, 225 km WLTP); if a fetch needs an approval nobody can give, use another public maker page and note it.
- [ ] (4 of 5 done; Born 45 kWh not found, see Handoff) Cited WLTP (→ real range, winter range) for `skoda-enyaq-gen1-85`, `polestar-2-gen1-lr-dual-2020`, `polestar-2-gen1-lr-single-fwd`, `polestar-2-gen1-sr-single-fwd`, `cupra-born-gen1-45kwh` (Decisions 068/087: single cited facts).
- [x] DC figures for as many as possible of the 16 top-30-generation variants without `dc_km_per_20min` (list in the PR); the rest listed with why.
- [x] Release QA reports the count of top-30 variants missing real range / DC km in 20 min.
- [ ] Data release; fresh review; `Verified:` on every commit.

## Inputs
Decision 092; T-138 handoff (Spring row); T-173 notes (release 5 hero walk); audits/A-37-launch-review-3.md S5 (`hero-de-daily-35k-1280.png`: Enyaq 85 #2 with "not known yet").

## Out of scope
Citation display (T-139); hero ranking code (T-180).

## Handoff notes
- 2026-11-29 batch T-178. Facts: `data/manual/specs/t178-top30-figures.yaml` (80 single cited maker facts), Spring facelift `cited:` WLTP 225 km + boot 308 l in `data/seed/variants.yaml`, maker hosts added to `manual` cited_hosts in `data/sources.yaml` (web copy unchanged). Release QA `top_figures` (report only, `qa/top_figures.py`).
- Top-30 variants missing (107): real range 5 → 1, DC km/20 min 16 → 2, boot 56 → 3 (`ev verify --base-release-from origin/main`, 2026-11-28 staging). Boot unknown overall 256 → 202 of 419.
- Still missing, with why: `cupra-born-gen1-45kwh` WLTP / DC (no official CUPRA document with 45 kWh figures found; old kits 404 or use 5-80 %); `kia-ev3-gen1-awd` boot / DC (the only AWD figures on Kia pages are the EV3 GT's); `bmw-ix1-gen1-xdrive30` boot (only page reached outside the normal fetch path, dropped); `audi-e-tron-ge-s` boot (Audi MediaCenter kits 404).
- Dropped on purpose: Ioniq 5 facelift 63 kWh 10-80 % (one 0:18 not tied to a version), EV3 DC peaks (read off row labels), BMW iX1 boot (above). Tesla boot figures filed low confidence (not VDA; likely include the under-floor well).
- Seen, not fixed (for WS1/WS3): Zeekr 001 140 kWh WLTP 850 km looks like a CLTC figure; ID.3 GTX battery 79 vs seed 77 kWh; Enyaq RS 220 vs 225 kW; ID.4 Pure DC 110 → 115 kW from late 2023 (variant split by year?).

## Review
