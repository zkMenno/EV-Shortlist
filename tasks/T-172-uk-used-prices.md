# T-172 UK: used prices for launch (Decision 091)
Role: builder   Lane: WS1 (pipeline/ev_pipeline/derive used prices) + WS3 (data/manual list prices, samples)   Wave: launch (A-37 M3, must-fix)
Status: done (batch A-37 data, 2026-11-28: #252, gate #253, release 5 #256; UK hero ≥ 5 only for daily/runabout, see notes)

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

- **Release 5:** UK top-30 priced 30/30; 566 UK bands in GBP (556 converted with `list_fx`, 10 on their own GBP list price). Coverage gate (#254) counts the UK.
- **Release 5 on staging (2026-11-28 21:52 UTC, `/health` → 5) — hero walk** (`workstreams/QA/tools/hero-walk.mjs`, 7 countries × 4 profiles × €/£15k + 35k × 360/1280 px = 112 runs: 0 page errors, 0 px sideways scroll). Ranked cards at 1280 px (roadtripper / daily / runabout / kerbside):
  - €/£15k: NL 0/4/10/0 · BE 0/3/10/0 · DE 0/4/10/0 · FR 0/3/10/0 · ES 0/3/10/0 · IT 0/3/10/0 · **UK 0/6/10/0** (release 4: UK 0–1)
  - €/£35k: NL 4/10/10/4 · BE 4/10/10/4 · DE 4/10/10/4 · FR 4/10/10/4 · ES 4/10/10/4 · IT 3/10/10/3 · **UK 4/10/10/4**
  - **Target "≥ 5 ranked cards each" not met for road-tripper and kerbside (🟢 cause, not prices):** the walk's kerbside answers (`trips=often`) also carry the road-tripper must-haves (DC ≥ 200 km in 20 min, real range ≥ 350 km, boot ≥ 380 l; `data/editorial/shortlist_rules.yaml`), and since T-138 (#251) an unknown must-have counts as not met. At DE €15k all 23 priced variants are out: 22 fail on a known figure, 1 unknown. At DE €35k 8 variants (~4 models: Ioniq 5, EV6, Polestar 2 MY24, i4) pass, 12 more are unknown (boot_l unknown on 52 of the 116 priced variants). So: thresholds vs budget = product/editorial call (WS0/WS3), plus boot data (T-178). Daily driver and runabout reach ≥ 5 at 35k everywhere, and daily at 15k only in the UK (6).

## Review
- Fresh reviewer (subagent), 2026-11-28: code in #252 (see T-173), params gate #253 @76224ba: R0–R3 pass, 15 ECB rates match the API to 5 decimals. Release #256: 566 GBP bands checked.
