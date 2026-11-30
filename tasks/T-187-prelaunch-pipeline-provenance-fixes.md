# T-187 Pre-launch pipeline correctness & licence provenance (Ponytail audit)
Role: builder   Lane: WS1 (`pipeline/`)   Wave: launch (pre-launch must-fix, after T-186 priority #1)
Status: todo

## Goal
Fix the four pre-launch pipeline bugs found by the full-repo Ponytail audit on `main` (`b76bb46`): Wikimedia Commons nested-template licence parsing, missing `heat_pump` in `ID_FIELDS`, `maker-docs` derived provenance leaking into CC BY output, and rural `kerb_mass` / penalty alignment with `apps/web`.

## Acceptance criteria
- [ ] **Wikimedia nested-template parser (`pipeline/ev_pipeline/images/store.py`):** replace shallow/regex template extraction with a balanced nested `{{…}}` parser so nested templates inside licence blocks or refusal/deletion templates are parsed accurately without false passes or drops. Tested on ≥ 10 real cached Wikimedia file pages plus every refusal / deletion template name and nested-template edge cases (rule G-55, REVIEW D2).
- [ ] **`heat_pump` in `ID_FIELDS` (`pipeline/ev_pipeline/derive/rows.py`):** add `"heat_pump"` to `ID_FIELDS` (`rows.py:79`) so `heat_pump` fact selection and provenance tracking work identically to `chemistry_id`, `cooling_id`, and `cell_format`; unit test verifying `heat_pump` value + provenance on fixture rows.
- [ ] **`maker-docs` derived provenance CC BY leak (`pipeline/ev_pipeline/derive/metrics.py`, `pipeline/ev_pipeline/derive/rows.py`):** ensure every derived metric computed from `maker-docs` (or `manual`) inputs propagates those non-CC-BY source IDs into its provenance, so the CC BY `open/` bundle (`opendata/bundle.py`) strictly excludes any derived value that rests on `maker-docs` / `manual` facts (Decisions 009, 068, 087). Regression unit test + verify against a rebuilt release (`check-release` 0 licence problems, `open/` excludes all `maker-docs`-derived cells).
- [ ] **Rural `kerb_mass` / penalty alignment (`pipeline/ev_pipeline/derive/shortlist.py`):** fix the rural `kerb_mass` / penalty mismatch vs `data/editorial/shortlist_rules.yaml` and `apps/web/src/lib/shortlist.ts` (Decision 065; web side in T-188). Quote dry-run diff + `backtest_rules.py` result in the PR body (REVIEW D3).
- [ ] **Safe dead-code cleanup (pipeline slice of ~410 lines):** remove verified dead/unused code inside touched pipeline modules without deleting any Decision 051 parked feature code or weakening tests/gates (Decision 097, G-77).
- [ ] **Approvals & verification:** if any published release field changes vs release 7, open any required `config/approved_changes.yaml` entries in a separate gate-only PR first (G-06, G-54, G-72). Full local gate (`ruff check`, `ruff format --check`, `pytest`, `sh data/seed/data_qa.sh`, `ev verify` with `ev release fetch latest --via-gh` per G-66) green, fresh independent review in its own worktree (G-71), `sh scripts/merge_ready.sh <PR>` READY, `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 009, 065, 068, 081, 083, 087, 097; rules G-06, G-54, G-55, G-66, G-71, G-72, G-77.

## Out of scope
- Web app fixes (T-188, `apps/web/`).
- Pre-nightly-jobs Dockerfile / `flock` / path-traversal / `duckdb` removal (T-189).
- Data release 8 publish (separate release PR after T-187 + T-188 or weekly refresh #285 triage).

## Handoff notes

## Review
