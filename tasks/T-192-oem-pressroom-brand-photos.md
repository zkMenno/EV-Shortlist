# T-192 Official OEM pressroom / brand studio photos for website (kept out of CC BY open data)
Role: builder   Lane: WS3 (`data/images/`, `config/`) + WS1 (`pipeline/ev_pipeline/images/`, `pipeline/ev_pipeline/release/`, `pipeline/ev_pipeline/qa/`)   Wave: launch (pre-public redesign, Menno 2026-12-01, Decision 100)
Status: todo

## Goal
Replace amateur street-parked Wikimedia snapshots on the website with clean, official **OEM pressroom / brand studio photos** (Decision 100, matching EV Database quality) for the top 30–40 popular EV generations, while keeping `editorial-press` photos **strictly out of the CC BY 4.0 open-data download** (`open/`) so our open dataset remains 100% CC BY clean.

## Acceptance criteria
- [ ] **Pipeline & schema support for `editorial-press` site-only photos (WS1):**
  - Extend `data/images/` manifest / `pipeline/ev_pipeline/images/` and `qa/checks.py` to support `licence: "editorial-press"` (`site_only: true`) alongside existing CC BY / CC0 Wikimedia photos, requiring `source_url` (official OEM pressroom page/asset), `credit` (`© <Brand> Press`), `retrieved_at`, and `usage_scope: "website-editorial-only"`.
  - **Hard licence-separation guarantee (Data rule 3, Decision 100):** `open/` CC BY export and `ATTRIBUTION.md` MUST exclude `editorial-press` image files/records (or clearly mark them excluded from CC BY), enforced by a blocking QA check and an offline unit test proving zero `editorial-press` assets leak into `open/`.
- [ ] **Source official OEM pressroom photos for the top 30–40 popular EV generations (WS3):**
  - Source clean, official 3/4 exterior studio or press photos from manufacturer pressrooms (Renault, Tesla, Škoda, Volkswagen, Hyundai, Kia, MG, Volvo, Polestar, BMW, Audi, Mercedes-Benz, Peugeot, Citroën, Opel, Fiat, Ford, BYD, Nissan, Mini, Porsche, etc.) for the top 30–40 generations in `popularity.yaml` (including **Renault Mégane E-Tech**, **Tesla Model 3 / Y**, **Škoda Enyaq / Elroq**, **VW ID.3 / ID.4 / ID.7**, **Hyundai Ioniq 5 / 6 / Kona**, **Kia EV6 / EV3 / Niro**, **MG4**, **Volvo EX30**, **Polestar 2**, **Peugeot e-208 / e-2008**, **BMW i4 / iX1**, **Renault 5 / Scenic**).
  - Verify every image is high-resolution, clean 3/4 exterior, properly cropped/converted to `400/800/1600.webp` in `images.tar`, with zero broken links or watermarks. Long-tail generations keep their existing verified photos as fallback.
- [ ] **Verification & PR split:**
  - Keep any gate-file changes (if `config/approved_changes.yaml` or CI/QA thresholds need updates) in their own strictly gate-only PR (G-06, G-72).
  - Run `ruff`, `pytest`, `data_qa.sh`, and `ev release scratch-test` locally; fresh independent review in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Decision 100 (Menno 2026-12-01, supersedes Decisions 081/083 for website display only); Data rules 1 & 3 in `AGENTS.md`; `config/popularity.yaml`; `data/images/`.

## Out of scope
- Scraping EV Database or third-party car sites for photos (source from official OEM pressrooms / brand media kits only).
- Web UI redesign (T-191) and spec/voltage backfill (T-193).

## Handoff notes

## Review
