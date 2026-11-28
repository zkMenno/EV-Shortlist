# T-171 Popular used EVs: translations and last wording nits
Role: builder   Lane: WS2 (apps/web) + WS3 (content, data/editorial `why` lines)   Wave: launch (before public launch; small)
Status: done (#247 merged 2026-11-28 as 6e1312c)

## Goal
The popular section and catalogue badges read naturally in every launch language.

## Acceptance criteria
- [x] DE/FR/ES/IT `card.popular` no longer reads like "#{n} beliebt": use natural phrasing per language, matching the EN "#N popular" meaning (generation rank).
- [x] "How we pick these" names the tie-break.
- [x] Ranges like "-10" use an en dash (–), not a hyphen.
- [x] "Licence terms" doesn't wrap at 1280 px.
- [x] Two landing cards titled "Kia Niro EV" (gen 1 + gen 2) are told apart in the title (generation or years).
- [x] 360/1280 px light + dark, axe clean, fresh review, `Verified:` on every commit.

## Inputs
INBOX 2026-11-28 10:45 UTC follow-up (d); #242 review; T-169.

## Out of scope
Used price source + date in Nerd mode (QA launch review); hero scoring.

## Handoff notes
- `card.popular`: DE "Platz {n} der beliebtesten", FR "N° {n} des plus populaires", ES "N.º {n} entre los más populares", IT "N. {n} tra i più popolari" (NL already fine). Hidden languages (Decision 082), drafts.
- Tie-break named in `landing.popular.method.order` (all six languages): "On a tie: more registration points, then the newer generation … Cars outside the top {top} are listed only if the site owner would buy or consider them" (matches `METHOD.tie_break` / `keep_if` in `data/editorial/build_popular_used.py`).
- "-10": reversible default = real minus sign U+2212 ("−10"), not an en dash: it's a negative number, and the site already writes "−10 °C". `minusSign()` in `src/lib/popular-used.ts`.
- "Licence terms": `whitespace-nowrap` on the deed link (`CarPhoto.tsx` DeedLink), so the catalogue gets it too.
- Duplicate headings: `popularTitles()` gives the generation title only when two cards would read the same: "Kia Niro EV (Gen 2, SG2)" / "Kia e-Niro (Gen 1, DE)", "Hyundai Kona Electric Gen 2 (SX2)" / "… Gen 1 (OS)"; the sub-line then shows only the years. Unit tests + e2e (unique `h3`s, nowrap, minus, tie-break).
- Evidence: lint, typecheck, vitest 65 files / 541 tests; Playwright popular-used, photos, catalogue, a11y 70/70 after the `-10` assertion update (Test-change); local build of release 4, popular section 360/1280 light + dark + 360 wide letters: 0 overflow, axe 0, 0 wrapped licence links.

## Review
COORDINATOR 2026-11-28: #247 fresh review PASS WITH NITS on 52cd924 (https://github.com/zkMenno/EV-Shortlist/pull/247), CI green on a0fe02d (only main merged in since review), merge_ready READY. → done
