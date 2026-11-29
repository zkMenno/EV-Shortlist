# T-177 NL: the "≈ €X a month" estimate
Role: builder   Lane: WS3 (config finance profiles)   Wave: launch (A-37 S4, should-fix; A-36 S4)
Status: done (Antigravity: batch T-174 T-176 T-177, 2026-11-29; PR #274)

## Goal
NL cards show the same monthly loan estimate as the other countries.

## Acceptance criteria
- [x] A cited, official NL typical consumer-loan APR (e.g. DNB statistics), with source, date, licence, in the finance profile; CCD2 warning in English as in the other countries.
- [x] Hero walk: NL ranked cards show "≈ €X a month" like BE/DE/FR/ES/IT.
- [x] Fresh review; `Verified:` on every commit.

## Inputs
audits/A-37-launch-review-3.md S4 (NL 0 of 57 ranked cards); A-36 S4; Q-072 (warning wording, other languages).

## Out of scope
Lease figures.

## Handoff notes
- Populated `nl-used-car-loan` in `data/taxonomy/finance_profiles.yaml` with the official **De Nederlandsche Bank (DNB)** Table 5.2.7.1 rate (`5_2_7_1_BVR`, `Assets | Consumer credit and other loans - Total | New business | Total | Total`, period `2026-09`): `typical_apr: 5.44`, retrieved `2026-11-29`, licence **CC BY 4.0** (verified directly on `https://www.dnb.nl/en/accountability/disclaimer/`). Documented transparently in `notes` that ECB MIR pure consumer-credit NL series ended (`2010-05` / `2017-07`), so this uses DNB's official combined new-business agreed rate for consumer credit and other household loans (excluding mortgages; not APRC, not car-loan-only).
- Regenerated `apps/web/src/config/finance.generated.json` via `pnpm --filter ./apps/web run finance` (verified with `--check`). CCD2 warning in English (`"Borrowing money costs money."` + `"Estimate, not an offer."`) was already wired in `Hero.tsx` and `LoanBox.tsx`; no hero ranking/display files touched.
- Updated `apps/web/src/lib/finance.test.ts` (asserts all 7 launch countries NL, DE, FR, BE, UK, ES, IT have a sourced `typical_apr`, `https://` URL, and `YYYY-MM-DD` `retrieved_at`; keeps the synthetic null-APR test) and `apps/web/e2e/price-modes.spec.ts` (Explore NL prefilled `5.44` + Nerd `5_2_7_1_BVR` + override persistence, plus NL hero budget step & shortlist cards showing `≈ €X a month` and CCD2 warning).
- Verification: `sh data/seed/data_qa.sh` (all steps pass), `finance.mjs --check`, `lint`, `typecheck`, `vitest` (65 files, 551 passed), `next build` + `budget` (Landing 175.3 KB, Explore 170.3 KB), Playwright `price-modes.spec.ts` (4 passed, 1 skipped parked lease), `hero.spec.ts` (37 passed, 1 skipped), `a11y.spec.ts -g "hero"` (18/18 light/dark 360/1280), `verify.mjs --changed` (2/2), NL hero walk across 4 profiles (20/20 shortlist cards show `≈ €X a month`), and 360px/1280px light/dark (+6% wider letters: 0px overflow; screenshots visually inspected).
- Reviewer follow-ups logged to WS0 INBOX (pre-existing, outside T-177): pass `source.licence` through `finance.mjs` into `finance.generated.json` so `LoanNerd` renders licence strings (all 7 countries), add DNB Table 5.2.7.1 + update stale `ecb-mir` NL note in `data/sources.yaml`, and update stale inline comment in `PriceMode.tsx:211`.

## Review
- Fresh independent reviewer (Antigravity subagent), 2026-11-29, PR #274: R0–R4, D6, D7, D8, D10, D13: pass (bd6d1d8) — https://github.com/zkMenno/EV-Shortlist/pull/274#issuecomment-7249811770


