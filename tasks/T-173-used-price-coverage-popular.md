# T-173 Used prices for the most popular generations in every € country
Role: builder   Lane: WS1 (derive/used price) + WS3 (cited list prices in data/manual)   Wave: launch (A-37 M4, must-fix)
Status: todo

## Goal
The cars most buyers look for (Model 3, Model Y Juniper, EV3, EX30 …) have a used price band in every launch country, so the hero can rank them.

## Acceptance criteria
- [ ] Every one of the 30 most popular generations (release `generations[].popularity`) has a band in NL, BE, DE, FR, ES, IT; known gaps on release 4: `tesla-model-3-gen1` (DE, FR, ES, IT), `tesla-model-y-juniper` (BE, DE, FR, ES, IT), `kia-ev3-gen1` (all), `volvo-ex30-gen1` (all but BE), `zeekr-001-gen1` (all). Cause first (missing cited list price per country? curve gate?), written in Handoff notes.
- [ ] Release QA check (A-37 rule 2): per launch country ≥ 80 % of the top 30 priced, blocking for a release staging serves; unit test on a fixture.
- [ ] Hero walk: road-tripper (`role=main&trips=monthly&charge=home`) at DE €25k shows ≥ 5 ranked cards with a known range (together with T-138).
- [ ] Report the share of priced hero cards that are counted bands vs estimates per country (A-36 S6); no target, just the number in the PR.
- [ ] Data release 5; fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md M4; research/R-40; T-113 curve; Decision 060 (samples, public result pages only).

## Out of scope
Scraping marketplaces (Decision 004); UK (T-172).

## Handoff notes

## Review
