# T-193 Top-30 EV Database sanity-check audit & 400V/800V voltage backfill
Role: builder   Lane: WS3 (`data/manual/`) + Researcher (`research/R-42-top30-evdb-sanity-check.md`)   Wave: launch (pre-public data quality, Menno 2026-12-01)
Status: done (Antigravity: batch T-193 sanity-voltage, PR #313 `c8005be`, published in Data release 9 #319 `6878daf`, 2026-12-04)

## Goal
Run a systematic side-by-side sanity check of our **top 30 popular EV models/variants** against EV Database **purely as a bug detector** (never copying EV Database figures — Data rule 2), fix every real discrepancy by citing **official OEM spec sheets / press releases**, backfill missing `voltage_class_id` (`400v` / `800v`) across the top 40 popular models so the new 400V/800V filter (T-191) works reliably, and resolve A-39 nit N1 (`hyundai-ioniq-6-gen1` alias variant `boot_l` / duplicate IDs).

## Acceptance criteria
- [x] **Top-30 EV Database sanity-check report (`research/R-42-top30-evdb-sanity-check.md`):**
  - Compare Release 8 figures for the top 30 popular EV generations (key variants, incl. **Renault Mégane E-Tech EV60/EV40**, **Tesla Model 3 / Y**, **VW ID.3 / ID.4 / ID.7**, **Škoda Enyaq / Elroq**, **Hyundai Ioniq 5 / 6 / Kona**, **Kia EV6 / EV3 / Niro**, **MG4**, **Volvo EX30**, **Polestar 2**, **BMW i4 / iX1**, **Peugeot e-208 / e-2008**, **Renault 5 / Scenic**, **Audi Q4 e-tron**, **Ford Explorer / Mustang Mach-E**, **BYD Atto 3 / Seal**, **Fiat 500e**) against EV Database across: usable battery kWh, WLTP km, DC peak kW, 10–80% / 20-min charging, AC kW, boot L, heat pump, and 400V/800V architecture.
  - Note clearly which differences are intentional (e.g. our own physics/consumption real & winter range model vs EV Database's model) vs genuine spec errors in our catalogue.
- [x] **OEM-cited fixes (`data/manual/specs/t193-top30-sanity-fixes.yaml`):**
  - Fix every genuine spec error spotted by the audit by citing an **official OEM spec sheet, owner's manual, or press release** (never EV Database — Data rule 1 & 2).
  - Resolve A-39 N1: cite `boot_l: 401` (and check usable battery `77.4` vs `72.6` kWh) on the `hyundai-ioniq-6-gen1-long-range` / `awd` / `standard-range` alias variants so Ioniq 6 shows complete specs.
- [x] **400V / 800V architecture backfill (`data/manual/specs/t193-voltage-backfill.yaml`):**
  - Backfill `voltage_class_id` (`400v` or `800v`) with OEM citations for every popular model currently `null` or `not-disclosed` (today 180 of 419 variants are unknown — target **≥ 95% coverage on the top 40 generations** so the T-191 400V/800V filter never silently drops major EVs).
- [x] **Verification:**
  - `uv --directory pipeline run ev manual check` 0 errors, `data_qa.sh` green, `ev release scratch-test` green (G-78), `ruff` + `pytest` green; any `config/approved_changes.yaml` entries in their own strictly gate-only PR (G-06, G-72); fresh independent review in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Menno request 2026-12-01; Data rules 1 & 2 in `AGENTS.md` (derived, not copied; every number traceable); `data/releases/8/` (`ev release fetch 8 --via-gh`); `audits/A-39-launch-go.md` nit N1; Decision 099.

## Out of scope
- Copying or scraping EV Database tables/numbers into our repo (use EV Database strictly as a read-only sanity check; every committed number must come from an official OEM source).
- Web UI redesign (T-191) and OEM photos (T-192).

## Handoff notes
- **R-42 report (`research/R-42-top30-evdb-sanity-check.md`):** Audited 35 top popular EV generations in Release 8 against EV Database strictly as a read-only bug detector (Data rule 2). Documented 5 categories of intentional differences (real/winter range model, derived 10–80% time, Tesla non-VDA boot norm, E-GMP nominal vs estimated usable kWh, unrecorded heat pump) vs genuine spec bugs.
- **OEM-cited spec fixes (`data/manual/specs/t193-top30-sanity-fixes.yaml`, 35 facts):**
  - **A-39 N1 (`hyundai-ioniq-6-gen1`):** Added `boot_l: 401` on `long-range`, `awd`, `standard-range`; fixed `battery_kwh_net` (`72.6` → `77.4` kWh on `long-range`/`awd`, `50.0` → `53` kWh on `standard-range`); filled missing `wltp_range_km: 614` on `77kwh-rwd` and `dc_peak_kw: 232` on `53kwh-rwd`.
  - **Charging & battery fixes:** `tesla-model-y-{gen1,juniper}-long-range-rwd` (`dc_peak_kw` 170 → 250 kW); `hyundai-ioniq-5-facelift-{base,awd}` (`dc_peak_kw: 260`); `volkswagen-id7-gen1-pro-77kwh` (`dc_peak_kw: 175`); `volkswagen-id3-gen1-gtx` (`dc_peak_kw` 175 → 185 kW); `skoda-elroq-gen1-{50,60}` (`ac_kw: 11`); `kia-ev3-gen1-{standard-range,long-range}` (`dc_peak_kw: 101/128`, `ac_kw: 11`); `kia-ev6-facelift-{63kwh-rwd,84kwh-rwd}` (`ac_kw: 11`); `renault-megane-e-tech-gen1-ev40` (`battery_kwh_net` 38 → 40 kWh); `renault-5-e-tech-gen1` (38/50 → 40/52 kWh); `renault-scenic-e-tech-gen1` (57/84 → 60/87 kWh, `60-kwh` `dc_peak_kw` 150 → 130 kW, `heat_pump: standard`); `peugeot-e-2008-p24-54kwh` (`boot_l: 434`); `ford-explorer-gen1-base` (`boot_l: 450`); `ford-mustang-mach-e-gen1-er-{rwd,awd}` (`wltp_range_km: 600/555`); `byd-atto-3-gen1` (`ac_kw` 7 → 11 kW, `dc_peak_kw` 70 → 88 kW).
- **400V/800V voltage backfill (`data/manual/specs/t193-voltage-backfill.yaml` + `data/seed/variant_links.yaml` + `data/seed/platforms.yaml`):**
  - Top-40 popular generations `voltage_class_id` coverage raised from **87.2% (116/133)** to **100.0% (133/133)** (all 17 previously unknown/not-disclosed variants resolved: `volvo-ex30-gen1`, `hyundai-ioniq-5-facelift-63kwh-rwd`, `kia-ev6-facelift-63kwh-rwd`, `bmw-ix1-gen1`, `zeekr-001-gen1`, `xpeng-p7-plus-gen1`, `volkswagen-id5-gen1`, `renault-scenic-e-tech-gen1`), plus 5 bonus generations in ranks 41–55 (`bmw-ix3-gen1`, `opel-mokka-gen1`, `ford-explorer-gen1`, `zeekr-7x-gen1`, `byd-seal-gen1`).
- **Next data refresh:** Release 9 (`data-refresh.yml`) will pick up all T-193 manual facts and voltage links; no `config/approved_changes.yaml` gate PR is needed on this PR (only needed if Release 9 `release_diff` flags any numeric shift).

## Review

- PR #313 (fresh independent reviewer, 2026-12-02, `c313076`, `#issuecomment-7361849110`): `PASS` (merged `c8005be`, published in Data release 9 PR #319 `6878daf`).
