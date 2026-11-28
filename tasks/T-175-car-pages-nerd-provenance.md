# T-175 Car pages: Nerd level, used-price source and date, licence per number
Role: builder   Lane: WS2 (apps/web/src/app/[country]/[lang]/ev, Num popover) (+ WS0 if `FieldProvenance` needs a retrieval date)   Wave: launch (A-37 S2, should-fix; A-36 S1)
Status: todo

## Goal
Every number on a car page traces to source, date and licence on demand, the way Explore and the hero already do.

## Acceptance criteria
- [ ] Car pages honour Simple / Detailed / Nerd (`?level=`), with the same switch as Explore (today `SpecValue.tsx` fixes `level="detailed"`).
- [ ] The used price panel names its basis source and date (curve + date, list price source; for counted bands the sample source + month), as the hero's Nerd mode already does.
- [ ] Popovers name the source's licence; a retrieval date per fact if the release has one (else WS0 adds it to the schema as a separate task).
- [ ] Feature-map flow for a car page in Nerd mode; 360/1280 light + dark; fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S2; A-36 S1; REVIEW D7; `used_prices.json` rows carry `source`, `date`, `licence`.

## Out of scope
Fixing wrong citations (T-139).

## Handoff notes

## Review
