# T-139 Manual facts show their own citation, not "Volkswagen Ireland, ID. heat pump page"
Role: builder   Lane: WS1: pipeline/ev_pipeline/manual/, pipeline/ev_pipeline/release/ (+ WS2 for the popover)   Wave: launch fixes (A-36)
Status: done (batch A-37 data, 2026-11-28: #255 + follow-up #257, release 5 #256)

## Goal
Every number that comes from a hand-entered, cited fact names that fact's own source on the site (A-36 B2).

## Acceptance criteria
- [ ] The release `sources` list no longer collapses every manual citation into one entry named after the first one (`manual/facts.py` `_source_dict` builds a per-fact name and URL under the shared id `manual`; release 2 shows "Manual entries (hand-entered, cited by URL): Volkswagen Ireland, ID. heat pump page" for 134 values on 40 variants, Tesla and Hyundai included)
- [ ] Either one source id per cited publisher, or the per-fact URL and name travel in the row provenance and the popover shows them (WS2)
- [ ] Release QA check: one source id maps to exactly one name and URL across all facts in a release (blocking)
- [ ] Test with two manual facts from different URLs on different cars
- [ ] Next release carries the fix; fresh review (REVIEW.md from origin/main) passes; `## Review` marks A-36 B2 fixed

## Inputs
**A-37 addendum (2026-11-28, QA):** still open on release 4 and wider: `maker-docs` has the same bug (all 281 values say "Tesla Support United Kingdom, Vehicle Power Consumption"; e.g. Audi e-tron S 370 kW). Open data: `open.variants.csv` cites `manual` in 2 353 cells with no ATTRIBUTION row and no per-fact URL. Fix both ids; ATTRIBUTION lists every source id used in the CSV. audits/A-37-launch-review-3.md M2, S8.
audits/A-36-launch-review-2.md B2; `data/releases/2/catalogue.json` `sources[id=manual]`; AGENTS.md data rule 1; REVIEW D7

## Out of scope
New sources.

## Handoff notes
- **Cause:** `release/build.py` kept one `sources` entry per source id (`setdefault`, first fact wins), so every `manual` value showed the first manual fact's document (Volkswagen Ireland) and every `maker-docs` value Tesla UK's. Facts themselves always had their own name + URL.
- **Fix (option 1 of the AC, no schema change):** `release/citations.py` gives each distinct citation of a cited source (`manual`, `maker-docs`) its own source id `<base>-cite-<8 hex>` (sha1 of base, URL, name) with the fact's own name and URL; row provenance lists those ids. The base entry keeps the registry's generic name (used_prices `list_source_ids` still say `manual`). `Registry.canonical` maps a citation id to its base, so every licence gate (release, QA, open data) decides on the base. The web popover needs no change (names by source id); `/about` credits skip citation ids (one-line WS2 change, `apps/web/src/lib/credits.ts`).
- **QA (blocking):** `source_ids` check (`qa/source_ids.py`): ids unique; every cited fact has its own citation entry with its own name + URL; no provenance entry lists a bare cited id for facts that have citations. Open data: `finish_release` refuses a bundle whose `variants.csv` cites a source id without an ATTRIBUTION row.
- **A-37 S8 was a miscount (🟢):** the 2 353 CSV cells were `seed-manual` (substring "manual"), which has its ATTRIBUTION row; `manual` and `maker-docs` never enter the CC BY bundle (`source_allowed`: `use: cited-facts`). Test `test_release_4_open_data_has_no_attribution_gap` pins it.
- **Rebuild on fresh staging (2026-11-28):** 117 citations, 583 provenance entries rewritten, 0 bare `manual`/`maker-docs` ids left on cited facts; `source_ids` pass; `ev verify` pass (0 blocking). Spot: Audi e-tron GT facelift quattro WLTP 622 km → "Audi media release 'Entering the premium class…'"; Audi e-tron S 370 kW → "AUDI AG, Audi Media Center, '40 years, 40 figures'".

- **Follow-up #257:** three real-release tests still expected bare ids (they could only fire once a release with citation ids existed, release 5); now base-id aware, and the price test requires the fact's exact citation (mutation-tested).
- **Release 5:** QA `source_ids` pass: 134 sources, 352 cited facts each on their own citation; open data: all 12 CSV source ids have an ATTRIBUTION row. Left: used_prices.json `list_source_ids` still name bare `manual` (539×; the hero's "list price source" shows the generic name) → follow-up for WS0.

## Review
<!-- Reviewer: name, date, head SHA, REVIEW.md items + verdicts; mark A-36 B2 fixed. -->
- Fresh reviewer (subagent), 2026-11-28: #255 round 1 @cfe8061 R0–R3, D2, D7 pass, 2 should-fix; round 2 @d13f144 pass. #257 @18d40b0 pass (mutation caught). **A-36 B2 fixed** (release 5: every cited value names its own document).
