# T-188 Pre-launch web rural penalty, sitemap/dead link & keyboard/a11y fixes (Ponytail audit)
Role: builder   Lane: WS2 (`apps/web/`)   Wave: launch (pre-launch must-fix; starts **after** running T-186 / PR #280 finishes)
Status: done (Antigravity: batch T-188, PR #304 `fc125b9`, 2026-12-01)

## Goal
Fix the pre-launch web bugs found by the full-repo Ponytail audit on `main` (`b76bb46`): rural penalty points mismatch, `/cars` missing from `sitemap.ts`, dead `#explore` anchor link in `Hero.tsx`, and four keyboard/accessibility bugs across `Hero.tsx`, `use-popover.ts`, `Explore.tsx`, and `VariantActions.tsx`.

## Acceptance criteria
- [x] **Rural penalty mismatch (`apps/web/src/lib/shortlist.ts:303`):** align rural penalty point lookup in `scoreFor()` / adjustments with `data/editorial/shortlist_rules.yaml` and `pipeline/ev_pipeline/derive/shortlist.py` (Decision 065; pipeline side in T-187) so rural penalty reasons show their real point adjustment instead of `0`. Unit test in `shortlist.test.ts`.
- [x] **Sitemap & dead link:**
  - Add `/{country}/en/cars` for every launch country to `apps/web/src/app/sitemap.ts` (English only per Decision 082; no parked routes per Decision 051). Unit test covering `/cars` entries in `sitemap.ts`.
  - Fix dead `<a href="#explore">` link in `apps/web/src/components/Hero.tsx:1021` so it navigates to the real catalogue route (`/{country}/{lang}/cars`) or an existing on-page target (never a broken fragment).
- [x] **Keyboard & WCAG 2.2 AA accessibility fixes:**
  - `apps/web/src/components/Hero.tsx:507` (country step `AnswerTiles` keyboard / focus / selection fix).
  - `apps/web/src/components/use-popover.ts:92` (popover keyboard / Escape / outside-click / focus-return fix).
  - `apps/web/src/components/Explore.tsx:1026` (filter sheet focus trap / visible-element detection so `position: fixed` or hidden items don't break Tab wrapping).
  - `apps/web/src/app/[country]/[lang]/ev/_components/VariantActions.tsx:37` (compare toggle keyboard / disabled / accessible state fix).
- [x] **Safe dead-code cleanup (web slice of ~410 lines):** remove verified unused/dead code in touched `apps/web/` modules without deleting Decision 051 parked feature flags or Decision 082 preserved non-English i18n strings (Decision 097, G-77).
- [x] **Verification:** unit tests + Playwright keyboard/a11y regressions (own `E2E_PORT`, G-73); 360/1280 px light + dark + `+0.06em` wide letters (G-44); axe WCAG 2.2 AA 0 violations; perf budget `< 200 KB` JS / `< 300 KB` client catalogue (G-69); fresh independent review in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 051, 065, 082, 097; rules G-44, G-69, G-71, G-73, G-77.

## Out of scope
- T-186 UK luxury fill-ins & T-185 #280 (priority #1, running in `batch T-186 PR-280`).
- Pipeline fixes (T-187, `pipeline/`).
- T-175 / T-179 A-37 should-fixes (tracked separately on `BOARD.md`).

## Handoff notes
- **Rural penalty (`apps/web/src/lib/shortlist.ts`):** `scoreFor()` now mirrors `pipeline/ev_pipeline/derive/shortlist.py` (filters `rp.base.penalties` by `p.applies_with === null || p.applies_with === areaId` and lets base-profile overrides like `road-tripper`'s `-16` win over `rp.modifier.penalties`'s `-8`). Tested in `shortlist.test.ts` (`road-tripper.rural` `-16`, `daily-driver.rural` / `runabout.rural` `-8`, non-rural `road-tripper` skips rural-only penalty).
- **Sitemap (`apps/web/src/lib/sitemap.ts`):** added `"/cars"` to `pagePaths()`, producing `/{country}/en/cars` for all 7 launch countries (English only per Decision 082; no parked routes per Decision 051). Verified in `sitemap.test.ts` and built `.next/server/app/sitemap.xml.body`.
- **Dead `#explore` link (`apps/web/src/components/Hero.tsx`):** `Refine` now receives `allCarsHref` (`${props.base}/cars${allCarsQuery ? `?${allCarsQuery}` : ""}`) with `data-testid="hero-refine-more"`. Zero `#explore` anchors remain in `apps/web/src/`.
- **4 keyboard/a11y fixes:**
  - `Hero.tsx`: added `countryPick` state bound to country `AnswerTiles` (`value`/`onPick`) so Arrow keys move selection and Enter navigates to the selected country.
  - `use-popover.ts`: capture-phase `document` Escape listener when open (dismisses hover-open or focus-inside tips per WCAG 1.4.13, returns focus to trigger without re-opening via `suppressFocusOpen`, calls `e.preventDefault()` so parent sheets stay open); `popoverProps.onBlur` closes when focus tabs out.
  - `focus-trap.ts` + `Explore.tsx` + `HeroSheet.tsx`: replaced duplicated `offsetParent !== null` checks with shared `focusableIn`/`trapTab` using `getClientRects().length > 0`, computed `visibility`/`display`, and `!el.closest("[hidden], [inert]")`; `Explore.tsx` also checks `!e.defaultPrevented` on Escape.
  - `VariantActions.tsx`: replaced `disabled={full}` with `aria-disabled={full || undefined}` + `aria-describedby` + guarded `onClick` + sr-only full message (matching `Explore.tsx` and `apps/web/AGENTS.md` rule 12).
- **Dead-code cleanup:** removed unused `VariantActionsText.compareAdd` prop & caller in variant `page.tsx`, deduplicated `FOCUSABLE`/Tab-trap between `Explore.tsx` and `HeroSheet.tsx`, removed redundant `buttonProps.onKeyDown` in `use-popover.ts`. Kept all Decision 051 parked flags and Decision 082 non-English i18n strings intact.
- 🟢 Skipped: untouched web modules outside T-188's files; `popularity.generated.json` build regeneration left uncommitted.
- 🟡 Risk: none identified; all 67 unit test files (587 tests), 125 Playwright e2e checks (`a11y`, `catalogue`, `hero-sheet`, `hero`, `sources-popover`, `t188-keyboard-a11y`), and perf budget (`180.4 KB` / `174.3 KB` gzip JS `< 200 KB`; `202.1 KB` catalogue `< 300 KB`) pass.

## Review
- PR #304 (fresh independent reviewer, 2026-12-01, `adf383d`, `#issuecomment-7318079650`): `PASS` (merged `fc125b9`, `Images` `46694712444` green, `merge_ready` READY).
