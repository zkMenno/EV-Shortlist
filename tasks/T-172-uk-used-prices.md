# T-172 UK: used prices (or UK waits until after launch)
Role: builder   Lane: WS1 (pipeline/ev_pipeline/derive used prices) + WS3 (data/manual list prices, samples)   Wave: launch (A-37 M3, must-fix)
Status: blocked (Q-095: Menno decides UK at launch or later)

## Goal
A UK visitor gets a ranked top 10 in £, or the UK is hidden until it can.

## Acceptance criteria
- [ ] Q-095 answered. If "UK later": WS2 hides UK from the country step, the header select and the sitemap (redirect `/uk/en` → `/nl/en` or a "coming soon" page; WS0 logs a decision superseding 066 for the UK) and this task closes.
- [ ] If "UK at launch": GBP used price bands (estimate method like the € countries, from cited UK list prices) for at least 80 % of the 30 most popular generations; `used_prices.json` UK rows carry source, date, licence.
- [ ] UK hero: road-tripper, daily driver, runabout at £15k and £35k each show ≥ 5 ranked cards (hero walk, A-37 tool).
- [ ] Release QA gate from A-37 rule 2 counts the UK.
- [ ] Fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md M3 (UK: 1 of 419 variants priced; `hero-uk-*.png`); Decision 066; T-152 handoff ("UK has no GBP prices").

## Out of scope
UK marketplace sampling beyond public result pages (Decision 004/060).

## Handoff notes

## Review
