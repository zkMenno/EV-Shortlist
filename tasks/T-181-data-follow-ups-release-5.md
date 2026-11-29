# T-181 Data follow-ups from release 5 + release-test check
Role: builder   Lane: WS1 (pipeline) + WS3 (data/manual)   Wave: launch (before public launch; not blocking the QA re-check)
Status: todo

## Goal
Release 5 leftovers fixed, and release-shape code tested on a real release before it merges.

## Acceptance criteria
- [ ] `used_prices.json` `list_source_ids` name the exact citation id, not bare `manual` (539× in release 5); the hero's "list price source" shows the real document.
- [ ] Matcher places RDW groups with rated power (Tesla) so the 26 hand-placed rows in data/manual can go (or document why they stay).
- [ ] BMW i4 eDrive40 WLTP 580 → 573 lost corroboration: find a second source or explain.
- [ ] Model Y Juniper LR RWD NL counted band above list price: fix the cause (sample mix, trim) or cap with a QA warning.
- [ ] EEA fetch failure in run 46185194827 (release 5 used release 4's cache): root cause; QA warns when a source falls back to cache.
- [ ] Retro (A-37 data batch): a PR touching `pipeline/**/release/**` or `qa/**` runs the real-release tests against a scratch release rebuilt from the staging release; `merge_ready.sh` treats `CHATS.md` as log-only (G-59). Both are gate changes: their own gate PR (G-06, G-72 order in the PR).
- [ ] Data release to staging; fresh review; `Verified:` on every commit.

## Out of scope
T-178 data fills (they ship in release 6); web display of citations (T-139 done).

## Inputs
INBOX 2026-11-28 22:10 UTC follow-ups + retro; T-139, T-173 notes.

## Added from T-178 (2026-11-29)
- [ ] Zeekr 001 140 kWh WLTP 850 km looks like CLTC: re-source or drop.
- [ ] ID.3 GTX battery 79 vs seed 77 kWh; Enyaq RS 220 vs 225 kW: settle with a cited source.
- [ ] ID.4 Pure DC 110 → 115 kW from late 2023: split by model year if cited.
- [ ] Tesla boot figures are low confidence (not VDA): find VDA figures or keep the flag.
- [ ] EEA fetch timed out again (release 6 used the release-5 cache).

## Handoff notes

## Review
