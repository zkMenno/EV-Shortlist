# T-184 Check tooling from T-178 / T-183 retros
Role: builder   Lane: WS1 (pipeline `ev manual check`) + WS0 (scripts/claim_check.py) + gate PR for web CI   Wave: process (not blocking launch)
Status: todo

## Goal
Three misses become checks (docs/process/rules.md: every miss becomes a check).

## Inputs
INBOX 2026-11-29 02:15 UTC (T-178 retro) and 02:39 UTC (T-183 review); `scripts/claim_check.py`; `pipeline` `ev manual check`; `apps/web/e2e/feature-map.yaml`.

## Acceptance criteria
- [ ] `ev manual check` warns when a WLTP / consumption fact's source model year is outside the variant's years (T-178 retro: one model year's WLTP put on a multi-year Polestar 2 variant; the reviewer caught it). Unit test on a fixture.
- [ ] `scripts/claim_check.py --review <pr>`: a reviewer's check ignores that PR and its own branch, so reviewing an open PR doesn't flag itself as RUNNING (T-183 review retro). Tests in `scripts/tests/test_claim_check.py`.
- [ ] Gate PR (own PR, G-72): web CI runs `verify --changed --no-shots`, so a stale `apps/web/e2e/feature-map.yaml` flow can't pass on green CI (T-183 review M1).
- [ ] `claim_check.py`: a CLAIM counts only as the structured `· CLAIM <ids>` field, not the word inside prose (13:43 UTC retro: the COORDINATOR's 10:05 RELEASE line read as a claim).
- [ ] An explicit `RELEASE <id>` line overrides branch / PR / CHATS signals older than it (so a takeover batch gets FREE, not RUNNING on the released branch).
- [ ] Resumed idle chats re-run claim_check before any push (10:05 → resumed #270/#275 chats).
- [ ] Pipeline: warn before a refresh when `make_aliases` or `source_holds` change, so live RDW/TGK re-match approvals are planned (13:43 UTC retro, gate #278).
- [ ] WS3 START.md: research helpers stop (never curl around it) when a fetch needs an approval (T-178 retro).
- [ ] Fresh review per PR; `Verified:` on every commit.

## Out of scope
Fixing the data itself (T-181); hero changes (T-180, T-183).

## Review

## Handoff notes
