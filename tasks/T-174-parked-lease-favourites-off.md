# T-174 Parked features off: lease toggle and favourites hearts
Role: builder   Lane: WS2 (apps/web)   Wave: launch (A-37 S1, should-fix; A-36 S2)
Status: done (Antigravity: batch T-174 T-176 T-177, 2026-11-29; PR #269)

## Goal
Nothing parked shows at launch: no "Lease per month" mode and no favourites button.

## Acceptance criteria
- [x] With flags at their defaults, `/cars`, car pages and Compare show Buy outright + Loan per month only; `?pay=lease` falls back to buy (no "Lease offers … coming later" block).
- [x] The heart "Save … to favourites" on catalogue cards is behind the accounts/favourites flag, off (brand doc: one shortlist, no hearts; launch scope: favourites after launch).
- [x] `parked.spec.ts` covers both (fails on today's build).
- [x] 360/1280 px light + dark, axe clean, fresh review, `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S1 (`catalogue-1280-dark.png`, `catalogue-lease-mode.png`); A-36 S2; Decision 051; docs/design/brand-design-decisions.md.

## Out of scope
Removing the lease code (it stays, flagged off).

## Handoff notes
- 2026-11-29 Antigravity: batch T-174 T-176 T-177 (2026-11-29).
- Added `lease: "LEASE"` and `favourites: "FAVOURITES"` to `PARKED_FLAGS` in `apps/web/src/config/features.ts` (both off by default; enabled via individual env var or `PARKED=1`).
- Added `visiblePayModes()` and `normalizePayMode()` in `apps/web/src/lib/finance.ts`; wired `leaseEnabled` through `PayModeToggle`, `usePayMode`, `PricePanel`, `Explore`, `/cars`, generation, variant and compare pages so `?pay=lease` and any stored lease preference fall back to `buy` and `LeaseNotice` never renders when off. Lease code remains intact behind the flag.
- Wired `favouritesEnabled` through `Explore` (`RowActions`, cards and table rows), `/cars`, `VariantActions` and variant pages so no favourites heart renders when off.
- Added unit tests (`features.test.ts`, `finance.test.ts`), expanded `e2e/parked.spec.ts` for both lease fallback and hidden hearts across `/cars` (cards + table), generation, variant and Compare, updated `e2e/review.spec.ts` Tab-stop count (2 default / 3 with `E2E_PARKED=1`), and gated the `Lease mode` placeholder test in `e2e/price-modes.spec.ts` behind `E2E_PARKED === "1"`.
- Verified locally on release 5 and in CI (`46212686190`, 183 passed / 30 skipped Playwright tests, build + budget OK, 0 axe violations).

## Review
- PR #269: Fresh subagent reviewer, 2026-11-29, head `e1fd65c` — `R0–R3, D8, D9, D10`: **PASS** (0 must-fix, 0 should-fix, 3 nits; https://github.com/zkMenno/EV-Shortlist/pull/269#issuecomment-7249135942).
