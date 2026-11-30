# Board

One screen: what's happening. Coordinator only. Task details live in `tasks/`.

_Last updated: 2026-11-30 16:08 UTC (COORDINATOR: Ponytail workflow #286/#287 live; Ponytail audit on `b76bb46` triaged into T-187–T-190; T-186 / GO hero walk remains #1)_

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

## Launch, catalogue + data (COORDINATOR, 2026-11-27)
Done: T-149–T-156, T-158–T-167 (data release 4 `data-v4` live on `staging.evshortlist.com`). Done also: **T-157** (#232), **T-146** (#234/#235), **T-135** (#236), **T-131** (#237). **T-168** (#240/#241/#243) and **T-169** (#242) done: staging hero ranks cars and shows photos. **T-171** done (#247). **A-37 launch review 3 (#246):** M1–M4 re-checked in **A-38 (#282): NO-GO, 1 remaining must-fix (`T-186`)** → Now. Open after launch: **T-170** web image size + pack-release nits (WS2 + WS4, after launch).

## Now
**Live:** `staging.evshortlist.com` runs **data release 7** (#279 `efe2fed`) with T-183 hero wizard (#270 `20ca730`) and Phase A data cleanliness (#275). **A-38 launch re-check (#282):** **NO-GO** — A-37 M1, M2, M4 and UK pricing / Decision 093 labels pass; 336/336 hero + 44/44 non-hero runs clean (0 axe, 0 overflow); **1 must-fix left**.

**Priority #1 — Must-fix before public launch (G-74 — RUNNING in `batch T-186 PR-280`, claimed 2026-11-30 15:05 UTC):**
1. **Review & merge T-185 #280** (WS2, open PR `t-185-hero-trip-distance`, CI green on `3fcbdded`: hero distance question "how far without charging?", Decision 095) — fresh review in its own worktree, merge `main` in + merge first so T-186 builds cleanly on top.
2. **T-186** ([`tasks/T-186-uk-unpriced-luxury-fillins.md`](tasks/T-186-uk-unpriced-luxury-fillins.md), WS2, A-38 must-fix): stop UK £15k unpriced luxury fill-ins (Lucid Air, Lotus Eletre, Zeekr 7X) via ECB `how.fx.r` exclusion in `farOverBudget()`, fill Decision 094 closest slots from `SHORTLIST_N - priced`, sort `not-enough-data` after known-data misses in `closerThan()`, and expand UK / 7-country + priced-only e2e checks (G-76).
3. **Final GO hero walk:** once **T-185 #280** + **T-186** deploy to staging, repeat the full hero walk (all profiles/distances × 7 countries × budgets, 360/1280 px, light+dark, `+0.06em`, axe) for final public-launch **GO**.

**Pre-launch fixes from Ponytail codebase audit (`b76bb46`, 2026-11-30):**
- **T-187** ([`tasks/T-187-prelaunch-pipeline-provenance-fixes.md`](tasks/T-187-prelaunch-pipeline-provenance-fixes.md), WS1, **ready now — zero overlap with `apps/web/`**): Wikimedia nested-template parser (`images/store.py`), `heat_pump` in `derive/rows.py:ID_FIELDS`, `maker-docs` derived provenance CC BY leak (`derive/metrics.py` + `rows.py`), rural `kerb_mass` alignment (`derive/shortlist.py`).
- **T-188** ([`tasks/T-188-prelaunch-web-rural-sitemap-a11y.md`](tasks/T-188-prelaunch-web-rural-sitemap-a11y.md), WS2, **after T-186 merges**): rural penalty mismatch (`shortlist.ts:303`), `/cars` in `sitemap.ts` + dead `#explore` link (`Hero.tsx:1021`), 4 keyboard/a11y fixes (`Hero.tsx:507`, `use-popover.ts:92`, `Explore.tsx:1026`, `VariantActions.tsx:37`).

**Menno:** review the 3 launch `/learn` guides (T-176 INBOX line 2026-11-29 03:00 UTC); draft banners stay until he approves.

## Next (launch scope only)
- **Pre-nightly-jobs (WS4 + WS1):** **T-189** ([`tasks/T-189-prenightly-jobs-pipeline-docker-hardening.md`](tasks/T-189-prenightly-jobs-pipeline-docker-hardening.md)) — `pipeline/Dockerfile` `git` + `config/` + `smoke-jobs`, drop unused 23.2 MiB `duckdb`, `meteostat`/`kilowatt_openev` path-traversal guards, `rdw`/`openev`/`eafo` licence checks, atomic raw fetch + `flock` staging lock + crash rollback, GeoNames RAM streaming & `net.py` multi-member gzip.
- **WS0 gate & CI hardening:** **T-190** ([`tasks/T-190-gate-ci-hardening-claim-merge.md`](tasks/T-190-gate-ci-hardening-claim-merge.md)) — run `gate-guard` from `$BASE_SHA` + `--no-renames`, require `ci-ok` in `dependabot-automerge.yml` & `merge_ready.py`, add `pipeline/uv.lock` + `scripts/{merge_ready.*,claim_check.py}` to `config/gate-files.yaml`, fix `claim_check.py` multi-task release & 1 MB INBOX guard.
- **Data release 8 (#285):** Monday scheduled refresh PR — triage after `batch T-186 PR-280` (and `T-187` if ready).
- **T-181** data follow-ups from release 5 + real-release test check + A-38 WS3 nits (Ioniq 6 `boot_l` 401 l, Audi `/download` 404 URL, advisory link-check flag; before public launch).
- **Should-fix (A-37) left:** T-175 car pages Nerd + provenance (+ clickable source URLs, A-38 N7), T-179 hero cards 6–10 / count line / stale `feature-map.yaml` (see `audits/A-37-launch-review-3.md` & `audits/A-38-launch-recheck.md`); before public launch where the audit says so.
- **T-184** check tooling from the T-178 / T-183 retros (process).
- **COORDINATOR:** T-128 `Verified:` stamp; #231 review nits (G-38 parenthetical, `infra/AGENTS.md` rule 2); #287 nit (Decision 097 `G-77`→`G-06`); T-185 follow-up (check trip distance against release `winter_range_km`).
- **WS2 + WS4 (after launch):** T-170 image size.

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
- 2026-11-30: **Ponytail workflow upgrade** (gate #286: `.agents/rules/ponytail.md`, 4 Antigravity skills, upgraded `/fresh-review` + `REVIEW.md`, **G-77**; note-only #287: **Decision 097** + `docs/process/README.md §8`); A-38 triage (#283 BOARD/Decisions 095–096, gate #284 **G-76**)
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
