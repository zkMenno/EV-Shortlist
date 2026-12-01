# T-189 Pre-nightly-jobs pipeline & Dockerfile hardening (Ponytail audit)
Role: builder   Lane: WS4 (`pipeline/Dockerfile`, `.github/workflows/images.yml`) + WS1 (`pipeline/`)   Wave: pre-nightly-jobs (before enabling nightly `ev-jobs` on AppInfra; does not block web launch)
Status: done (Antigravity: batch T-189 (2026-11-30); PR #296 `d8b172f` + PR #297 `092f955`, 2026-11-30)

## Goal
Harden the nightly jobs container and pipeline runtime before enabling automated `ev-jobs` on AppInfra, fixing every runtime, security, memory, and dependency finding from the full-repo Ponytail audit on `main` (`b76bb46`).

## Acceptance criteria
- [x] **Jobs image & smoke test (WS4; gate-only PR for `.github/workflows/images.yml` per G-06/G-72):**
  - `pipeline/Dockerfile`: install `git` (required by `openev` and `kilowatt-openev` clone adapters) and copy `config/` into the runtime image so `ev refresh` / `ev release` work inside the container.
  - `.github/workflows/images.yml`: add a `smoke-jobs` step that runs the built `ev-finder-jobs` image read-only under server limits and verifies `ev --help`, `git --version`, and `config/` readability.
- [x] **Drop unused `duckdb` (23.2 MiB):** remove unused `duckdb` from `pipeline/pyproject.toml` + `pipeline/uv.lock` (in the companion gate-only PR per G-06/G-72) and `pipeline/tests/test_smoke.py` (`Test-change:` line if removing parametrize entry).
- [x] **Path-traversal guards (WS1):** sanitize/validate output paths in `pipeline/ev_pipeline/sources/meteostat/adapter.py` and `pipeline/ev_pipeline/sources/kilowatt_openev/adapter.py` so upstream station IDs or archive/repo paths can never escape their target directories; regression unit tests with `../` fixtures.
- [x] **Source licence checks (WS1):** enforce explicit licence verification in `rdw`, `openev`, and `eafo` adapters (Decision 009) with unit tests covering missing/unexpected licence metadata.
- [x] **Atomic fetch, `flock` staging lock & crash rollback (WS1):**
  - Write raw fetches atomically (temp file + `os.replace`) so truncated downloads never poison cache/staging.
  - Replace the stale-lock race in `refresh/` (`#185` nit 3) with an OS-level `fcntl.flock` exclusive lock on staging.
  - Add crash rollback / atomic swap around staging/release writes so an interrupted nightly job leaves the last good state intact.
- [x] **GeoNames RAM & multi-member gzip (WS1):** stream GeoNames parsing to stay comfortably inside Decision 006's 1 GB nightly memory cap, and fix `pipeline/ev_pipeline/net.py` to handle multi-member gzip streams (`zlib` / `gzip.decompress`); unit tests with fixtures (no network calls, G-12).
- [x] **PR split & verification (G-06, G-72):** open gate PR (`.github/workflows/images.yml`, `pipeline/pyproject.toml`, `pipeline/uv.lock`) and code PR (`pipeline/Dockerfile`, `pipeline/ev_pipeline/**`, `pipeline/tests/**`) in declared merge order; full local `ruff` + `pytest` green; fresh independent review per PR in its own worktree (G-71); `sh scripts/merge_ready.sh <PR>` READY; `Verified:` on every commit.

## Inputs
Full-repo Ponytail codebase audit on `main` (`b76bb46`, 2026-11-30); Decisions 005, 006, 009, 097; T-158 `#185` nit 3; rules G-06, G-12, G-71, G-72, G-77.

## Out of scope
- AppInfra production server edits or enabling the nightly systemd/pg-boss timer (Menno / AppInfra step after this merges).
- Pre-launch web/pipeline bugs (T-186, T-187, T-188).

## Handoff notes
- **Code PR (`t-189-pipeline-docker-hardening`, non-gate, merges first per G-06/G-72):**
  - `pipeline/Dockerfile` + `.dockerignore`: installed `git` (`--no-install-recommends`, CA bundle verified present), allowed `!config/` in Docker build context, and copied `config/` to `/app/config/`. Verified locally via `docker build` + read-only `docker run` under server limits (`ev --help`, `git version 2.47.3`, `launch_countries()` = 7 launch countries + `popularity.yaml` + `approved_changes.yaml`).
  - `pipeline/tests/test_smoke.py`: dropped unused `"duckdb"` parametrize entry (companion gate PR drops `duckdb` from `pyproject.toml` + `uv.lock`; `Test-change:` line in PR body).
  - Path-traversal guards: shared `c.safe_child()` in `sources/_common.py`; `meteostat` validates station IDs (`STATION_ID_RE` + `_station_path`) before HTTP request and before raw/normalise reads/writes; `kilowatt_openev` guards `brands.json` `models_file` with `c.safe_child()` and validates `load_vehicles(clone)` before swapping into `target`.
  - Source licence checks (Decision 009): `rdw` `_view_meta` raises `LicenceChanged` if `licenseId != "PUBLIC_DOMAIN"` and `"CC0"` is absent (and if `licenseId` is set to another licence); `openev` `verify_licence(clone)` confirms `LICENCE` names `Community Data License Agreement - Permissive` `2.0` before swapping `clone` into `target`; `eafo` `fetch` raises `LicenceChanged` if EC legal notice lacks `Creative Commons Attribution 4.0`.
  - Atomic raw fetch, `fcntl.flock` staging lock, crash rollback: added `c.atomic_open` / `c.atomic_write_bytes` / `c.atomic_write_text` / `c.atomic_replace_dir` and applied across source adapters, staging writers, `snapshot/store.py`, and `images/store.py`; replaced stale-lock race in `refresh/lock.py` (`#185` nit 3) with OS-level `fcntl.flock` on `.refresh.flock` (never unlinked, immune to stale files and PID reuse); added staging+sidecar backup/atomic rollback on normalise exceptions, startup `.bak` recovery, fetch-failure raw restore in `refresh/runner.py`, and full `tmp`/`final`/`latest` crash rollback in `release/build.py:write_release`.
  - GeoNames RAM streaming & `net.py` multi-member gzip: `geonames` streams `cities5000.zip` and `alternatenames-*.zip` line-by-line via `open_zip_lines` / `add_names_from_zips` and streams zip downloads to `.part` on disk before `os.replace`; `net.py:_CappedStream` decodes RFC 1952 multi-member gzip across arbitrary chunk boundaries without calling `dec.flush()` after `dec.eof` (avoiding CPython `zlib` duplicating `unused_data`) while enforcing cumulative `max_bytes`.
  - Local verification: `uv run ruff check .` clean, `uv run ruff format --check .` clean (242 files), `uv run pytest` **2068 passed** (39 new offline tests in `pipeline/tests/test_t189_hardening.py`).
  - Ponytail note: 🟢 Skipped modifying `apps/web/` and skipped adding `config/**` to `images.yml` `pull_request.paths` (avoids unnecessary image rebuilds on `approved_changes.yaml` gate PRs; `main` pushes already trigger on `config/`).
- **Gate PR (`t-189-gate-images-drop-duckdb`, strictly gate-only, merges second):** `.github/workflows/images.yml` (`smoke-jobs`), `pipeline/pyproject.toml`, `pipeline/uv.lock`.

## Review
- PR #296 round 1 (fresh reviewer, 2026-11-30, `499cc65`, `#issuecomment-7292246771`): `CHANGES` (`R0–R3, D2, D13`: pass; connected-code findings: non-atomic `.bak` copy, temp dirs inside `target` polluting `scan_tree`, symlink escape on `kilowatt_openev` `data/v2` + `brands.json`, local imports, `LOCK_SH` probe). All 5 items fixed in round 2 with regression tests.
- PR #296 round 2 (fresh reviewer, 2026-11-30, `b854014`, `#issuecomment-7292593720`): `PASS` (merged `d8b172f`, CI `46516053215` + `46516053210` green, `merge_ready` READY; 41 offline tests in `test_t189_hardening.py`).
- PR #297 (fresh reviewer, 2026-11-30, `da49b88`, `#issuecomment-7293004124`): `PASS` (merged `092f955`, CI `46519352279` + `46519352162` green incl. live arm64 `smoke-jobs`, `merge_ready` READY; gate-only).
