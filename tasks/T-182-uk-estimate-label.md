# T-182 UK: label converted prices as estimates (Decision 093)
Role: builder   Lane: WS2 (apps/web price display, Nerd mode, i18n) (release 5 already carries `list_basis: from_<cc>_vat_fx_adjusted` + `list_fx`, typed in the schema by #260: no WS1 change needed)   Wave: launch (before public launch)
Status: todo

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

## Review
