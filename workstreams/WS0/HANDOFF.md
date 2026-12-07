# COORDINATOR handoff (2026-12-07 21:50 UTC, Antigravity: COORDINATOR 2026-11-30)

Note 2026-11-27 22:20: Both Claude and Antigravity hosts work: Claude uses CLAUDE.md + the Claude-era mechanics (no GraphQL, `workflow_dispatch` after push, PRs via `gh api`); Antigravity uses GEMINI.md.

Migrated from Claude to Antigravity on 2026-11-26 (**PR #208**, Decision 089, rule G-64). Naming: Menno retired the `WS0` label — always write **COORDINATOR** (capitalized) in chat titles, prompts, and updates (repo paths `workstreams/WS0/HANDOFF.md` and `workstreams/WS0/INBOX.md` stay unchanged on disk so scripts/links don't break). Pause procedure stays G-58 (HANDOFF + INBOX line + open task Status).

Repo: **zkMenno/EV-Shortlist** (Antigravity local clone + `gh` CLI; GraphQL, native CI triggers, and merged branch deletion all work normally — see `GEMINI.md`; release fetches use `ev release fetch latest --via-gh` [G-66], release publishes use `gh workflow run data-refresh.yml` [G-70]; claim check `scripts/claim_check.py` [G-75]; Ponytail coding discipline & Antigravity skills [Decision 097, G-77]; CI scratch-release test [G-78]).

## How we work
One named **COORDINATOR** conversation (started with `/start-coordinator`, retired via `/handoff` when context grows). Every other conversation is a throwaway builder batch (`/start-batch`: starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`, works in its own git worktree per G-71, independent fresh review in a separate worktree before merge using `origin/main:REVIEW.md` + connected-code caller checks, `sh scripts/merge_ready.sh <pr>` READY as its own step right before merge). Menno: one screen, plain language, 🟢/🟡/🔴, exact paste text in code blocks. The COORDINATOR may merge its own docs / gate PRs after a fresh PASS.

## State (verified 2026-12-07 21:50 UTC on `main` `bd0e60d`)
- **Staging deploy:** `https://staging.evshortlist.com/health` reports **`{"status":"ok","release":9}`** (`Images` `47878989456` green with Release 9 + T-191–T-194; `47899976130` on `bd0e60d` hit `startup_failure`, re-triggered as `47927231982` to deploy `#321` audit fixes).
- **Completed 2026-12-01 – 2026-12-07 (Redesign & Data release 9 wave):**
  - **T-191 (WS2 Nordic Editorial redesign):** PR **#312** (`167fc93`, fresh review PASS `#issuecomment-7350716164`), gate **#315** (`smoke-web` `hero-card`, fresh review PASS `#issuecomment-7364712043`).
  - **T-192 (WS3 + WS1 OEM pressroom photos, Decision 100):** PR **#314** (`567d6a4`, fresh review PASS `#issuecomment-7362176790`: 38 official OEM pressroom photos + blocking CC BY `open/` separation).
  - **T-193 (WS3 Top-30 EVDB sanity check & 400V/800V backfill):** PR **#313** (`c8005be`, fresh review PASS `#issuecomment-7361849110`: `research/R-42`, 35 OEM-cited fixes incl. A-39 N1 Ioniq 6, top-40 `voltage_class_id` 87.2% → 100.0%).
  - **Data release 9 (`data-v9`, `latest = 9`):** PR **#319** (`6878daf`, 0 blocking QA, 119 ok photos incl. 38 OEM press photos, 0 `open/` leaks, 30/30 × 7 used prices), plus **#316** (`meteostat.net` host), gate **#317** (60 release-9 approvals), **#320** (`editorial-press` e2e).
  - **T-194 (WS2 Used/New toggle + dynamic budgets):** PR **#318** (`aafda8b`, fresh review PASS `#issuecomment-7411263079`, `Images` `47878989456` green).
  - **Post-redesign Ponytail audit fixes:** PR **#321** (`0cbbb68`, fresh review PASS WITH NITS `#issuecomment-7493350013`: resolved all 10 findings from 2026-12-06 audit, −1,113 net lines, −1.1 MB unused SVGs, dropped unused `@ariakit/react`).
- **Running batches right now (`scripts/claim_check.py`):** none (`A-40` **FREE**).
- **Next free numbers:** Decisions up to **101** (`#311`) → next free **102** (`102–119` spare). Tasks up to **T-194** (`#318`) → next free **T-195**. Rules up to **G-78** (`#302`) → next free **G-79**. Research up to **R-42** (`#313`) → next free **R-43**. Audits up to **A-39** (`#310`) → next free **A-40**.
- **Open PRs:** none.
- **G-75 reminder:** before giving Menno any batch prompt, run `python3 scripts/claim_check.py <ids>` and check `CHATS.md` + open PRs + remote branches; every prompt starts with `python3 scripts/claim_check.py --claim "<chat link>" <ids>`.

## Next batch conversations
1. **Priority #1 — Fast post-redesign QA GO check (`A-40`) on live `staging.evshortlist.com`:** once `Images` `47927231982` (`#321`) finishes green, verify Release 9 + T-191–T-194 + `#321` live (38 OEM photos, France/300km/€25k Mégane + strict `&winter=1`, Used/New toggle + dynamic budgets, 400V/800V filter, SourcesDrawer focus trap & Sort, 360/1280 px light+dark `+0.06em` + axe 0 violations) → final public-launch **GO**.
2. **Menno by hand (only remaining human step before public DNS cutover):** editorial OK on the 3 launch `/learn` guides (`winter-range`, `charging-2026`, `batteries-health`) to remove draft banners.
3. **Next COORDINATOR gate PR (non-blocking):** mark G-76 shipped (#289), #231 review nits (G-38 parenthetical, `infra/AGENTS.md` rule 2), T-189 retro (`gate_guard` with exact PR body file), `#321` nit (`apps/web/AGENTS.md` Ariakit example).
4. **Post-launch non-blocking nits:** `#321` nit (`Hero.tsx` `closest` field-name i18n), A-39 N2 (`<Num>` popover link target-size), A-39 N3 (`FieldProvenance` per-fact retrieval date), T-181 `--check-links` 3 URLs + #301/#308 nits, T-184 process tooling, T-170 image size.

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
