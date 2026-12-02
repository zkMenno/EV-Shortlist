# T-193 Top-30 EV Database sanity-check audit & 400V/800V voltage backfill
Role: builder   Lane: WS3 (`data/manual/`) + Researcher (`research/R-42-top30-evdb-sanity-check.md`)   Wave: launch (pre-public data quality, Menno 2026-12-01)
Status: todo

## Goal
Run a systematic side-by-side sanity check of our **top 30 popular EV models/variants** against EV Database **purely as a bug detector** (never copying EV Database figures — Data rule 2), fix every real discrepancy by citing **official OEM spec sheets / press releases**, backfill missing `voltage_class_id` (`400v` / `800v`) across the top 40 popular models so the new 400V/800V filter (T-191) works reliably, and resolve A-39 nit N1 (`hyundai-ioniq-6-gen1` alias variant `boot_l` / duplicate IDs).

## Acceptance criteria
- [ ] **Top-30 EV Database sanity-check report (`research/R-42-top30-evdb-sanity-check.md`):**
  - Compare Release 8 figures for the top 30 popular EV generations (key variants, incl. **Renault Mégane E-Tech EV60/EV40**, **Tesla Model 3 / Y**, **VW ID.3 / ID.4 / ID.7**, **Škoda Enyaq / Elroq**, **Hyundai Ioniq 5 / 6 / Kona**, **Kia EV6 / EV3 / Niro**, **MG4**, **Volvo EX30**, **Polestar 2**, **BMW i4 / iX1**, **Peugeot e-208 / e-2008**, **Renault 5 / Scenic**, **Audi Q4 e-tron**, **Ford Explorer / Mustang Mach-E**, **BYD Atto 3 / Seal**, **Fiat 500e**) against EV Database across: usable battery kWh, WLTP km, DC peak kW, 10–80% / 20-min charging, AC kW, boot L, heat pump, and 400V/800V architecture.
  - Note clearly which differences are intentional (e.g. our own physics/consumption real & winter range model vs EV Database's model) vs genuine spec errors in our catalogue.
- [ ] **OEM-cited fixes (`data/manual/specs/t193-top30-sanity-fixes.yaml`):**
  - Fix every genuine spec error spotted by the audit by citing an **official OEM spec sheet, owner's manual, or press release** (never EV Database — Data rule 1 & 2).
  - Resolve A-39 N1: cite `boot_l: 401` (and check usable battery `77.4` vs `72.6` kWh) on the `hyundai-ioniq-6-gen1-long-range` / `awd` / `standard-range` alias variants so Ioniq 6 shows complete specs.
- [ ] **400V / 800V architecture backfill (`data/manual/specs/t193-voltage-backfill.yaml`):**
  - Backfill `voltage_class_id` (`400v` or `800v`) with OEM citations for every popular model currently `null` or `not-disclosed` (today 180 of 419 variants are unknown — target **≥ 95% coverage on the top 40 generations** so the T-191 400V/800V filter never silently drops major EVs).
- [ ] **Verification:**
  - `uv --directory pipeline run ev manual check` 0 errors, `data_qa.sh` green, `ev release scratch-test` green (G-78), `ruff` + `pytest` green; any `config/approved_changes.yaml` entries in their own strictly gate-only PR (G-06, G-72); fresh independent review in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Menno request 2026-12-01; Data rules 1 & 2 in `AGENTS.md` (derived, not copied; every number traceable); `data/releases/8/` (`ev release fetch 8 --via-gh`); `audits/A-39-launch-go.md` nit N1; Decision 099.

## Out of scope
- Copying or scraping EV Database tables/numbers into our repo (use EV Database strictly as a read-only sanity check; every committed number must come from an official OEM source).
- Web UI redesign (T-191) and OEM photos (T-192).

## Handoff notes

## Review
