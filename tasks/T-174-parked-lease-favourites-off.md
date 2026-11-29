# T-174 Parked features off: lease toggle and favourites hearts
Role: builder   Lane: WS2 (apps/web)   Wave: launch (A-37 S1, should-fix; A-36 S2)
Status: review (Antigravity: batch T-174 T-176 T-177, 2026-11-29; branch t-174-parked-lease-favourites-off)

## Goal
Nothing parked shows at launch: no "Lease per month" mode and no favourites button.

## Acceptance criteria
- [x] With flags at their defaults, `/cars`, car pages and Compare show Buy outright + Loan per month only; `?pay=lease` falls back to buy (no "Lease offers … coming later" block).
- [x] The heart "Save … to favourites" on catalogue cards is behind the accounts/favourites flag, off (brand doc: one shortlist, no hearts; launch scope: favourites after launch).
- [x] `parked.spec.ts` covers both (fails on today's build).
- [ ] 360/1280 px light + dark, axe clean, fresh review, `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S1 (`catalogue-1280-dark.png`, `catalogue-lease-mode.png`); A-36 S2; Decision 051; docs/design/brand-design-decisions.md.

## Out of scope
Removing the lease code (it stays, flagged off).

## Handoff notes
- 2026-11-29 Antigravity: batch T-174 T-176 T-177 (2026-11-29).
- Added `lease: "LEASE"` and `favourites: "FAVOURITES"` to `PARKED_FLAGS` in `apps/web/src/config/features.ts` (both off by default; enabled via individual env var or `PARKED=1`).
- Added `visiblePayModes()` and `normalizePayMode()` in `apps/web/src/lib/finance.ts`; wired `leaseEnabled` through `PayModeToggle`, `usePayMode`, `PricePanel`, `Explore`, `/cars`, generation, variant and compare pages so `?pay=lease` and any stored lease preference fall back to `buy` and `LeaseNotice` never renders when off. Lease code remains intact behind the flag.
- Wired `favouritesEnabled` through `Explore` (`RowActions`, cards and table rows), `/cars`, `VariantActions` and variant pages so no favourites heart renders when off.
- Added unit tests (`features.test.ts`, `finance.test.ts`), expanded `e2e/parked.spec.ts` for both lease fallback and hidden hearts across `/cars` (cards + table), generation, variant and Compare, and gated the `Lease mode` placeholder test in `e2e/price-modes.spec.ts` behind `E2E_PARKED === "1"`.
- Verified locally on release 5: `lint`, `typecheck`, `vitest` (65 files, 551 tests), `next build` + `budget` (Landing 175.3 KB, Explore 170.3 KB < 200 KB), `parked.spec.ts` (4/4), `price-modes.spec.ts` (3 passed, 1 parked-skipped), `catalogue.spec.ts` (12/12 incl. 360 px wider text), `polish.spec.ts` (6 passed, 1 parked-skipped), `a11y.spec.ts` targeted 12/12 light + dark 360/1280 axe clean, `verify.mjs --changed --base origin/main` (9/9 features pass, screenshots visually checked).

## Review
