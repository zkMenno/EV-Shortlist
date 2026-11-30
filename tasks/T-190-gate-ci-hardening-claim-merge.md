# T-190 Gate & CI hardening: base-SHA gate-guard, ci-ok enforcement, claim_check fixes (Ponytail audit)
Role: WS0 / COORDINATOR (or briefed builder)   Lane: WS0 (`.github/workflows/`, `config/gate-files.yaml`, `scripts/`)   Wave: process / gate hardening (does not block T-186)
Status: done (merged PR #291 at `8f8891a`, gate PR #294 at `8bf7270`, 2026-11-30)

## Goal
Close the CI/gate bypasses and `claim_check.py` scaling bugs found by the full-repo Ponytail audit on `main` (`b76bb46`), split cleanly into a scripts PR first and a gate-only PR second (per G-06 and G-72).

## Acceptance criteria
### PR 1 — Non-gate scripts PR (merge BEFORE PR 2 adds these scripts to `config/gate-files.yaml`)
- [x] **`scripts/merge_ready.py`:** require `ci-ok` check run to be present and `success` (never return READY on partial or missing `ci-ok` rollup); unit tests in `scripts/tests/test_merge_ready.py`.
- [x] **`scripts/claim_check.py`:**
  - Fix multi-task release handling so releasing/completing one task ID in an INBOX line accurately handles multi-ID claims without false-releasing or leaking unrelated IDs; unit tests in `scripts/tests/test_claim_check.py`.
  - Add a 1 MB GitHub Contents API size guard on `workstreams/WS0/INBOX.md` (warn well before 1 MB and fail clearly with rotation instructions rather than hitting a cryptic GitHub API 422/403 when `INBOX.md` grows near 1 MB); unit tests in `scripts/tests/test_claim_check.py`.

### PR 2 — Strictly gate-only PR (merge AFTER PR 1, per G-06 & G-72)
- [x] **`.github/workflows/ci.yml` (`gate-guard` job):** run `gate_guard.py` and load `config/gate-files.yaml` from `$BASE_SHA` (`origin/main`), never from the PR head, so a PR cannot weaken its own guard script or config before the guard runs; preserve least-privilege permissions and SHA-pinned actions (REVIEW D11).
- [x] **`scripts/gate_guard.py`:** pass `--no-renames` to `git diff` so renaming a gate file cannot slip past path matching; unit test coverage.
- [x] **`.github/workflows/dependabot-automerge.yml`:** require `ci-ok` green before auto-merging Dependabot patch/minor PRs.
- [x] **`config/gate-files.yaml`:** add `pipeline/uv.lock`, `scripts/merge_ready.*`, and `scripts/claim_check.py` to `gate_files:` (and sync `.github/workflows/ci.yml` `detect` `gate=` list if any `.md` or note-matched path is involved).
- [x] **Verification:** `python3 -m unittest discover -s scripts/tests` green; `gate-guard` passes in `enforce` mode on both PRs; independent fresh review per PR in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 039, 062, 090, 097; rules G-06, G-52, G-63, G-71, G-72, G-75, G-77; `tasks/T-184-check-tooling-from-t178-t183.md` (note: can absorb or stay distinct from T-184's `claim_check` items — coordinate so there is no overlap).

## Out of scope
- Pre-launch product fixes (T-186, T-187, T-188).
- Pipeline runtime / Dockerfile changes (T-189).

## Handoff notes
- **PR 1 (#291, merged `8f8891a`):** `scripts/merge_ready.py` (`REQUIRED_CHECK = "ci-ok"`), `scripts/claim_check.py` (message-scoped `WORK_ID_TOKEN` multi-task release, unified `chats_rows()`, 750 KB warn / 950 KB block + omitted-content guard), tests in `test_merge_ready.py` & `test_claim_check.py` (61/61 OK).
- **PR 2 (#294, merged `8bf7270`, strictly gate-only):** `.github/workflows/ci.yml` (`gate-guard` extracted from `$BASE_SHA`), `scripts/gate_guard.py` (`--no-renames`), `.github/workflows/dependabot-automerge.yml` (`max_by(.id)` + required `completed success ci-ok`), `config/gate-files.yaml` (`pipeline/uv.lock`, `scripts/merge_ready.*`, `scripts/claim_check.py`).
- **PR 3 (this follow-up non-gate PR):** permanent `--no-renames` + `gate-files.yaml` unit tests in `scripts/tests/test_gate_guard.py` (kept out of PR 2 because `test_gate_guard.py` is under `guard_self_tests:`, not `gate_files:`) + T-190 / T-187 `done` status & `BOARD.md` refresh.
- Skipped T-184 items (`--review <pr>`, structured `· CLAIM` only) to stay strictly within T-190 scope.

## Review
- PR #291 Round 1 — Fresh reviewer (Antigravity), 2026-11-30, head `0217944` — **PASS WITH NITS** (`#issuecomment-7289285825`): `R0–R3, D13, G-77: pass` (CI `46492910740` green, 58/58 tests OK). Addressed all 3 items before merge: scoped prose `msg_ids` to `WORK_ID_TOKEN` (`T|A|PR|R`) so `Q-090`/`G-75`/`MX-30` in same-chat prose still release; dropped unused `explicit_release()` wrapper & redundant byte-length pre-check; added non-work-ID, non-ID-key, and UTF-8 byte tests.
- PR #291 Round 2 + R0 re-verifies — Fresh reviewer (Antigravity), 2026-11-30, head `4140a6f` (**PASS**, `#issuecomment-7289573490`, CI `46494840375`, 61/61 OK, 0 findings), R0 re-verified after `main` syncs at `71afee4` (`#issuecomment-7289844340`) and `650d849` (`#issuecomment-7290106330`, CI `46498508906`). Merged as `#291` (`8f8891a`).
- PR #294 (gate-only) — Fresh reviewer (Antigravity), 2026-11-30, head `094f9d0` — **PASS** (`#issuecomment-7290439611`): `R0–R3, D11, G-77: pass (094f9d0)` (CI `46500946974` all 9 jobs green, `gate-guard` ran from `$BASE_SHA`, 5/5 real-git rename/tamper tests blocked, 12/12 `dependabot-automerge` edge cases OK, 61/61 tests OK). Merged as `#294` (`8bf7270`).
