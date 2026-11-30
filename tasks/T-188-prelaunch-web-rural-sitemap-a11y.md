# T-188 Pre-launch web rural penalty, sitemap/dead link & keyboard/a11y fixes (Ponytail audit)
Role: builder   Lane: WS2 (`apps/web/`)   Wave: launch (pre-launch must-fix; starts **after** running T-186 / PR #280 finishes)
Status: todo (wait for running `batch T-186 PR-280` to merge first)

## Goal
Fix the pre-launch web bugs found by the full-repo Ponytail audit on `main` (`b76bb46`): rural penalty points mismatch, `/cars` missing from `sitemap.ts`, dead `#explore` anchor link in `Hero.tsx`, and four keyboard/accessibility bugs across `Hero.tsx`, `use-popover.ts`, `Explore.tsx`, and `VariantActions.tsx`.

## Acceptance criteria
- [ ] **Rural penalty mismatch (`apps/web/src/lib/shortlist.ts:303`):** align rural penalty point lookup in `scoreFor()` / adjustments with `data/editorial/shortlist_rules.yaml` and `pipeline/ev_pipeline/derive/shortlist.py` (Decision 065; pipeline side in T-187) so rural penalty reasons show their real point adjustment instead of `0`. Unit test in `shortlist.test.ts`.
- [ ] **Sitemap & dead link:**
  - Add `/{country}/en/cars` for every launch country to `apps/web/src/app/sitemap.ts` (English only per Decision 082; no parked routes per Decision 051). Unit test covering `/cars` entries in `sitemap.ts`.
  - Fix dead `<a href="#explore">` link in `apps/web/src/components/Hero.tsx:1021` so it navigates to the real catalogue route (`/{country}/{lang}/cars`) or an existing on-page target (never a broken fragment).
- [ ] **Keyboard & WCAG 2.2 AA accessibility fixes:**
  - `apps/web/src/components/Hero.tsx:507` (country step `AnswerTiles` keyboard / focus / selection fix).
  - `apps/web/src/components/use-popover.ts:92` (popover keyboard / Escape / outside-click / focus-return fix).
  - `apps/web/src/components/Explore.tsx:1026` (filter sheet focus trap / visible-element detection so `position: fixed` or hidden items don't break Tab wrapping).
  - `apps/web/src/app/[country]/[lang]/ev/_components/VariantActions.tsx:37` (compare toggle keyboard / disabled / accessible state fix).
- [ ] **Safe dead-code cleanup (web slice of ~410 lines):** remove verified unused/dead code in touched `apps/web/` modules without deleting Decision 051 parked feature flags or Decision 082 preserved non-English i18n strings (Decision 097, G-77).
- [ ] **Verification:** unit tests + Playwright keyboard/a11y regressions (own `E2E_PORT`, G-73); 360/1280 px light + dark + `+0.06em` wide letters (G-44); axe WCAG 2.2 AA 0 violations; perf budget `< 200 KB` JS / `< 300 KB` client catalogue (G-69); fresh independent review in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 051, 065, 082, 097; rules G-44, G-69, G-71, G-73, G-77.

## Out of scope
- T-186 UK luxury fill-ins & T-185 #280 (priority #1, running in `batch T-186 PR-280`).
- Pipeline fixes (T-187, `pipeline/`).
- T-175 / T-179 A-37 should-fixes (tracked separately on `BOARD.md`).

## Handoff notes

## Review
