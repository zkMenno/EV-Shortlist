# T-194 Used / New toggle with dynamic budget ranges in the live 3-step Finder
Role: builder   Lane: apps/web/ (WS2)   Wave: pre-public polish
Status: done (Antigravity: batch T-194 used-new-toggle, PR #318 `aafda8b`, 2026-12-07)

## Goal
Add a clean segmented **Used | New** toggle in Step 1 of the live 3-step Finder (`apps/web/`), defaulting to Used (`&cond=new` in URL when New, omitted when Used), with dynamic Used/New budget quick-picks and slider ranges, new list price filtering/display, and zero used-only disclaimers in New mode.

## Acceptance criteria
- [x] Clean segmented `Used | New` toggle in Step 1 (`evs-seg evs-seg--two`), defaulting to Used (`&cond=new` when New, omitted when Used).
- [x] Used active: budget quick-picks `10k, 15k, 20k, 25k, 30k+` (€ or £) and slider `10k–60k+` (top = no cap), filtering & displaying used prices as today.
- [x] New active: budget quick-picks `25k, 35k, 45k, 55k, 65k+` (€ or £) and slider `20k–100k+` (top = no cap), automatically bumping low budgets into the New range (e.g. €25k → €40k, £20k → £35k) while keeping in-range budgets and no-cap intact.
- [x] New mode filters by `price_new` for the selected country (`on_sale_new === true`), displays new list price cleanly on cards and in the Sources drawer, and hides used-only disclaimers.
- [x] Preserves Decision 051 parked flags, Decision 082 non-EN i18n strings (G-77), Decision 101 France + 300 km + €25k → Renault Mégane E-Tech EV60 (Used), and 400V/800V filter.
- [x] Unit tests + Playwright regression tests covering Used ↔ New toggle, dynamic budget ranges, G-44 360/1280 px light+dark +0.06em overflow & axe 0 violations, perf budget < 200 KB JS / < 300 KB catalogue (G-69).
- [ ] Fresh independent review + `gate_guard` + `sh scripts/merge_ready.sh <PR>` READY.

## Inputs
- `apps/web/src/components/Hero.tsx`, `apps/web/src/components/SourcesDrawer.tsx`
- `apps/web/src/lib/hero-state.ts`, `apps/web/src/lib/shortlist.ts`
- `apps/web/src/i18n/en.json`, `nl.json`, `de.json`, `fr.json`, `es.json`, `it.json`
- Decisions 051, 064, 065, 082, 097, 099, 101

## Out of scope
- Changing shortlist scoring (`shortlist_scores.json`, Decision 065) or schema (`packages/schema/`).
- Changing `/cars` Explore filters or gate files.

## Handoff notes
- `hero-state.ts`: defaulted `cond` to `"used"` (omitted from URL; `&cond=new` when New; legacy `&cond=any` still round-trips for `properties.test.ts`). Added `USED_BUDGET_RANGE`, `NEW_BUDGET_RANGE`, `budgetRangeFor`, and `adjustBudgetForCondition` (bumps budgets ≤ 25k to €40k / £35k on switch to New; keeps in-range budgets and no-cap; maps ≥ 60k back to no-cap on switch to Used).
- `Hero.tsx` & `SourcesDrawer.tsx`: reused `.evs-seg.evs-seg--two` in Step 1 alongside the country `<select>`; dynamic quick-picks and slider bounds/labels; clean "New list price" card meta & Sources drawer heading/note with used-only disclaimers hidden in New mode; `shortlist.ts` `diagnoseCar` flags discontinued cars as `notNew` in New mode with one-click filter adjust back to Used.
- `i18n/*.json`: added 8 `finder.*` keys across all 6 dictionaries (`en`, `nl`, `de`, `fr`, `es`, `it`), preserving all existing keys (Decision 082).
- Verified locally on release 8: `lint` 0 errors, `typecheck` 0 errors, Vitest 69/69 files (602/602 tests), `next build` 5,794 static pages, `budget.mjs` OK (Landing 165.8 KB / Explore 175.3 KB / Catalogue 207.9 KB gzip), Playwright 79/79 passed (`t194-used-new-toggle`, `t191-nordic-redesign`, `hero`, `a11y`, `uk-estimate` on `E2E_PORT=3194`, 0 axe violations, 0 horizontal overflow at 360/1280 px light+dark with `+0.06em`).
- 🟢 Skipped adding new CSS or changing `/cars` Explore filters (reused `.evs-seg.evs-seg--two` and existing `priceFit` new-price logic). Note: `ES` currently has 0 `on_sale_new` rows with `price_new` in release 8 (falls back cleanly to "No new price" / unpriced fill-ins).

## Review
- Fresh Antigravity reviewer, 2026-12-04, head `c6c18a8`: R1–R3, D6–D8, D10, D13: pass; R0: fail/pending (`CHATS.md` merge conflict with `origin/main` prevented CI from running on `c6c18a8` — merge `origin/main`, resolve `CHATS.md`, push, and get green CI on new head; per G-47 code review stands if code/test/i18n files stay byte-identical). Connected-code sweep (G-77): 0 must-fix findings (1 non-blocking nit on `Hero.tsx` top-edge widen-budget label). PR comment: https://github.com/zkMenno/EV-Shortlist/pull/318#issuecomment-7411263079.
- Merged PR #318 (`aafda8b`, `Images` `47878989456` green on staging with Release 9; follow-up audit fixes in PR #321 `0cbbb68`, `#issuecomment-7493350013`).
