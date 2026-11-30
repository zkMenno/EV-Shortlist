# T-189 Pre-nightly-jobs pipeline & Dockerfile hardening (Ponytail audit)
Role: builder   Lane: WS4 (`pipeline/Dockerfile`, `.github/workflows/images.yml`) + WS1 (`pipeline/`)   Wave: pre-nightly-jobs (before enabling nightly `ev-jobs` on AppInfra; does not block web launch)
Status: todo

## Goal
Harden the nightly jobs container and pipeline runtime before enabling automated `ev-jobs` on AppInfra, fixing every runtime, security, memory, and dependency finding from the full-repo Ponytail audit on `main` (`b76bb46`).

## Acceptance criteria
- [ ] **Jobs image & smoke test (WS4; gate-only PR for `.github/workflows/images.yml` per G-06/G-72):**
  - `pipeline/Dockerfile`: install `git` (required by `openev` and `kilowatt-openev` clone adapters) and copy `config/` into the runtime image so `ev refresh` / `ev release` work inside the container.
  - `.github/workflows/images.yml`: add a `smoke-jobs` step that runs the built `ev-finder-jobs` image read-only under server limits and verifies `ev --help`, `git --version`, and `config/` readability.
- [ ] **Drop unused `duckdb` (23.2 MiB):** remove unused `duckdb` from `pipeline/pyproject.toml` + `pipeline/uv.lock` (in the companion gate-only PR per G-06/G-72) and `pipeline/tests/test_smoke.py` (`Test-change:` line if removing parametrize entry).
- [ ] **Path-traversal guards (WS1):** sanitize/validate output paths in `pipeline/ev_pipeline/sources/meteostat/adapter.py` and `pipeline/ev_pipeline/sources/kilowatt_openev/adapter.py` so upstream station IDs or archive/repo paths can never escape their target directories; regression unit tests with `../` fixtures.
- [ ] **Source licence checks (WS1):** enforce explicit licence verification in `rdw`, `openev`, and `eafo` adapters (Decision 009) with unit tests covering missing/unexpected licence metadata.
- [ ] **Atomic fetch, `flock` staging lock & crash rollback (WS1):**
  - Write raw fetches atomically (temp file + `os.replace`) so truncated downloads never poison cache/staging.
  - Replace the stale-lock race in `refresh/` (`#185` nit 3) with an OS-level `fcntl.flock` exclusive lock on staging.
  - Add crash rollback / atomic swap around staging/release writes so an interrupted nightly job leaves the last good state intact.
- [ ] **GeoNames RAM & multi-member gzip (WS1):** stream GeoNames parsing to stay comfortably inside Decision 006's 1 GB nightly memory cap, and fix `pipeline/ev_pipeline/net.py` to handle multi-member gzip streams (`zlib` / `gzip.decompress`); unit tests with fixtures (no network calls, G-12).
- [ ] **PR split & verification (G-06, G-72):** open gate PR (`.github/workflows/images.yml`, `pipeline/pyproject.toml`, `pipeline/uv.lock`) and code PR (`pipeline/Dockerfile`, `pipeline/ev_pipeline/**`, `pipeline/tests/**`) in declared merge order; full local `ruff` + `pytest` green; fresh independent review per PR in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 005, 006, 009, 097; T-158 `#185` nit 3; rules G-06, G-12, G-71, G-72, G-77.

## Out of scope
- AppInfra production server edits or enabling the nightly systemd/pg-boss timer (Menno / AppInfra step after this merges).
- Pre-launch web/pipeline bugs (T-186, T-187, T-188).

## Handoff notes

## Review
