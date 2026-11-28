# T-172 UK: used prices for launch (Decision 091)
Role: builder   Lane: WS1 (pipeline/ev_pipeline/derive used prices) + WS3 (data/manual list prices, samples)   Wave: launch (A-37 M3, must-fix)
Status: todo (unblocked: Q-095 answered 2026-11-28, Decision 091: UK at launch)

## Goal
A UK visitor gets a ranked top 10 in £ (Decision 091: UK launches with the € countries).

## Acceptance criteria
- [x] Q-095 answered: UK at launch, prices first (Decision 091). No hide-UK work.
- [ ] GBP used price bands (estimate method like the € countries, from cited UK list prices) for at least 80 % of the 30 most popular generations; `used_prices.json` UK rows carry source, date, licence.
- [ ] UK hero: road-tripper, daily driver, runabout at £15k and £35k each show ≥ 5 ranked cards (hero walk, A-37 tool).
- [ ] Release QA gate from A-37 rule 2 counts the UK.
- [ ] Fresh review; `Verified:` on every commit.

## Inputs
Decision 091; audits/A-37-launch-review-3.md M3 (UK: 1 of 419 variants priced; `hero-uk-*.png`); Decision 066; T-152 handoff ("UK has no GBP prices").

## Out of scope
UK marketplace sampling beyond public result pages (Decision 004/060).

## Handoff notes

## Review
