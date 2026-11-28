# T-174 Parked features off: lease toggle and favourites hearts
Role: builder   Lane: WS2 (apps/web)   Wave: launch (A-37 S1, should-fix; A-36 S2)
Status: todo

## Goal
Nothing parked shows at launch: no "Lease per month" mode and no favourites button.

## Acceptance criteria
- [ ] With flags at their defaults, `/cars`, car pages and Compare show Buy outright + Loan per month only; `?pay=lease` falls back to buy (no "Lease offers … coming later" block).
- [ ] The heart "Save … to favourites" on catalogue cards is behind the accounts/favourites flag, off (brand doc: one shortlist, no hearts; launch scope: favourites after launch).
- [ ] `parked.spec.ts` covers both (fails on today's build).
- [ ] 360/1280 px light + dark, axe clean, fresh review, `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S1 (`catalogue-1280-dark.png`, `catalogue-lease-mode.png`); A-36 S2; Decision 051; docs/design/brand-design-decisions.md.

## Out of scope
Removing the lease code (it stays, flagged off).

## Handoff notes

## Review
