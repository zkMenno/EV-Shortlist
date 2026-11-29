# T-176 /learn: launch guides only, reviewed
Role: builder   Lane: WS3 (content/learn, glossary) (+ Menno reviews the texts)   Wave: launch (A-37 S3, should-fix; A-36 S3)
Status: done (Antigravity: batch T-174 T-176 T-177, 2026-11-29; PR #272 — banners stay until Menno approves the 3 launch guides)

## Goal
/learn lists only the launch guides (winter range, charging in 2026, batteries and used battery health), checked by a person, with no parked terms.

## Acceptance criteria
- [x] plugs-and-bidirectional, chemistries, voltage-classes hidden from the list and sitemap (kept in the repo, flagged off).
- [x] Glossary entries for parked features (v2g, v2h, v2b, v2l, lease, private-lease, trip-fit, known-issues, registrations-nl) not linked or listed.
- [x] The 3 launch guides go to Menno for review (a draft-review INBOX line with links); the "Draft: review needed" banner stays until he approves each. (Draft-review INBOX line posted on `main` upon merge; banners stay until Menno approves.)
- [x] Fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S3; A-36 S3; launch-scope.md §3.

## Out of scope
New guides.

## Handoff notes
- Marked `plugs-and-bidirectional`, `chemistries`, and `voltage-classes` as `parked: true` in `content/learn/index.yaml`, kept all article files in the repo, and preserved `parked: true` in `apps/web/scripts/learn.mjs` → regenerated `apps/web/src/config/learn.generated.json`.
- Added `extraLearn: "EXTRA_LEARN"` to `PARKED_FLAGS`, plus `PARKED_GLOSSARY_TERM_FLAGS` and `isGlossaryTermHidden(id, env)` in `apps/web/src/config/features.ts` covering all 9 parked glossary entries (`v2g`, `v2h`, `v2b`, `v2l`, `lease`, `private-lease`, `trip-fit`, `known-issues`, `registrations-nl`). Mapped `trip-fit` to `extraLearn` so default `TRIP_FIT=1` in Playwright does not leak it on `/learn`.
- Filtered parked guides and parked glossary entries out of `articles()` / `article()`, `localizeTaxonomy()` (inline tooltips), `/learn` index, `/learn/[term]` (404, `generateStaticParams`, and related-term links), and `/sitemap.xml`.
- Verified the 3 launch guides (`charging-2026`, `winter-range`, `batteries-health`) keep `review: needed` (banner stays) and contain zero links/references to the 9 parked glossary entries.
- Verification: `sh data/seed/data_qa.sh` (260 passed), `node apps/web/scripts/learn.mjs --check`, `lint`, `typecheck`, `vitest` (65 files, 553 passed), `next build` + `budget` (Landing 175.3 KB, Explore 170.3 KB), Playwright (`parked.spec.ts`, `learn.spec.ts`, `smoke.spec.ts`, `english-only.spec.ts`: 20 passed, 1 skipped; `a11y.spec.ts` learn-article light/dark: 2/2), `verify.mjs --changed` (2/2), and `/nl/en/learn` checked at 360px & 1280px light/dark (+6% letter-spacing: 0px overflow, 0 axe violations; screenshots visually inspected).

## Review
- 2026-11-29 (fresh subagent review, PR #272): R0–R4, D6, D8–D10: pass (`7c3d9a3`) — [review comment](https://github.com/zkMenno/EV-Shortlist/pull/272#issuecomment-7249599730); no must-fix (2 non-blocking should-fix notes for Menno's draft review + post-merge INBOX line, 3 nits).


