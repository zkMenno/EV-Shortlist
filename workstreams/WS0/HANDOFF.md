# COORDINATOR handoff (2026-11-30 20:28 UTC, Antigravity: COORDINATOR 2026-11-30)

Note 2026-11-27 22:20: Both Claude and Antigravity hosts work: Claude uses CLAUDE.md + the Claude-era mechanics (no GraphQL, `workflow_dispatch` after push, PRs via `gh api`); Antigravity uses GEMINI.md.

Migrated from Claude to Antigravity on 2026-11-26 (**PR #208**, Decision 089, rule G-64). Naming: Menno retired the `WS0` label — always write **COORDINATOR** (capitalized) in chat titles, prompts, and updates (repo paths `workstreams/WS0/HANDOFF.md` and `workstreams/WS0/INBOX.md` stay unchanged on disk so scripts/links don't break). Pause procedure stays G-58 (HANDOFF + INBOX line + open task Status).

Repo: **zkMenno/EV-Shortlist** (Antigravity local clone + `gh` CLI; GraphQL, native CI triggers, and merged branch deletion all work normally — see `GEMINI.md`; release fetches use `ev release fetch latest --via-gh` [G-66], release publishes use `gh workflow run data-refresh.yml` [G-70]; claim check `scripts/claim_check.py` [G-75]; Ponytail coding discipline & Antigravity skills [Decision 097, G-77]).

## How we work
One named **COORDINATOR** conversation (started with `/start-coordinator`, retired via `/handoff` when context grows). Every other conversation is a throwaway builder batch (`/start-batch`: starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`, works in its own git worktree per G-71, independent fresh review in a separate worktree before merge using `origin/main:REVIEW.md` + connected-code caller checks, `sh scripts/merge_ready.sh <pr>` READY as its own step right before merge). Menno: one screen, plain language, 🟢/🟡/🔴, exact paste text in code blocks. The COORDINATOR may merge its own docs / gate PRs after a fresh PASS.

## State (verified 2026-11-30 20:28 UTC on `main` `b6a2d4f`)
- **Staging deploy (`main` `b65be0b`):** **Data release 7 (`data-v7`, `latest = 7`)** is live, with **T-185** (#280 `867b448`, hero distance question, Decision 095) and **T-186** (#289 `b65be0b`, A-38 M1/M3 UK luxury fill-ins + priced-only closest + `not-enough-data` sort + G-76 e2e; `Images` `46474952499` green).
  - **`batch T-186 PR-280 (2026-11-29)` is still RUNNING** (`CLAIM T-186 PR-280` open, no `DONE` / `RELEASE` INBOX line yet) — finishing the final GO hero walk on staging.
- **Completed today (2026-11-30):**
  - **Ponytail workflow upgrade:** gate **#286** (`0042fcd`, G-77), note-only **#287** (`a88f0e7`, Decision 097), audit triage **#288** (`e2bbb7f`, T-187–T-190), startup refresh **#290** (`ec04474`, `COORDINATOR 2026-11-30` row + Decision 097 `G-06` typo fix).
  - **T-187 (WS1 pre-launch pipeline fixes):** gate **#292** (`6063304`, 82 release-8 approvals) + code **#293** (`d2ce115`, nested Wikimedia parser + `<nowiki/>` fix, `heat_pump` in `ID_FIELDS` + `winter.INPUT_FIELDS`, `maker-docs`/`manual` derived CC BY provenance propagation, rural `kerb_mass`). Closed out in `#295`.
  - **T-190 (COORDINATOR gate & CI hardening):** scripts **#291** (`8f8891a`: `merge_ready.py` `ci-ok`, `claim_check.py` message-scoped `WORK_ID_TOKEN` multi-task release & 1 MB INBOX guard), gate-only **#294** (`8bf7270`: `$BASE_SHA` `gate-guard`, `--no-renames`, `dependabot-automerge.yml` `ci-ok`, `config/gate-files.yaml` `pipeline/uv.lock` + `scripts/merge_ready.*` + `scripts/claim_check.py`), wrap-up **#295** (`b6a2d4f`: permanent `--no-renames` + `gate-files.yaml` tests [63/63 OK], `tasks/T-190` + `tasks/T-187` `done`, `BOARD.md` refreshed).
- **Running batches right now (`scripts/claim_check.py`):**
  - `Antigravity: batch T-186 PR-280 (2026-11-29)` — `CLAIM T-186 PR-280` (15:05 UTC). Awaiting its `DONE` INBOX line + final staging GO/NO-GO hero walk verdict.
- **Next free numbers:** Decisions up to **097** → next free **098** (spare block `098–099`). Tasks up to **T-190** (`#288`) → next free **T-191**. Rules up to **G-77** (`#286`) → next free **G-78**.
- **Open PRs:** **#285** (`Data release 8`, Monday scheduled refresh, branch `data-release-8`) — re-run `data-refresh.yml` now that `T-187` landed, and triage after `batch T-186 PR-280` finishes.
- **Unhandled INBOX items:** none (only `CLAIM T-186 PR-280` awaiting `DONE`).
- **G-75 reminder:** before giving Menno any batch prompt, run `python3 scripts/claim_check.py <ids>` and check `CHATS.md` + open PRs + remote branches; every prompt starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`.

## Next batch conversations
1. **Parallel now — WS4 + WS1: T-189 (`tasks/T-189-prenightly-jobs-pipeline-docker-hardening.md`)** — `claim_check.py T-189` FREE, zero overlap with `apps/web/`, and unblocked now that T-187 & T-190 (#294 `pipeline/uv.lock` gate) landed. **Sequencing note (#288 review):** open **code PR first** (`pipeline/Dockerfile`, `pipeline/ev_pipeline/**`, drop `"duckdb"` from `pipeline/tests/test_smoke.py` with `Test-change:`), then **gate PR second** (`.github/workflows/images.yml` `smoke-jobs` + `pipeline/pyproject.toml` + `pipeline/uv.lock` — all 3 are now in `config/gate-files.yaml`).
2. **After `batch T-186 PR-280` posts `DONE`:** process its final GO/NO-GO staging hero walk verdict, then verify `claim_check.py T-188` is FREE and brief **T-188** (WS2 pre-launch rural penalty / `/cars` sitemap / `#explore` dead link / 4 keyboard/a11y fixes).
3. **Data release 8 (#285):** re-run `data-refresh.yml` (now carrying T-187's Wikimedia/heat_pump/maker-docs/rural fixes + #292 approvals) and review/merge after `batch T-186 PR-280` finishes.
4. **Pre-public should-fixes (BOARD Next):** Menno's editorial OK on the 3 `/learn` draft guides (T-176); **T-175** (car pages Nerd/provenance + clickable source links), **T-179** (hero cards 6–10, count line, stale `feature-map.yaml`), **T-181** (release-5 data follow-ups + A-38 Ioniq 6 `boot_l` / Audi `/download` 404 / advisory `--check-links` + T-187 WS3 nit `data/images/tools/check_templates.py`), **T-184** (check tooling from T-178/T-183 retros).
5. **Next COORDINATOR gate PR:** mark G-76 shipped (#289), #231 review nits (G-38 parenthetical, `infra/AGENTS.md` rule 2), T-187 retros (sharpen G-55 `<nowiki/>` + extend G-66 `N-1` fetch note).

## Parked / later
- Post-release-4 catalogue/pipeline follow-ups from T-167: (a) WS3: 10 report-only G-62 `missing_input_flag_changes` vs pre-Decision-088 rel 3 (7 missing sibling `power_kw` on `audi-e-tron-ge-55`, `mercedes-eqa-h243-300-350-4matic`, `kia-ev6-gen1-gt`; 3 missing `dc_km_per_20min` incl. T-111 withheld Raven LR); (b) WS1 optional: small-volume RDW trims like MG4 XPower (`n=2 < MIN_SAMPLE=5` in `___7%` sample) cross-joining `rdw-tgk` codes for power/WLTP evidence on `narrow_full` price records.
- Remaining `no-variant` catalogue groups after T-162 (top by NL cars): `kia-ev5-gen1` (4,665), `bmw-ix3-gen2` (3,368), `mg-mg5-gen1` (2,960), `opel-ampera-e-gen1` (2,622), `kia-ev4-gen1` (2,307), `opel-frontera-gen1` (2,027), `xpeng-g9-gen1` (1,822).
- T-159 follow-ups: Q8 e-tron rows hold each other's codes (`tgk_split`); EV6 gen1 77 kWh ties; Taycan 2020–21 versions out on year + no rows for 2024 Taycan / Taycan 4 / GTS (WS3); older shipped WLTPs causing T-155 holds (ID.4 Pro 496 vs 575–650; Enyaq 85 752 vs 607–633).
- OpenEV `markets` filter: parked (zero-diff allowlist design in INBOX 2026-11-18 19:14).
- T-142 data pipeline hardening (report first).
- PR-body checker recounting "main has N" claims (T-155 retro): parked.
- T-158 optional: the stale-lock takeover race (#185 nit 3).
- ~~WS4 follow-up from #207: `images.yml` ignores `docs/**`~~ not an issue: `.dockerignore` keeps `docs/` out of the image; tokens/scenes are committed generated files under `apps/web` (staging batch, 2026-11-28).

## Coordinator remaining items
- Refresh `BOARD.md` (include #230/#231 + Decision 090 enforce) alongside the next T-157 board update so `main` stays quiet while T-157 finishes.
- **T-128** (`Verified:` commit-stamp warning in CI `repo-checks` + flaky-test / self-merge prose in `AGENTS.md`).
- Tiny non-blocking nits from #231 review: clarify `rules.md` G-38 parenthetical (i18n.test.ts still runs all-six completeness tests) and `infra/AGENTS.md` rule 2 old "real domain until decided" line on next gate edit.

## Menno by hand
- Merged branch `fix/agents-t141-ariakit` (#125) was deleted by COORDINATOR on 2026-11-26. Superseded branch `t-136-extra-models-2nd-chat` (absorbed into #129/#146) is still on origin if you want to delete it or confirm COORDINATOR may delete it.
- 6 open questions in `QUESTIONS.md` (Q-003, Q-028, Q-037, Q-047, Q-072, Q-079) + T-041 phone tap check when convenient.

## Runs on its own when idle
GitHub Actions only: weekly data refresh (Mondays 03:17 UTC) opens or updates a data release PR; Dependabot patch / minor PRs merge themselves when green. Data PRs wait for a batch conversation to review and merge them.
