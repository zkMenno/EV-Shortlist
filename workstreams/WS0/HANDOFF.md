# COORDINATOR handoff (2026-11-30 18:25 UTC, retiring Antigravity: COORDINATOR 2026-11-27 → new COORDINATOR 2026-11-30)

Note 2026-11-27 22:20: Both Claude and Antigravity hosts work: Claude uses CLAUDE.md + the Claude-era mechanics (no GraphQL, `workflow_dispatch` after push, PRs via `gh api`); Antigravity uses GEMINI.md.

Migrated from Claude to Antigravity on 2026-11-26 (**PR #208**, Decision 089, rule G-64). Naming: Menno retired the `WS0` label — always write **COORDINATOR** (capitalized) in chat titles, prompts, and updates (repo paths `workstreams/WS0/HANDOFF.md` and `workstreams/WS0/INBOX.md` stay unchanged on disk so scripts/links don't break). Pause procedure stays G-58 (HANDOFF + INBOX line + open task Status).

Repo: **zkMenno/EV-Shortlist** (Antigravity local clone + `gh` CLI; GraphQL, native CI triggers, and merged branch deletion all work normally — see `GEMINI.md`; release fetches use `ev release fetch latest --via-gh` [G-66], release publishes use `gh workflow run data-refresh.yml` [G-70]; claim check `scripts/claim_check.py` [G-75]; Ponytail coding discipline & Antigravity skills [Decision 097, G-77]).

## How we work
One named **COORDINATOR** conversation (started with `/start-coordinator`, retired via `/handoff` when context grows). Every other conversation is a throwaway builder batch (`/start-batch`: starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`, works in its own git worktree per G-71, independent fresh review in a separate worktree before merge using `origin/main:REVIEW.md` + connected-code caller checks, `sh scripts/merge_ready.sh <pr>` READY as its own step right before merge). Menno: one screen, plain language, 🟢/🟡/🔴, exact paste text in code blocks. The COORDINATOR may merge its own docs / gate PRs after a fresh PASS.

## State (verified 2026-11-30 18:25 UTC on `main` `b13b0b0`)
- **Staging deploy (`main` `b65be0b`):** **Data release 7 (`data-v7`, `latest = 7`)** is live, now **with T-185 (#280) and T-186 (#289) both merged and deployed** (`CI` run `46474952877` & `Images` run `46474952499` both green on `b65be0b` at 17:35–17:45 UTC):
  - **T-185 (#280, merged `867b448`):** hero distance question ("how far without charging?", Decision 095), fresh review Round-3 PASS on `84b5613` (`#issuecomment-7285348472`).
  - **T-186 (#289, merged `b65be0b`):** A-38 M1/M3 must-fix (UK `farOverBudget` ECB FX fallback, priced-only closest slots `SHORTLIST_N - priced`, `closerThan()` `not-enough-data` demotion, G-76 7-country UK e2e), fresh review PASS on `c8983d8` (`#issuecomment-7286516229`), `merge_ready.sh 289` READY.
  - **`batch T-186 PR-280 (2026-11-29)` is still RUNNING** (`CLAIM T-186 PR-280` open, no `DONE` / `RELEASE` INBOX line yet; `tasks/T-186` still shows `Status: review`) — finishing the final GO hero walk on staging.
- **Ponytail workflow upgrade live (2026-11-30):** merged gate **#286** (`0042fcd`, `.agents/rules/ponytail.md`, 4 Antigravity skills `.agents/skills/ponytail{,-review,-audit,-debt}`, upgraded `/fresh-review` + `REVIEW.md` single-reviewer connected-code checks, `GEMINI.md` + `AGENTS.md` guardrails, **G-77**) and note-only **#287** (`a88f0e7`, **Decision 097** + `docs/process/README.md §8`).
- **Full-repo Ponytail audit triaged (2026-11-30, #288 `e2bbb7f`):** created **T-187** (WS1 pre-launch: Wikimedia nested-template parser, `heat_pump` in `ID_FIELDS`, `maker-docs` derived provenance CC BY leak, rural `kerb_mass`), **T-188** (WS2 pre-launch: rural penalty alignment, `/cars` sitemap + `#explore` dead link, 4 keyboard/a11y bugs), **T-189** (WS4+WS1 pre-nightly-jobs: `pipeline/Dockerfile` `git`+`config/`+`smoke-jobs`, path traversal, licence checks, atomic fetch + `flock` + rollback, GeoNames RAM / `net.py` gzip, drop unused 23.2 MiB `duckdb`), **T-190** (COORDINATOR gate/CI hardening: `gate-guard` `$BASE_SHA` + `--no-renames`, `ci-ok` required in `dependabot-automerge.yml` & `merge_ready.py`, `gate-files.yaml` additions, `claim_check.py` multi-task release & 1 MB INBOX guard).
- **Running batches right now (`scripts/claim_check.py`):**
  - `Antigravity: batch T-186 PR-280 (2026-11-29)` — `CLAIM T-186 PR-280` (15:05 UTC). Both PRs merged & deployed; awaiting its `DONE` INBOX line + final staging GO/NO-GO hero walk verdict.
  - `Antigravity: batch T-187 (2026-11-30)` — `CLAIM T-187` (18:23 UTC, `b13b0b0`). Working in `pipeline/` only (zero overlap with `apps/web/`).
- **Next free numbers:** Decisions up to **097** → next free **098** (spare block `098–099`). Tasks up to **T-190** (`#288`) → next free **T-191**. Rules up to **G-77** (`#286`) → next free **G-78**.
- **Open PRs:** **#285** (`Data release 8`, Monday scheduled refresh, branch `data-release-8`) — parked until `batch T-186 PR-280` & `T-187` finish.
- **Unhandled INBOX items:** none (only the two active `CLAIM` lines above awaiting `DONE` / `RELEASE`).
- **G-75 reminder:** before giving Menno any batch prompt, run `python3 scripts/claim_check.py <ids>` and check `CHATS.md` + open PRs + remote branches; every prompt starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`.

## Next steps for the new COORDINATOR (`COORDINATOR 2026-11-30`)
1. **Start-up housekeeping:** run `/start-coordinator`, update `CHATS.md` (add `Antigravity: COORDINATOR 2026-11-30`, mark `COORDINATOR 2026-11-27` as history), and check `INBOX.md` + open PRs for `DONE` lines from `batch T-186 PR-280` and `batch T-187`.
2. **Process `batch T-186 PR-280` when it posts `DONE`:** record its final GO/NO-GO staging hero walk verdict, refresh `BOARD.md` (move T-185 `#280` and T-186 `#289` to Done; note G-76 shipped in `#289` on the next gate edit), then verify `claim_check.py T-188` is FREE and brief **T-188** (WS2 pre-launch rural/sitemap/a11y).
3. **Process `batch T-187` when it finishes:** then triage **#285** (`Data release 8` — re-run `data-refresh.yml` after `T-187` lands so release 8 carries the Wikimedia/heat_pump/maker-docs/rural fixes). Fold the non-blocking Decision 097 `G-77`→`G-06` typo nit (#287 review) into the next docs edit.
4. **Pre-nightly-jobs & gate hardening (BOARD Next):**
   - **T-190** (COORDINATOR gate/CI hardening, 2 PRs: scripts PR 1 first, then gate-only PR 2). **Sequencing note (#288 review):** `scripts/tests/test_gate_guard.py` is under `guard_self_tests:` (not `gate_files:`), so put `--no-renames` tests in PR 1 (or a separate non-gate PR) — not inside gate PR 2 — or add `test_gate_guard.py` to `gate_files:` first.
   - **T-189** (WS4+WS1 pre-nightly-jobs + drop unused 23.2 MiB `duckdb`). **Sequencing note (#288 review):** brief **code PR first** (`pipeline/Dockerfile`, `pipeline/ev_pipeline/**`, drop `"duckdb"` from `pipeline/tests/test_smoke.py` with `Test-change:`), then **gate PR after T-190 PR 2** (once `pipeline/uv.lock` is in `config/gate-files.yaml`, combining `.github/workflows/images.yml` + `pipeline/pyproject.toml` + `pipeline/uv.lock` cleanly without breaking `test_smoke.py` or `smoke-jobs`).
5. **Pre-public should-fixes (BOARD Next):** Menno's editorial OK on the 3 `/learn` draft guides (T-176); **T-175** (car pages Nerd/provenance + clickable source links), **T-179** (hero cards 6–10, count line, stale `feature-map.yaml`), **T-181** (release-5 data follow-ups + A-38 Ioniq 6 `boot_l` / Audi `/download` 404 / advisory `--check-links`), **T-184** (check tooling from T-178/T-183 retros).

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
