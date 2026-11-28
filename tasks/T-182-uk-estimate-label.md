# T-182 UK: label converted prices as estimates (Decision 093)
Role: builder   Lane: WS2 (apps/web price display, Nerd mode, i18n) + WS1 if the release needs a `converted_from` field   Wave: launch (before public launch)
Status: todo

## Acceptance criteria
- [ ] A UK band built from a converted € list price shows "estimate from EU list price" (short label + tooltip); Nerd mode shows the ECB rate, its date and the source € list price citation.
- [ ] Bands on a cited GBP list price show no estimate label.
- [ ] Release carries what the UI needs (e.g. `list_fx` / `converted_from`); unit test on a fixture with both kinds.
- [ ] 360/1280 px, axe clean, fresh review, `Verified:` on every commit.

## Inputs
Decisions 091, 093; T-172 notes (566 UK bands, 556 converted); gate #253 params.

## Handoff notes

## Review
