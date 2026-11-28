# T-173 Used prices for the most popular generations in every € country
Role: builder   Lane: WS1 (derive/used price) + WS3 (cited list prices in data/manual)   Wave: launch (A-37 M4, must-fix)
Status: review (batch A-37 data must-fixes, 2026-11-28; code PR → params gate PR → coverage gate PR, G-72)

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
- **Cause (🟢, traced on fresh staging 2026-11-28):** no list price reached any variant of the five gap generations, so neither the own-country estimate nor the NL → € cross-country step could run. RDW has the NL catalogue prices (e.g. Model 3 2019 `E1R` €49,930 over 7,886 cars), but it records **rated** motor power (Model 3 Long Range = "158 kW", Juniper "220/255/378 kW") or a power two variants share (EV3 150 kW, EX30 200/315 kW, Zeekr 400 kW); the matcher's power gate refuses those groups (`data/review/unmatched.csv`: "no variant with matching power", "tie between …"). EX30 had only BE prices, and the cross-country step started from NL only. Not the curve gate.
- **Fix:** (1) WS3 `data/manual/new-prices/t173-rdw-nl-list-prices.yaml`: 26 RDW group medians placed on a variant by hand (group WLTP, power, uitvoering code), source `manual` + RDW dataset URL, `claim: false`, confidence low/medium. (2) `derive/used_price.py`: `cross_country_from` may be a preference list (first base with a price wins) and a target in another currency converts at the year's annual rate (`fx`); both inert until the params gate PR. (3) `qa/price_coverage.py`: release QA `price_coverage` (top 30 by `popularity.rank`, per launch country), report-only until `qa/qa_price_coverage.yaml` (gate PR) makes it blocking ≥ 80 %. Also reports counted band vs estimate-only per country (A-36 S6).
- **Dry run on fresh staging:** code PR alone: NL/BE/DE/FR/ES/IT 30/30, UK 0/30. With the params gate PR: all seven 30/30. Counted bands among the priced top 30: NL 15, BE 8, others 0 (estimates).
- **Back-test (G-10):** `used_prices.json` `backtest.cross_country`: moved list price vs the country's own cited price, 18 pairs: median error +5.2 %, 83 % within 15 % (worst Polestar 4 DE +30 %: RDW medians include options). UK 2 pairs (Škoda UK) +5.7 %.
- **Review #252 round 1 (fixed):** the base list now skips the target country instead of stopping (`continue`, test `test_cross_country_skips_the_target_itself_and_tries_the_next_base`); both EX30 2ZEK groups (315 kW) sit on `volvo-ex30-gen1-twin-motor-performance` (the seed's two twin-motor rows have identical specs); docstring says which year's rate is used. Nits kept: Juniper Performance fact is year 2026 (catalogue `year_end` 2025, reaches 2025 via nearest year, low); Škoda UK prices are on-the-road (+1–2 %, disclosed).
- **Follow-ups (not in scope):** matcher: RDW rated power for Teslas (a `rated_power_kw` alias per variant would place these groups automatically); Juniper LR RWD NL counted band (€53.8k) above its €50.5k list price: check the marktplaats sample file's trim mix.

## Review
