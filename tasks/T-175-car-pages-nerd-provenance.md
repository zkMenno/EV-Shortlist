# T-175 Car pages: Nerd level, used-price source and date, licence per number
Role: builder   Lane: WS2 (apps/web/src/app/[country]/[lang]/ev, Num popover) (+ WS0 if `FieldProvenance` needs a retrieval date)   Wave: launch (A-37 S2, should-fix; A-36 S1)
Status: done (Antigravity: batch T-175, PR #309 `ccf7398`, 2026-12-01)

## Goal
Every number on a car page traces to source, date and licence on demand, the way Explore and the hero already do.

## Acceptance criteria
- [x] Car pages honour Simple / Detailed / Nerd (`?level=`), with the same switch as Explore (today `SpecValue.tsx` fixes `level="detailed"`).
- [x] The used price panel names its basis source and date (curve + date, list price source; for counted bands the sample source + month), as the hero's Nerd mode already does.
- [x] Popovers name the source's licence; a retrieval date per fact if the release has one (else WS0 adds it to the schema as a separate task).
- [x] Feature-map flow for a car page in Nerd mode; 360/1280 light + dark; fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S2; A-36 S1; REVIEW D7; `used_prices.json` rows carry `source`, `date`, `licence`.

## Out of scope
Fixing wrong citations (T-139).

## Handoff notes
- **Car-page level switch:** Added `LevelSwitch` (`apps/web/src/components/LevelSwitch.tsx`) and `setPageLevel()` in `use-level.ts` (persists `LEVEL_KEY`, syncs `?level=` omitting default `detailed`, notifies `useLevel()` subscribers). Added `LevelSwitch` to Variant, Generation, and Model pages; switched `SpecValue.tsx`, `Registrations.tsx`, `OfficialRange` (`followLevel`), and car-page RDW `<Num>` calls to `LevelNum`.
- **Used-price provenance:** Parsed `source.licence` in `variant-prices.ts`; `UsedByYear.tsx` now renders deduplicated basis source (linked when `http(s)://`), date, licence, and list price source(s) (`data-testid="used-by-year-source"`), plus per-row list × kept % in Nerd mode (`data-testid="used-by-year-nerd"`). `PriceBand.tsx` also shows optional source + period + licence (`data-testid="price-band-source"`).
- **Popover licence + clickable source URLs (A-38 N7):** Widened `sources` to `Record<string, SourceEntry>` (`SourceMeta = { name, licence?, url? }`) via `sourceMeta()` in `explore-data.ts` and `ev/_lib/context.ts`. `<Num>` renders `Licence: …` (`data-testid="num-licence"`) in popovers and inline in Nerd mode, and renders clickable `http(s)://` source links (`data-testid="num-source-link"`) only while the popover is open (preserving table Tab stops).
- **Per-fact retrieval date (WS0 follow-up):** `FieldProvenance` in `packages/schema` and release 7 `catalogue.json` has no per-fact retrieval date field yet (`source_ids`, `confidence`, `fact_ids`, `derived`, `note`, `agreeing_sources`, `estimate`). Flagged in `workstreams/WS0/INBOX.md` for WS0 as a separate schema task; popovers continue showing the release date (`Data release: YYYY-MM-DD`).
- **Verification:** `lint`, `typecheck`, 69/69 Vitest suites (597 tests), `next build` (5,794 static pages), `budget.mjs` (Landing JS 181.2 KB, Explore JS 175.2 KB, Client catalogue 207.6 KB gzip — all under budget), Playwright `car-pages-nerd.spec.ts` + `a11y.spec.ts`, `verify.mjs --only car-page-nerd,car-pages`, and G-44 360/1280 px light+dark + `+0.06em` letter spacing (0px overflow, 0 axe critical/serious violations).
- **Ponytail note:** 🟢 Reused `useLevel`/`LevelGate`/`LevelNum`, `curveDescription` in `price-how.ts`, and `usePopover` (with T-183 hover grace period). Skipped modifying `packages/schema` (WS0 lane) and skipped touching hero scoring.

## Review
- PR #309 (fresh independent reviewer, 2026-12-01, `ed79ba0`, `#issuecomment-7326425635`): `PASS WITH NITS` (merged `ccf7398` after `origin/main` update `b37c4ed`, CI `46768367920` green, `Images` `46769883690` green).
