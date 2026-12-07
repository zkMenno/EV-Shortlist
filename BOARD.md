# Board

One screen: what's happening. Coordinator only. Task details live in `tasks/`.

_Last updated: 2026-12-07 21:50 UTC (COORDINATOR 2026-11-30: redesign wave T-191–T-194, Data release 9 #319, and post-redesign Ponytail audit #321 all merged; staging live on release 9; ready for fast post-redesign QA GO check A-40 + Menno /learn sign-off)_

## Launch scope (Decision 051, docs/spec/launch-scope.md)

Builders take only tasks in **Launch**. Everything else needs Menno's yes. Built work for parked features stays behind feature flags (off).

**Launch, staging feedback (Menno, 17 Nov; docs/spec/feedback-2026-11-17-staging.md):** T-130 catalogue page + popularity sort (WS2 + UX) · T-131 Popular used EVs (WS3 + WS2) · T-132 hero questions redesign (UX → WS2) · T-133 photo sourcing + licence log (WS3) · T-134 image fields (WS1) · T-135 photo cards (WS2) · T-136 catalogue coverage report, report before build (WS1 + WS3) · T-137 English only (WS2). Decisions 081, 082. **Parked until after launch:** translations (T-117/T-119 follow-ups).

**Launch fixes from QA A-35 (blockers, do first):** T-110 Model Y + seed figures (WS3) · T-111 plausibility + licence gates (WS1) · T-112 new list prices (WS3) · T-113 depreciation estimate (WS1) · T-114 hero reads release scores (WS2) · T-115 budget rule (WS2) · T-116 release 2 (WS1, after T-110–T-113) · T-117 DE/FR/ES/IT strings (WS2 + WS3) · T-118 Spain + Italy data (WS3 + WS1) · T-119 /es/es + /it/it (WS2). Decisions 064–066.

**Launch, hero:** T-080 hero shortlist (WS2) · T-067 profile picker + suggested sort (WS2) · T-066 schema shortlist rules (WS0) · T-069 shortlist scores in the release (WS1) · T-068 seed gaps for picks (WS3) · T-081 used price by build year (WS1 + WS3) · T-056 free price indices (WS1) · T-043 loan estimate only (WS2/WS3)
**Launch, catalogue:** T-010 compare · T-045 differences only · T-050 country + language URLs · T-012 i18n · T-051 / T-052 seed coverage · T-041 listing templates · T-062 / T-063 data fixes · T-065 schema follow-ups
**Launch, data:** T-064 releases out of git · T-034 climate · T-032 / T-033 consumption model (winter range) · T-035 back-test · T-031 heat pump seed · open data download (built, Decision 016)
**Launch, content:** T-039 winter range · T-027 charging in 2026 · T-082 batteries + battery health · glossary tooltips
**Launch, infra:** T-040 AppInfra staging · T-013 deploy · T-064 storage part

**Process: verification layer (Decision 062):** Launch: T-120 REVIEW.md (WS0) · T-121 gate-guard (WS0, enforced per Decision 090) · T-122 rule register (WS0) · T-123 release-diff test (WS1) · T-126 verify skill web (WS2) · T-127 verify skill pipeline (WS1) · T-128 Verified stamp + flaky policy + self-merge rule (WS0). Not launch-blocking: T-124 property tests pipeline (WS1) · T-125 property tests web (WS2) · T-129 reviewer eval set (parked, after launch).

**After launch (parked):** T-011 rankings pages · T-019 / T-020 / T-021 / T-022 bidirectional · T-024 / T-025 / T-026 / T-028 charging pages + link-outs (built parts stay flagged off) · T-029 ABRP deep links · T-036 quick range check (absorbed into T-080) · T-037 / T-038 Trip fit routes · T-042 bidi verification · T-044 / T-046–T-049 variant clues + finder · T-053 / T-058 registration history display · T-061 known issues · lease figures (rest of T-043)

## Launch, catalogue + data (COORDINATOR, 2026-12-07)
**Redesign & Data release 9 wave complete:** **T-191** (#312 Nordic Editorial redesign + 400V/800V + Decision 101 Mégane fix), **T-192** (#314 38 OEM pressroom photos, Decision 100), **T-193** (#313 Top-30 EVDB sanity check + 35 OEM fixes + 100% top-40 400V/800V), **Data release 9** (#319), **T-194** (#318 Used/New toggle + dynamic budgets), and **post-redesign Ponytail audit fixes** (#321, all 10 findings resolved, −1,113 lines, −1.1 MB SVGs) are all merged on `main`.

## Now
**Live:** `staging.evshortlist.com` `/health` reports **`release: 9`** (`Images` `47878989456` green with Release 9 + T-191–T-194; `47927231982` deploying `#321` audit fixes).

**Priority #1 — Fast post-redesign QA GO check (`A-40`):**
- Verify live `staging.evshortlist.com` (Release 9 + T-191–T-194 + `#321` audit fixes): 38 OEM pressroom photos rendering cleanly (0 broken, 0 `editorial-press` leaks in `open/`), France + 300 km + €25k → Renault Mégane E-Tech EV60 (Decision 101) + strict `&winter=1`, Used/New toggle & dynamic budgets (T-194), 400V/800V filter, SourcesDrawer focus trap & Sort, 360/1280 px light+dark `+0.06em` + axe 0 violations → final public-launch **GO**.

**Menno (only remaining human step before public DNS cutover):** review and OK the 3 launch `/learn` guides (`winter-range`, `charging-2026`, `batteries-health`) so we can strip their draft banners.

## Next (launch scope only)
- **T-184** check tooling from the T-178 / T-183 retros (process).
- **COORDINATOR:** T-128 `Verified:` stamp; next gate PR: #231 review nits (G-38 parenthetical, `infra/AGENTS.md` rule 2), mark G-76 shipped (#289), T-189 retro (`gate_guard` with exact PR body file), `#321` nit (`apps/web/AGENTS.md` Ariakit example after `@ariakit/react` removal); post-launch schema task for `FieldProvenance` per-fact retrieval date (T-175 AC 3 / A-39 N3).
- **WS1 + WS3 (non-blocking follow-ups):** T-181 `--check-links` 3 URLs + #301/#308 review nits; optional batch-delete in `gh-publish-release.sh`.
- **WS2 + WS4 (after launch):** T-170 image size; A-39 N2 open `<Num>` popover link target-size; `#321` nit (`Hero.tsx` `closest` field-name i18n).

## Blocked on Menno
- 6 open questions in [QUESTIONS.md](QUESTIONS.md) (Q-095 answered → Decision 091): Q-003 PRs on main · Q-028 listing URL patterns · Q-037 RDW wording · Q-047 KilowattApp curves · Q-072 CCD2 warning wording · Q-079 Actions opening data-release PRs
- T-041 listing templates: his tap check on a phone
- Real data in production waits for off-site backups (AppInfra #93). EV holds nothing to back up at launch; the trigger and the AppInfra handoff are in ROADMAP.md Phase 0, "Backups" (2026-11-17)

## Workstreams and file ownership

Chats talk through the coordinator's inbox, `workstreams/WS0/INBOX.md`, never through Menno (Decision 014, docs/process §2). Full table and rules: [docs/process/README.md](docs/process/README.md).

| Owner | Paths |
|---|---|
| COORDINATOR (`WS0`) | AGENTS.md, CLAUDE.md, GEMINI.md, .agents/, BOARD.md, QUESTIONS.md, DECISIONS.md, ROADMAP.md, CHANGELOG.md, docs/spec/, packages/schema/, tasks/, research/, audits/, workstreams/README.md + */START.md, .github/ (not image workflows) |
| WS1 pipeline | pipeline/ (not Dockerfile), data/sources.yaml, data/field_sources.yaml, data/SOURCES.md, data/releases/, data/review/ |
| WS2 web | apps/web/ (not Dockerfile) |
| WS3 curation | data/seed/, data/manual/, data/taxonomy/, content/, config/ |
| WS4 infra | infra/, pipeline/Dockerfile, apps/web/Dockerfile, .github/workflows/image*.yml |
| WS5 growth | docs/outreach/, docs/growth/, docs/brand/ |
| UX design | docs/design/ |
| QA reviewer | audits/, `## Review` sections in tasks/ |
| everyone | append-only lines in workstreams/WS0/INBOX.md (the one inbox); workstreams/WS0/HANDOFF.md is the coordinator's |

## Done
- 2026-12-07: **Post-redesign Ponytail audit fixes** (#321, all 10 findings fixed, −1,113 lines, −1.1 MB unused SVGs, dropped unused `@ariakit/react`); **T-194** (#318 `Used / New` toggle + dynamic budget ranges in live 3-step Finder)
- 2026-12-04: **Data release 9** (#319 `data-v9` live on staging: 38 OEM pressroom photos + T-193 35 OEM fixes + 100% top-40 400V/800V + 0 `open/` leaks; #316 `meteostat.net` host fix, gate #317 release-9 approvals, #320 `editorial-press` e2e)
- 2026-12-02: **T-192** (#314 38 official OEM pressroom photos + `editorial-press` CC BY `open/` separation, Decision 100); **T-193** (#313 Top-30 EVDB sanity check `R-42`, 35 OEM spec fixes incl. A-39 N1 Ioniq 6, 100% top-40 400V/800V backfill); **T-191** (#312 Nordic Automotive Editorial redesign, live 3-step Finder, 400V/800V filter, Decision 101 France/300km/€25k Renault Mégane fix; gate #315 `smoke-web` `hero-card`)
- 2026-12-01: **A-39** final launch GO audit (#310, 552/552 runs, 0 axe violations); **T-175** (#309 car pages Nerd switch, used-price provenance, clickable popover URLs); **Data release 8** (#285 live on staging, finishing **T-181** + #307 release-8 approvals + #308 HTTP 429/5xx downloader retry + `_diff_only`); **T-179** (#305 hero rows 6–10 reason + See listings, budget-aware count line, `country-spain-italy`; gate #306 `checkMap` stale-testid guard); **T-188** (#304 rural penalty alignment, `/cars` sitemap, dead `#explore` fix, 4 keyboard/a11y fixes); **T-181** code (#301) + gate (#302 **G-78**, G-55/G-66); Dependabot #298–#300; **Decisions 098–101**
- 2026-11-30: **T-189** (#296 `pipeline/Dockerfile` `git`+`config/`, path-traversal guards, Decision 009 licence checks, atomic fetch/`flock`/rollback, GeoNames streaming + multi-member gzip; gate #297 live arm64 `smoke-jobs`, drop unused 23.2 MiB `duckdb`); **T-190** (#291 `merge_ready` `ci-ok` + `claim_check` multi-task release & 1 MB INBOX guard; gate #294 `$BASE_SHA` `gate-guard`, `--no-renames`, `dependabot-automerge` `ci-ok`, `gate-files.yaml` `uv.lock`/scripts); **T-187** (gate #292 release-8 approvals, #293 nested Wikimedia parser, `heat_pump` `ID_FIELDS`, CC BY `maker-docs` provenance propagation, rural `kerb_mass`); **T-185** (#280 hero trip distance, Decision 095) and **T-186** (#289 A-38 M1/M3 UK luxury fill-ins, priced-only closest, `not-enough-data` sort, G-76 7-country e2e) merged & deployed on staging (`Images` `46474952499`); **Ponytail workflow upgrade** (gate #286: `.agents/rules/ponytail.md`, 4 Antigravity skills, upgraded `/fresh-review` + `REVIEW.md`, **G-77**; note-only #287: **Decision 097** + `docs/process/README.md §8`; audit triage #288: T-187–T-190); A-38 triage (#283 BOARD/Decisions 095–096, gate #284 **G-76**)
- 2026-11-29: **A-38** launch re-check on staging release 7 (#282: NO-GO, 1 must-fix **T-186**, M1/M2/M4 + UK labels pass, 336/336 hero + 44/44 non-hero clean); notes #281; Decisions 095–096
- 2026-11-29: **T-183** hero wizard 2+2+1 (#270), **Phase A data cleanliness** (#275, gates #277 #278), **data release 7** (#279), notes #271 #276
- 2026-11-29: **T-178** (#264/#265/#267, data release 6), **T-174** (#269), **T-176** (#272), **T-177** (#274), **T-180** (#266), **T-182** (#268), schema `list_fx` (#260), notes #259/#261/#273, G-75 claim check (#262/#263)
- 2026-11-28: A-37 must-fixes: **T-173**, **T-172**, **T-139**, **T-138**; data release 5 (#256) on staging; notes #258; Decisions 092–094
- 2026-11-28: **A-37** launch review 3 (#246: not ready, 4 must-fix, 9 should-fix → T-172–T-179); **T-171** (#247); BOARD/tasks #244; gate G-72/G-73 #245; Decision 091 (UK at launch)
- 2026-11-28: **T-168** staging image ships the whole release (gate #240, #241, gate #243 smoke: hero ranks + photo); **T-169** (#242); BOARD/tasks #238; gate G-71 #239
- 2026-11-28: WS2 overnight batch: **T-146** (gate #234 hero-results flows, #235 phone Refine sheet + row thumbnails), **T-135** (#236 photo cards + credits), **T-131** (#237 landing Popular used EVs; alt-text fix from #236 review); BOARD #233
- 2026-11-27: **T-157** (#232: release popularity Spearman 0.952, `images.tar` unpack + sha256, `dc_speed_is_claim` badge, G-69 85 % budget warning); Decision 090 + docs tidy (#230); `gate-guard` enforce + `GEMINI.md`/`.agents/**` protected (#231)
- 2026-11-27: **Data release 4 (`data-v4`) live on staging** — T-167 (#224 gate RDW drift approvals, #225 EEA `restore_from_release`, #227 client catalogue halved `337.4→170.6 KB` gzip, #226 Data release 4 with `images.tar`, `generations[].popularity`, `dc_speed_is_claim`, 419 variants); gate #228 (G-69 budget warn, G-70 `data-refresh.yml` publish); T-166 (#219/#221); T-164 (#218/#220); gate #222 (G-65/G-66 shipped, G-68) & #223
- 2026-11-26: T-163 (#213 gate, #215 main: TGK variant codes Model S/X `tie 12→0`, `maker-docs` unblocked with 128 cited facts publishing, `dc_speed_is_claim` wired); T-162 (#212 gate, #214 data: re-cited MX-30 + EV6 63, fixed Elroq 85 DC 185 → 135 kW, seeded 17 cited rows incl. Model X gen1 / Citigo e / Mii / EV9 / Marvel R / Sealion 7); T-165 (#210 gate, #211 main: G-61 237 seed-marked tests in `data_qa.sh`, G-62 `ev verify` missing-input flags, G-63 `merge_ready` stuck checks, CI `ev release approvals`); gate #216 (G-65–G-67); Antigravity migration (#208, Decision 089, G-64) & BOARD refreshes (#209, #217)
- 2026-11-24: CI minutes cut (#207): note-only skip, single web build, pipeline release cache
- 2026-11-19: T-149–T-156, T-158, T-159 (#198/#199/#203/#204), T-160, T-161; schema `dc_speed_is_claim` (#205); rules G-48–G-63 (through #206); Decisions 086–088
- 2026-11-18: Data release 3 (`data-v3`), T-130, T-131 (WS3), T-132–T-134, T-136, T-137, T-140, T-141, T-143–T-145, T-148, Ariakit (Decision 056), people carriers (Decision 084), WLTP next to real range (Decision 085), one coordinator + batch chats (#122)
- 2026-11-17: staging.evshortlist.com live (#88/#89/#94); data release 2 (`data-v2`); verification layer live: REVIEW.md, gate-guard (observe), rule register G-01–G-33 (#42, #45); T-125 web property tests, T-126 web verify skill, hero a11y + phone fixes, T-096 compare labels (#47–#55); docs tidy + `_archive/` (Decision 063)
- 2026-11-17: batch merge of 10 waiting PRs (#39): T-069 shortlist scores, T-081/T-056 used price bands, T-091 parked flags, T-068 seed gaps, T-031 heat pump, T-041 templates, T-100 glossary, /learn pages (T-082, T-039, T-027), T-093, T-094, T-081 NL aggregates (#38)
- 2026-11-15: hero shortlist (T-080), suggested sort (T-067), differences only (T-045), open data page (T-090), schema for shortlist rules (T-066/T-065), climate (T-034), consumption model + back-test (T-032/T-033/T-035), charging stats (T-025), releases out of git part 1 (T-064)
- 2026-11-15: overnight prototype 1 (#1, waves 1–4 + T-053–T-061) and research pack (#2); spec mirrored to docs/spec; workstreams set up; GitHub repo, CI, templates, security settings
