# T-187 Pre-launch pipeline correctness & licence provenance (Ponytail audit)
Role: builder   Lane: WS1 (`pipeline/`)   Wave: launch (pre-launch must-fix, after T-186 priority #1)
Status: done (merged gate #292 at `6063304`, code #293 at `d2ce115`, 2026-11-30)

## Goal
Fix the four pre-launch pipeline bugs found by the full-repo Ponytail audit on `main` (`b76bb46`): Wikimedia Commons nested-template licence parsing, missing `heat_pump` in `ID_FIELDS`, `maker-docs` derived provenance leaking into CC BY output, and rural `kerb_mass` / penalty alignment with `apps/web`.

## Acceptance criteria
- [x] **Wikimedia nested-template parser (`pipeline/ev_pipeline/images/store.py`):** replace shallow/regex template extraction with a balanced nested `{{…}}` parser so nested templates inside licence blocks or refusal/deletion templates are parsed accurately without false passes or drops. Tested on ≥ 10 real cached Wikimedia file pages plus every refusal / deletion template name and nested-template edge cases (rule G-55, REVIEW D2).
- [x] **`heat_pump` in `ID_FIELDS` (`pipeline/ev_pipeline/derive/rows.py`):** add `"heat_pump"` to `ID_FIELDS` (`rows.py:79`) so `heat_pump` fact selection and provenance tracking work identically to `chemistry_id`, `cooling_id`, and `cell_format`; unit test verifying `heat_pump` value + provenance on fixture rows.
- [x] **`maker-docs` derived provenance CC BY leak (`pipeline/ev_pipeline/derive/metrics.py`, `pipeline/ev_pipeline/derive/rows.py`):** ensure every derived metric computed from `maker-docs` (or `manual`) inputs propagates those non-CC-BY source IDs into its provenance, so the CC BY `open/` bundle (`opendata/bundle.py`) strictly excludes any derived value that rests on `maker-docs` / `manual` facts (Decisions 009, 068, 087). Regression unit test + verify against a rebuilt release (`check-release` 0 licence problems, `open/` excludes all `maker-docs`-derived cells).
- [x] **Rural `kerb_mass` / penalty alignment (`pipeline/ev_pipeline/derive/shortlist.py`):** fix the rural `kerb_mass` / penalty mismatch vs `data/editorial/shortlist_rules.yaml` and `apps/web/src/lib/shortlist.ts` (Decision 065; web side in T-188). Quote dry-run diff + `backtest_rules.py` result in the PR body (REVIEW D3).
- [x] **Safe dead-code cleanup (pipeline slice of ~410 lines):** remove verified dead/unused code inside touched pipeline modules without deleting any Decision 051 parked feature code or weakening tests/gates (Decision 097, G-77).
- [x] **Approvals & verification:** if any published release field changes vs release 7, open any required `config/approved_changes.yaml` entries in a separate gate-only PR first (G-06, G-54, G-72). Full local gate (`ruff check`, `ruff format --check`, `pytest`, `sh data/seed/data_qa.sh`, `ev verify` with `ev release fetch latest --via-gh` per G-66) green, fresh independent review in its own worktree (G-71), `sh scripts/merge_ready.sh <PR>` READY, `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 009, 065, 068, 081, 083, 087, 097; rules G-06, G-54, G-55, G-66, G-71, G-72, G-77.

## Out of scope
- Web app fixes (T-188, `apps/web/`).
- Pre-nightly-jobs Dockerfile / `flock` / path-traversal / `duckdb` removal (T-189).
- Data release 8 publish (separate release PR after T-187 + T-188 or weekly refresh #285 triage).

## Handoff notes
- **Gate PR (`t-187-gate-approved-changes`, merge first per G-06/G-72):** adds release-8-scoped `config/approved_changes.yaml` entries for the 1,072 blocking diff lines caused by `heat_pump` in `ID_FIELDS` (18 option-split + 6 standard-COP `consumption_matrix.json` variants, 18 `shortlist_scores.json` variants) and `shortlist.kerb_mass` reading `weight_kg` (40 rural `shortlist_scores.json` variants). Zero stale approvals on same-staging rebuild.
- **Code PR (`t-187-prelaunch-pipeline-provenance-fixes`, merge second):**
  1. `images/photos.py` + `images/store.py`: shared `split_template_params()` (top-level `|` outside `{{...}}`, `{{{...}}}`, `[[...]]`) and balanced stack-based `iter_templates()`, plus `FlickreviewR` / `status=failed` handling. Tested on 15 real cached Wikimedia Commons file pages (0 false passes/drops) and every `_WARNING` + `_FAILED_REVIEW` template with nested edge cases.
  2. `derive/rows.py` + `derive/winter.py`: added `"heat_pump"` to `ID_FIELDS` (27 rows populated on rebuilt release 8) and to `winter.INPUT_FIELDS` so `manual`-sourced `heat_pump` provenance propagates into `real_range_winter_km`.
  3. `derive/metrics.py` + `derive/rows.py`: propagated all input `source_ids`/`fact_ids` through `real_range` sibling-variant (WLTP & battery ratio) and brand-body-drivetrain-ratio rungs, and propagated `dc_peak_kw` provenance when `cap_curve` caps an estimated `dc_curve`. Verified on rebuilt release 8: `check-release` 0 provenance / 0 licence problems, 0 non-CC-BY leaks in `open/` (`maker-docs 403, manual 611` withheld).
  4. `derive/shortlist.py` + `verify/run.py`: `kerb_mass()` now checks `kerb_mass_kg` → `weight_kg` → `mass_running_order_kg - 75` (matching `verify/run.py` `_has_mass()`), and `score_combo()` matches `applies_with` by `combo.area["id"]`. Dry-run on release 7: 40/419 variants move (rural combos only; 33 heavy SUVs incl. Zeekr 7X gain penalty, 7 <= 2,300 kg kerb sedans/shooting brakes drop false MRO-75 penalty); `backtest_rules.py` 25/30 (83 % exact, 100 % within one band).
  5. Removed dead `all_rules` loop in `derive/shortlist.py`; scanned all touched pipeline modules with zero other unused symbols/locals. Skipped touching `apps/web/` (T-188) and untouched pipeline modules (T-189).
- **Pre-existing WS3 follow-up:** `data/images/tools/check_templates.py` still uses shallow regexes (queued for WS3 on `BOARD.md`).

## Review
- **PR #292 (gate 1/2, `7619186`):** PASS — fresh independent reviewer (2026-11-30). `R0–R3, G-06, G-54, G-57: pass (7619186)`. All 9 CI checks (`ci-ok`) green on head; `gate_guard.py` 1 gate / 0 other; `ev release approvals` ok; all 82 entries scoped to `release: 8`, 0 thresholds changed, cross-checked 100 % against release 7 dry-run and `r21-heat-pump.yaml`. Merged first per G-72. Comment: https://github.com/zkMenno/EV-Shortlist/pull/292#issuecomment-7289421799
- **PR #293 (code 2/2, `8ff6939`, round 1):** CHANGES — fresh independent reviewer (2026-11-30). `R0–R3, D3 (G-10): pass; D2 (G-55): fail (8ff6939)`. 1 must-fix: `images/store.py:61` widened `_HIDDEN` regex (`<nowiki\b[^>]*>.*?</nowiki>`) matched self-closing `<nowiki/>` and swallowed deletion/warning templates up to a later `</nowiki>` (fixed with `<nowiki\b[^>]*/>|` first + regression test; nit #2 `cap_note`/`cap_p` reset on unusable capped curve fallback also fixed). Comment: https://github.com/zkMenno/EV-Shortlist/pull/293#issuecomment-7289422451
- **PR #293 (code 2/2, `06ca6f5`, round 2):** PASS — fresh independent reviewer (2026-11-30). `R0–R3, D2 (G-55), D3 (G-10), G-77: pass (06ca6f5)`. Self-closing `<nowiki/>` fix and `cap_note` reset verified; `merge_ready` READY; merged at `d2ce115`. Comment: https://github.com/zkMenno/EV-Shortlist/pull/293#issuecomment-7289689493


