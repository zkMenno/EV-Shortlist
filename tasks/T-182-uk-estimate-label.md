# T-182 UK: label converted prices as estimates (Decision 093)
Role: builder   Lane: WS2 (apps/web price display, Nerd mode, i18n) (release 5 already carries `list_basis: from_<cc>_vat_fx_adjusted` + `list_fx`, typed in the schema by #260: no WS1 change needed)   Wave: launch (before public launch)
Status: review (batch T-180 + T-182, Claude https://claude.ai/code/session_01JuyZETTiFt4BpPyWwHkRg3, 2026-11-29)

## Goal
A UK buyer can tell a converted € list price from a real UK one.

## Acceptance criteria
- [ ] A UK band built from a converted € list price shows "estimate from EU list price" (short label + tooltip); Nerd mode shows the ECB rate, its date and the source € list price citation.
- [ ] Bands on a cited GBP list price show no estimate label.
- [ ] UI reads `list_fx` / `list_basis` (typed since #260); unit test on a fixture with both kinds.
- [ ] 360/1280 px, axe clean, fresh review, `Verified:` on every commit.

## Inputs
Decisions 091, 093; T-172 notes (566 UK bands, 556 converted); gate #253 params.

## Out of scope
Pricing method or FX source changes (Decision 093); other countries' labels.

## Handoff notes
- 2026-11-29 (Claude batch): `variant-prices.ts` parses `list_basis` and `list_fx` (rate, year, source; dropped unless `per` is EUR and the rate > 0). `compactBands` sets flag `BAND_FX = 8` and `how.fx = {r, y, s, u, d, cc}` (cc from `from_<cc>_vat_fx_adjusted`, `fxBaseCountry()` in explore-data.ts, which must keep no runtime imports for budget.mjs).
- Shown in four places: hero shortlist card ("Estimate from EU list price" + ⓘ tooltip, `hero-price-converted`, replaces the generic estimate note), hero Nerd line (ECB rate per €, its year, source name + retrieval date, the € list price country; the € list price's own citation is the existing "List price source"), Explore generation cards and landing Popular used cards (`price.converted`), variant page used-by-year rows (rate per row + one ECB source line).
- A band without `list_fx` (cited GBP list price, release 5: Ioniq 6 77 RWD, Enyaq 60 2024, Enyaq 85) shows no label (unit + e2e on the Enyaq 85 page).
- Not done: the hero's one-line rows ("Also worth a look") carry no estimate notes of any kind today, so none for FX either. Release 5's `list_source_ids` for these bands is the bare `manual` id (T-181 follow-up), so the citation reads "Manual entries".
- Strings: English + drafts in the other five dictionaries (the i18n tests require every public key in all six).
- Schema typing is #260 (reviewed PASS, READY); this PR reads the raw JSON and doesn't depend on it.

## Review
