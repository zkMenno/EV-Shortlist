# COORDINATOR handoff (2026-11-27 22:20 UTC, Claude: COORDINATOR 2026-11-27 evening, https://claude.ai/code/session_01JuyZEWwQDPkqpriznYQTsU)

Note 2026-11-27 22:20: Menno opened this COORDINATOR in Claude again (after building in Antigravity). Both hosts work: Claude uses CLAUDE.md + the Claude-era mechanics (no GraphQL, `workflow_dispatch` after push, PRs via `gh api`); Antigravity uses GEMINI.md.

Migrated from Claude to Antigravity on 2026-11-26 (**PR #208**, Decision 089, rule G-64). Naming: Menno retired the `WS0` label — always write **COORDINATOR** (capitalized) in chat titles, prompts, and updates (repo paths `workstreams/WS0/HANDOFF.md` and `workstreams/WS0/INBOX.md` stay unchanged on disk so scripts/links don't break). Pause procedure stays G-58 (HANDOFF + INBOX line + open task Status).

Repo: **zkMenno/EV-Shortlist** (Antigravity local clone + `gh` CLI; GraphQL, native CI triggers, and merged branch deletion all work normally — see `GEMINI.md`; release fetches use `ev release fetch latest --via-gh` [G-66], release publishes use `gh workflow run data-refresh.yml` [G-70]).

## How we work
One named **COORDINATOR** conversation (started with `/start-coordinator`, retired via `/handoff` when context grows). Every other conversation is a throwaway builder batch (`/start-batch`: one task or small batch, merges included when briefed, independent fresh review via a separate subagent before merge, `sh scripts/merge_ready.sh <pr>` READY as its own step right before merge). Menno: one screen, plain language, 🟢/🟡/🔴, exact paste text in code blocks. The COORDINATOR may merge its own docs / gate PRs after a fresh PASS.

## State
- **Data release 4 (`data-v4`, `latest = 4`) is LIVE** on `main` (`49e0a59`) and `https://staging.evshortlist.com/health` (`{"status":"ok","release":4}`): `419` variants, `70,176` facts, `0` provenance/licence/impossible-value problems, `images.tar` (`29.3 MB`, `357` WebP files / `119` photos), `156` generations with `generations[].popularity` (Spearman `0.952`), `4` rows with `dc_speed_is_claim: true`, `150` `maker-docs` + `174` `manual` facts, client catalogue `170.6 KB` gzip (#227).
- **`gate-guard` is now in `enforce` mode** and protects `GEMINI.md` + `.agents/**` (**Decision 090**, #230 + #231).
- Decisions up to **094**; next free **095** (spare block `091–099`). Tasks up to **T-182**; next free **T-183**. Rules up to **G-74** (#249); next free **G-75**. Decisions up to **094**.
- Done: T-149–T-156, T-158–T-167 (data release 4 live: #224/#225/#226/#227), CI minutes (#207), Antigravity migration (#208), BOARD refreshes (#209, #217, #223, #229), gate rules G-65–G-70 (#216, #222, #228), coordinator docs tidy + Decision 090 (#230), gate-guard enforce + gate docs tidy (#231). Schema has `PublishedVariant.dc_speed_is_claim` (#205).
- **2026-11-29 01:00 Paris (00:00 UTC), COORDINATOR successor (https://claude.ai/code/session_01JuyZEXMBD4B5ffFkB4mCpD):** #259 merged by Menno (fresh review PASS WITH NITS). Nits fixed in **#261** (T-180 English only per Decision 082; T-181/T-182 Goal + Out of scope; Decision 055 marked partly superseded by 092; CHATS row). **#260** types `UsedPriceYearBand.list_fx` (release 5 already writes it; band had `additionalProperties: false`). Both fresh-reviewed PASS, CI green; this chat's merge call was blocked, so the **web batch merges #261 then #260 first**. Correction 23:45 UTC: both batches were **already running** (T-178 branch `t-178-boot-range-dc`; T-180 + T-182 in Antigravity, CHATS row) — the 00:00 briefs were duplicates, Menno ignores them. **Before giving Menno any batch prompt: check CHATS.md on origin/main + remote branches + open PRs for that task id; never re-brief a running chat.** QA re-check of A-37 M1–M4 briefed to start only after both INBOX lines + staging `/health` = 6. Decisions up to **094**, next free **095**; tasks next free **T-183**.
- **2026-11-29 00:15 Paris (23:15 UTC):** release 5 live on staging (`/health` 5). A-37 must-fixes T-138/T-139/T-172/T-173 done (#250–#258). Menno's popups → **Decision 093** (UK converted € list prices, labelled estimate) and **094** (fewer than 5 pass → closest cars). **Decision 092** logs T-138's rule. Open: **#259** (decisions/tasks/BOARD, note-only: next batch reviews + merges it first). **Next batch: T-178 (cited boot_l + Spring row, data release 6) ∥ T-180 (closest cars) + T-182 (UK estimate label), then QA re-check of A-37 M1–M4.** T-181 (data follow-ups + retro checks) in Next. This coordinator chat is long: the next coordinator starts from this file.
- **2026-11-28 17:55 UTC:** A-37 (#246) **not ready: 4 must-fix** → BOARD Now: T-173, T-172, T-139, T-138, then QA re-check → launch go/no-go. Q-095 → **Decision 091: UK launches with the € countries after T-172.** T-171 done (#247). Should-fix T-174–T-179 in Next. Open: #248 (board/tasks), #249 (gate G-74). Next batch: data must-fixes (brief in chat 17:55).
- **2026-11-28 12:35 UTC:** staging batch merged #238–#243: **T-168 done** (staging hero ranks cars + photos; COORDINATOR re-check 12:29 UTC), **T-169 done**. New T-170 (image size, after launch), T-171 (translations, before public launch). Open: #244 (tasks/BOARD/README), #245 (gate G-72/G-73). **Next: QA launch review** + T-171.
- **2026-11-28 09:30 UTC:** WS2 overnight merged #233–#237 (T-146, T-135, T-131 done). **Staging hero shows "ranking not available"** (verified 09:13 UTC): web image ships only `catalogue.json` → **T-168** (WS4, blocker for QA). Review nits → **T-169**. Open: #238 (tasks + BOARD), #239 (gate G-71): next batch fresh-reviews and merges them first.
- **T-157 done** (#232 → `f833b3d`, 2026-11-27 12:37 UTC). Open PRs: **none** (checked 22:15 UTC). Unhandled INBOX items: **none**. Staging health 22:16 UTC: `{"status":"ok","release":4}`. Running builder batch: **none**; next = overnight WS2 batch T-146 → T-135 → T-131 (WS2).

## Next batch conversations
1. ~~**Web (WS2): T-157**~~ done #232. (`tasks/T-157-web-popularity-from-release.md`) — `apps/web/scripts/popularity.mjs` reads `generations[].popularity` from release 4 (Spearman ≥ 0.95, D5 N-1 fallback); `apps/web/scripts/fetch-release.mjs` unpacks `images.tar` + verifies sha256 per file (releases 1–3 still work); `dc_speed_is_claim: true` claim badge carried in `explore-data.ts` + shown on all 4 DC speed fields; `apps/web/scripts/budget.mjs` 85 % (`255 KB`) early warning (G-69).
2. **Next after T-157 lands — Web (WS2): T-146** (`tasks/T-146-hero-results-follow-ups.md`) — phone Refine bottom sheet (≤ 640 px), row photo thumbnails from unpacked `images.tar` (Decision 081), `hero-results` feature-map flow (gate PR approved by COORDINATOR in advance). Followed by **T-135** (photo cards) and **T-131** (WS2 Popular used EVs landing section).
3. **After T-157 + T-146 (+ T-135/T-131):** Fresh **QA** launch review on release 4 + staging before public launch.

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
