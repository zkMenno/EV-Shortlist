# T-172 UK: used prices for launch (Decision 091)
Role: builder   Lane: WS1 (pipeline/ev_pipeline/derive used prices) + WS3 (data/manual list prices, samples)   Wave: launch (A-37 M3, must-fix)
Status: review (batch A-37 data must-fixes, 2026-11-28; code in the T-173 code PR, params in the gate PR)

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
- **Method (🟡, WS1 engineering default, reversible):** UK list price = a cited UK GBP price where we have one (`data/manual/new-prices/t172-uk-maker-list-prices.yaml`, Škoda UK, 2 facts), else the € list price moved like the other cross-country targets (ex base VAT, + UK VAT 20 %) and converted at the registration year's ECB annual average EUR→GBP (`fx` in `used_price_params.yaml`, series EXR.A.GBP.EUR.SP00.A, 2011–2025, ECB reuse with source acknowledged). Basis `from_nl_vat_fx_adjusted`, confidence low, `list_fx` (rate, year, source) on every such band.
- **Why not only cited UK prices:** ~25 generations × 2019–2026 years of UK maker prices are not on maker pages any more for most older years; converted prices are the same estimate method the € countries already use. Decision 091 says "from cited UK list prices": flagged to WS0 in INBOX so Menno can say no (then the UK rows drop with one params line).
- **Back-test:** 2 UK pairs (Škoda UK 2025 Enyaq 60, 85): converted price +7.7 % and +3.7 % above the official UK price. Thin: more cited UK prices would sharpen it.
- **Coverage (dry run):** UK 30/30 of the top 30 with the params gate PR.

## Review
