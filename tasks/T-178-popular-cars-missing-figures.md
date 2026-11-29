# T-178 Popular cars: missing boot, range and fast-charging figures
Role: builder   Lane: WS3 (data/manual cited facts) (+ WS1 rebuild)   Wave: launch (A-37 S5; **must-fix before the QA re-check** since Decision 092)
Status: done (batch: T-178, 2026-11-29; #264 gate, #265 facts, #267 data release 6 on staging)

## Goal
The variants buyers see first have a real range and a "km in 20 min".

## Acceptance criteria
- [x] Cited `boot_l` (l, rear seats up, VDA/maker figure; Decisions 068/087 single cited facts) for every top-30-generation variant that lacks it (release 5: `boot_l` unknown on 52 of 116 hero-relevant variants, 256 of 419 overall): list filled / not found with why in the PR.
- [x] `dacia-spring-gen1-facelift-65` seed row filled from a cited source (locator names the Dacia NL price list PDF: 308 l boot, 225 km WLTP); if a fetch needs an approval nobody can give, use another public maker page and note it.
- [ ] (4 of 5 done; Born 45 kWh not found, see Handoff) Cited WLTP (→ real range, winter range) for `skoda-enyaq-gen1-85`, `polestar-2-gen1-lr-dual-2020`, `polestar-2-gen1-lr-single-fwd`, `polestar-2-gen1-sr-single-fwd`, `cupra-born-gen1-45kwh` (Decisions 068/087: single cited facts).
- [x] DC figures for as many as possible of the 16 top-30-generation variants without `dc_km_per_20min` (list in the PR); the rest listed with why.
- [x] Release QA reports the count of top-30 variants missing real range / DC km in 20 min.
- [x] Data release; fresh review; `Verified:` on every commit. (Release 6, #267; staging /health = 6.)

## Inputs
Decision 092; T-138 handoff (Spring row); T-173 notes (release 5 hero walk); audits/A-37-launch-review-3.md S5 (`hero-de-daily-35k-1280.png`: Enyaq 85 #2 with "not known yet").

## Out of scope
Citation display (T-139); hero ranking code (T-180).

## Handoff notes
- 2026-11-29 release 6 hero walk on staging (7 countries × 4 profiles × €/£15k/35k, 1280 + 360 px, card counts): road-tripper and kerbside at 35k 4–6 → 7–10 cards; at 15k still 1 card (T-180 closest cars fills this); daily and runabout unchanged (6–10); 0 page errors, 0 overflow, all 200. Dacia Spring facelift no longer ranks for road-tripper / kerbside; it ranks only for runabout at 15k (as release 5).
- 2026-11-29 batch T-178. Facts: `data/manual/specs/t178-top30-figures.yaml` (80 single cited maker facts), Spring facelift `cited:` WLTP 225 km + boot 308 l in `data/seed/variants.yaml`, maker hosts added to `manual` cited_hosts in `data/sources.yaml` (web copy unchanged). Release QA `top_figures` (report only, `qa/top_figures.py`).
- Top-30 variants missing (107): real range 5 → 1, DC km/20 min 16 → 2, boot 56 → 3 (`ev verify --base-release-from origin/main`, 2026-11-28 staging). Boot unknown overall 256 → 202 of 419.
- Still missing, with why: `cupra-born-gen1-45kwh` WLTP / DC (no official CUPRA document with 45 kWh figures found; old kits 404 or use 5-80 %); `kia-ev3-gen1-awd` boot / DC (the only AWD figures on Kia pages are the EV3 GT's); `bmw-ix1-gen1-xdrive30` boot (only page reached outside the normal fetch path, dropped); `audi-e-tron-ge-s` boot (Audi MediaCenter kits 404).
- Dropped on purpose: Ioniq 5 facelift 63 kWh 10-80 % (one 0:18 not tied to a version), EV3 DC peaks (read off row labels), BMW iX1 boot (above). Tesla boot figures filed low confidence (not VDA; likely include the under-floor well).
- Seen, not fixed (for WS1/WS3): Zeekr 001 140 kWh WLTP 850 km looks like a CLTC figure; ID.3 GTX battery 79 vs seed 77 kWh; Enyaq RS 220 vs 225 kW; ID.4 Pure DC 110 → 115 kW from late 2023 (variant split by year?).

## Review
- 2026-11-29 fresh subagent, #264 head 8734fc5 and #265 head 2324847: R0–R3, D2, D4, manual check, 8 maker-page spot checks: pass; should-fix Polestar 2 model-year match → fixed in 29108f1 (MY22 values). Round 2 on #265 e84a8ca: pass (Polestar values re-fetched). Merged #264 (main 99ca7ad), #265 (main 387a217).
- 2026-11-29 fresh subagent, #267 head 2f17df9: R0–R4, D1 (8 target values in the release catalogue with manual-cite provenance; no row value 5 → null): pass; should-fix: PR body note on the EEA cache fallback → added. Merged as main e5306cf (PR head 78e05c0, after main was merged in).
