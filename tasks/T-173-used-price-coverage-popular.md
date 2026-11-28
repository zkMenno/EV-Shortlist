# T-173 Used prices for the most popular generations in every € country
Role: builder   Lane: WS1 (derive/used price) + WS3 (cited list prices in data/manual)   Wave: launch (A-37 M4, must-fix)
Status: done (batch A-37 data, 2026-11-28: #252, gate #253, gate #254, release 5 #256; hero ≥ 5 target open, see notes)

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

- **Merged:** #252 (code + data), gate #253 (params), gate #254 (coverage gate, blocking ≥ 80 % of top 30 in NL BE DE FR ES IT UK), data release 5 #256. Release 5 QA `price_coverage`: **30/30 in all seven countries**; counted bands among them: NL 15, BE 8, others 0 (estimates; A-36 S6 still open).
- **Release 5 on staging (2026-11-28 21:52 UTC, `/health` → 5) — hero walk** (`workstreams/QA/tools/hero-walk.mjs`, 7 countries × 4 profiles × €/£15k + 35k × 360/1280 px = 112 runs: 0 page errors, 0 px sideways scroll). Ranked cards at 1280 px (roadtripper / daily / runabout / kerbside):
  - €/£15k: NL 0/4/10/0 · BE 0/3/10/0 · DE 0/4/10/0 · FR 0/3/10/0 · ES 0/3/10/0 · IT 0/3/10/0 · **UK 0/6/10/0** (release 4: UK 0–1)
  - €/£35k: NL 4/10/10/4 · BE 4/10/10/4 · DE 4/10/10/4 · FR 4/10/10/4 · ES 4/10/10/4 · IT 3/10/10/3 · **UK 4/10/10/4**
  - **Target "≥ 5 ranked cards each" not met for road-tripper and kerbside (🟢 cause, not prices):** the walk's kerbside answers (`trips=often`) also carry the road-tripper must-haves (DC ≥ 200 km in 20 min, real range ≥ 350 km, boot ≥ 380 l; `data/editorial/shortlist_rules.yaml`), and since T-138 (#251) an unknown must-have counts as not met. At DE €15k all 23 priced variants are out: 22 fail on a known figure, 1 unknown. At DE €35k 8 variants (~4 models: Ioniq 5, EV6, Polestar 2 MY24, i4) pass, 12 more are unknown (boot_l unknown on 52 of the 116 priced variants). So: thresholds vs budget = product/editorial call (WS0/WS3), plus boot data (T-178). Daily driver and runabout reach ≥ 5 at 35k everywhere, and daily at 15k only in the UK (6).

## Review
- Fresh reviewer (subagent), 2026-11-28: #252 round 1 @306e4e1 R0–R3, D3, D4 pass, 2 should-fix; round 2 @51f9d20 pass (fixed). Gates #253 @76224ba and #254 @178d44a: R0–R3 pass. Release #256 @60cdd31: R0–R4, D1 pass (after #257). Evidence in each PR's review comment.
