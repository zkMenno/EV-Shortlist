# COORDINATOR handoff (2026-12-01 15:30 UTC, Antigravity: COORDINATOR 2026-11-30)

Note 2026-11-27 22:20: Both Claude and Antigravity hosts work: Claude uses CLAUDE.md + the Claude-era mechanics (no GraphQL, `workflow_dispatch` after push, PRs via `gh api`); Antigravity uses GEMINI.md.

Migrated from Claude to Antigravity on 2026-11-26 (**PR #208**, Decision 089, rule G-64). Naming: Menno retired the `WS0` label — always write **COORDINATOR** (capitalized) in chat titles, prompts, and updates (repo paths `workstreams/WS0/HANDOFF.md` and `workstreams/WS0/INBOX.md` stay unchanged on disk so scripts/links don't break). Pause procedure stays G-58 (HANDOFF + INBOX line + open task Status).

Repo: **zkMenno/EV-Shortlist** (Antigravity local clone + `gh` CLI; GraphQL, native CI triggers, and merged branch deletion all work normally — see `GEMINI.md`; release fetches use `ev release fetch latest --via-gh` [G-66], release publishes use `gh workflow run data-refresh.yml` [G-70]; claim check `scripts/claim_check.py` [G-75]; Ponytail coding discipline & Antigravity skills [Decision 097, G-77]; CI scratch-release test [G-78]).

## How we work
One named **COORDINATOR** conversation (started with `/start-coordinator`, retired via `/handoff` when context grows). Every other conversation is a throwaway builder batch (`/start-batch`: starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`, works in its own git worktree per G-71, independent fresh review in a separate worktree before merge using `origin/main:REVIEW.md` + connected-code caller checks, `sh scripts/merge_ready.sh <pr>` READY as its own step right before merge). Menno: one screen, plain language, 🟢/🟡/🔴, exact paste text in code blocks. The COORDINATOR may merge its own docs / gate PRs after a fresh PASS.

## State (verified 2026-12-01 15:30 UTC on `main` `90aa42b`)
- **Staging deploy (`main` `b65be0b`):** **Data release 7 (`data-v7`, `latest = 7`)** is live, with **T-185** (#280 `867b448`, hero distance question, Decision 095) and **T-186** (#289 `b65be0b`, A-38 M1/M3 UK luxury fill-ins + priced-only closest + `not-enough-data` sort + G-76 e2e; `Images` `46474952499` green).
  - **`batch T-186 PR-280 (2026-11-29)`** claimed at `2026-11-30 15:05 UTC` (>24 h ago) with no `DONE` INBOX line; `claim_check.py T-186` is now **FREE**.
- **Completed 2026-11-30 – 2026-12-01:**
  - **T-189 (WS4 + WS1 pre-nightly-jobs hardening):** code **#296** (`d8b172f`: `pipeline/Dockerfile` `git`+`config/`, path-traversal guards, Decision 009 licence checks, atomic fetch/`flock`/rollback, GeoNames streaming + multi-member gzip) + gate **#297** (`092f955`: live arm64 `smoke-jobs`, drop unused 23.2 MiB `duckdb`). Closed out in **#303**.
  - **T-181 (WS1 + WS3 data follow-ups, code + gate):** code **#301** (`f4094a3`: exact `list_source_ids`, Juniper Decision 098 guard, EEA connect timeout + `check_cache_fallback`, A-38 Ioniq 6 `boot_l` + Audi 404 + `--check-links`, T-187 `check_templates.py` balanced parser) + gate **#302** (`2c90504`: CI `ev release scratch-test` **G-78**, T-187 retros G-55/G-66). Staging data release (`gh workflow run data-refresh.yml` replacing open PR #285) held for `DONE T-186 PR-280` (or decision to refresh before the final hero walk).
  - **Dependabot auto-merge:** **#298**, **#299**, **#300** all auto-merged cleanly on 2026-12-01 under T-190's hardened `dependabot-automerge.yml`.
  - **COORDINATOR closeout (#303 `90aa42b`, fresh review PASS WITH NITS `#issuecomment-7315979153`, CI `46678898532` green):** logged **Decision 098** (refines Decision 069), marked **T-189** `done`, recorded **T-181** #301/#302 reviews & ticked retro AC, refreshed `BOARD.md`.
- **Running batches right now (`scripts/claim_check.py`):** none (`T-186`, `T-188`, `T-181`, `T-175`, `T-179`, `T-184` all **FREE**).
- **Next free numbers:** Decisions up to **098** (`#303`) → next free **099** (spare block `099–119`). Tasks up to **T-190** (`#288`) → next free **T-191**. Rules up to **G-78** (`#302`) → next free **G-79**.
- **Open PRs:** **#285** (`Data release 8`, Monday scheduled refresh, branch `data-release-8`) — replace via `gh workflow run data-refresh.yml` on `main` (carrying T-187 + T-181) once the hero-walk hold lifts.
- **Unhandled INBOX items:** none (T-189 & T-181 processed in `#303`; T-186 claim expired >24 h).
- **G-75 reminder:** before giving Menno any batch prompt, run `python3 scripts/claim_check.py <ids>` and check `CHATS.md` + open PRs + remote branches; every prompt starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`.

## Next batch conversations
1. **Priority #1 — WS2 pre-launch fixes: T-188 (`tasks/T-188-prelaunch-web-rural-sitemap-a11y.md`)** — `claim_check.py T-188` FREE. Land T-188 first (and trigger `gh workflow run data-refresh.yml` to replace #285 with release 8 carrying T-187 + T-181), then run **one** clean final GO hero walk on staging against the actual launch build (saves running two walks since `batch T-186 PR-280` stalled >24 h).
2. **Data release 8 (`gh workflow run data-refresh.yml` replacing #285):** trigger on `main` once Menno confirms `batch T-186 PR-280` is not still mid-walk (or as soon as `DONE T-186 PR-280` lands), then review/merge and mark **T-181** `done`.
3. **Final GO hero walk on staging:** after T-188 + release 8 deploy, run one fresh QA walk on staging (`all profiles/distances × 7 countries × budgets, 360/1280 px, light+dark, +0.06em, axe`) for public-launch **GO**.
4. **Pre-public should-fixes (BOARD Next):** Menno's editorial OK on the 3 `/learn` draft guides (T-176); **T-175** (car pages Nerd/provenance + clickable source links), **T-179** (hero cards 6–10, count line, stale `feature-map.yaml`), **T-184** (check tooling from T-178/T-183 retros).
5. **Next COORDINATOR gate PR:** mark G-76 shipped (#289), #231 review nits (G-38 parenthetical, `infra/AGENTS.md` rule 2), T-189 retro (`gate_guard` with exact PR body file), T-181 retro (CI `N-1` release CDN retry/cache); also fix 2 tiny non-blocking `#303` review nits (`DECISIONS.md` path `derive/used_price.py` and `T-181` #302 reviewed SHA `1beded2` before merge `d9f6cb0`) on next note-only PR.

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
