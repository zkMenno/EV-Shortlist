"""T-189 pre-nightly-jobs pipeline hardening tests. Offline only (no network, G-12)."""

from __future__ import annotations

import gzip
import json
import os
import signal
import subprocess
import sys
import zipfile
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import httpx
import pytest

from ev_pipeline import net
from ev_pipeline.refresh import lock, runner
from ev_pipeline.release import build as release_build
from ev_pipeline.sources import _common as c
from ev_pipeline.sources.eafo import adapter as eafo
from ev_pipeline.sources.geonames import adapter as gn
from ev_pipeline.sources.kilowatt_openev import adapter as kw
from ev_pipeline.sources.meteostat import adapter as ms
from ev_pipeline.sources.openev import adapter as openev
from ev_pipeline.sources.rdw import adapter as rdw

FIX = Path(__file__).parent / "fixtures"
NOW = datetime(2026, 11, 30, 1, 0, tzinfo=UTC)


# --- 1. Path-traversal guards (meteostat, kilowatt_openev, _common.safe_child) -----------


@pytest.mark.parametrize(
    "bad",
    ["../escape", "../../etc/passwd", "/etc/passwd", "a/b", "a\\b", "..", "", "06260\x00x", 123],
)
def test_meteostat_rejects_unsafe_station_ids(bad: Any) -> None:
    with pytest.raises(ValueError, match="unsafe Meteostat station id"):
        ms.safe_station_id(bad)


def test_meteostat_fetch_blocks_traversal_station_id_before_request_or_write(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(ms, "launch_countries", lambda: {"NL": "nl"})
    bad_station = {
        "id": "../../pwned",
        "country": "NL",
        "location": {"latitude": 52.09, "longitude": 5.12, "elevation": 5},
        "inventory": {"normals": {"start": 1991, "end": 2020}},
    }
    requested: list[str] = []

    def handler(req: httpx.Request) -> httpx.Response:
        requested.append(req.url.path)
        if req.url.host == "dev.meteostat.net":
            return httpx.Response(200, text=ms.LICENCE_SENTENCE)
        if req.url.path.endswith("lite.json.gz"):
            return httpx.Response(200, content=gzip.compress(json.dumps([bad_station]).encode()))
        return httpx.Response(200, content=gzip.compress(b"1991,2020,1,0,2,0,0,0,0\n"))

    target = tmp_path / "raw" / "meteostat"
    with (
        httpx.Client(transport=httpx.MockTransport(handler)) as client,
        pytest.raises(ValueError, match="unsafe Meteostat station id"),
    ):
        ms.fetch(client, target, [{"lat": 52.09, "lon": 5.12, "elevation_m": 5}])
    assert not any("pwned" in p for p in requested)
    assert not (tmp_path / "pwned.csv.gz").exists()


def test_meteostat_normalise_blocks_traversal_and_symlink_escape(tmp_path: Path) -> None:
    src = tmp_path / "raw"
    (src / "normals").mkdir(parents=True)
    (src / "daily").mkdir(parents=True)
    secret = tmp_path / "secret.csv.gz"
    secret.write_bytes(gzip.compress(b"1991,2020,1,1,3,0,0,0,0\n"))

    # Traversal in stations.json
    (src / "stations.json").write_text(
        json.dumps(
            [
                {
                    "id": "../secret",
                    "country": "NL",
                    "location": {"latitude": 52.0, "longitude": 5.0},
                }
            ]
        ),
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="unsafe Meteostat station id"):
        ms.normalise(src, "2026-11-30", Counter())

    # Symlink escape inside normals/
    (src / "normals" / "06260.csv.gz").symlink_to(secret)
    (src / "stations.json").write_text(
        json.dumps(
            [
                {
                    "id": "06260",
                    "country": "NL",
                    "location": {"latitude": 52.0, "longitude": 5.0},
                }
            ]
        ),
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="escapes"):
        ms.normalise(src, "2026-11-30", Counter())


@pytest.mark.parametrize("bad_file", ["../secret.json", "../../outside.json", "/etc/passwd", ""])
def test_kilowatt_openev_blocks_path_traversal_in_brands_json(
    tmp_path: Path, bad_file: str
) -> None:
    raw = tmp_path / "repo"
    v2 = raw / "data" / "v2"
    v2.mkdir(parents=True)
    (tmp_path / "outside.json").write_text('{"models": []}', encoding="utf-8")
    (raw / "data" / "secret.json").write_text('{"models": []}', encoding="utf-8")
    (v2 / "brands.json").write_text(
        json.dumps({"brands": [{"id": "x", "name": "X", "models_file": bad_file}]}),
        encoding="utf-8",
    )
    with pytest.raises(ValueError):
        kw.load_vehicles(raw)


def test_kilowatt_openev_blocks_symlink_escape(tmp_path: Path) -> None:
    raw = tmp_path / "repo"
    v2 = raw / "data" / "v2"
    (v2 / "models").mkdir(parents=True)
    outside = tmp_path / "outside.json"
    outside.write_text('{"models": []}', encoding="utf-8")
    (v2 / "models" / "evil.json").symlink_to(outside)
    (v2 / "brands.json").write_text(
        json.dumps({"brands": [{"id": "x", "name": "X", "models_file": "models/evil.json"}]}),
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="escapes"):
        kw.load_vehicles(raw)

    # Symlinked brands.json escaping raw/data/v2 must also be refused
    outside_brands = tmp_path / "outside_brands.json"
    outside_brands.write_text('{"brands": []}', encoding="utf-8")
    (v2 / "brands.json").unlink()
    (v2 / "brands.json").symlink_to(outside_brands)
    with pytest.raises(ValueError, match="escapes"):
        kw.load_vehicles(raw)

    # Symlinked data/v2 directory escaping raw must also be refused
    raw2 = tmp_path / "repo2"
    (raw2 / "data").mkdir(parents=True)
    outside_v2 = tmp_path / "outside_v2"
    outside_v2.mkdir()
    (outside_v2 / "brands.json").write_text('{"brands": []}', encoding="utf-8")
    (raw2 / "data" / "v2").symlink_to(outside_v2)
    with pytest.raises(ValueError, match="escapes"):
        kw.load_vehicles(raw2)


# --- 2. Source licence checks (rdw, openev, eafo) ----------------------------------------


@pytest.mark.parametrize(
    "view_doc",
    [
        {"name": "Gekentekende_voertuigen"},  # missing licence metadata
        {"name": "Gekentekende_voertuigen", "licenseId": "CC_BY_4"},
        {
            "name": "Gekentekende_voertuigen",
            "licenseId": "PROPRIETARY",
            "metadata": {"custom_fields": {"Licentie": {"Licentie": "CC0"}}},
        },
        {
            "name": "Gekentekende_voertuigen",
            "metadata": {"custom_fields": {"Licentie": {"Licentie": "All rights reserved"}}},
        },
    ],
)
def test_rdw_fetch_refuses_missing_or_unexpected_licence(
    tmp_path: Path, view_doc: dict[str, Any]
) -> None:
    def handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.startswith("/api/views/"):
            return httpx.Response(200, json=view_doc)
        pytest.fail(f"should not query rows after bad licence: {req.url}")

    with (
        httpx.Client(transport=httpx.MockTransport(handler)) as client,
        pytest.raises(rdw.LicenceChanged),
    ):
        rdw.fetch(client, tmp_path, sleep_s=0)
    assert list(tmp_path.iterdir()) == []


def test_rdw_fetch_cmd_returns_1_on_licence_change(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("EV_DATA_DIR", str(tmp_path))
    transport = httpx.MockTransport(lambda req: httpx.Response(200, json={"name": "x"}))
    with httpx.Client(transport=transport) as client:
        assert rdw.fetch_cmd(client=client) == 1


def test_openev_verify_licence_checks_file_and_terms(tmp_path: Path) -> None:
    assert "Community Data License Agreement" in openev.verify_licence(FIX / "openev")

    empty = tmp_path / "missing"
    empty.mkdir()
    with pytest.raises(openev.LicenceChanged, match="missing"):
        openev.verify_licence(empty)

    wrong = tmp_path / "wrong"
    wrong.mkdir()
    (wrong / "LICENCE").write_text("MIT License\n", encoding="utf-8")
    with pytest.raises(openev.LicenceChanged):
        openev.verify_licence(wrong)


def test_openev_fetch_cmd_keeps_previous_raw_when_licence_fails(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("EV_DATA_DIR", str(tmp_path))
    existing = tmp_path / "raw" / "openev"
    existing.mkdir(parents=True)
    (existing / "sentinel.txt").write_text("keep-me", encoding="utf-8")

    def fake_run(cmd: list[str], *args: Any, **kwargs: Any) -> subprocess.CompletedProcess[str]:
        if "clone" in cmd:
            dest = Path(cmd[-1])
            dest.mkdir(parents=True)
            (dest / "LICENCE").write_text("Proprietary All Rights Reserved\n", encoding="utf-8")
            return subprocess.CompletedProcess(cmd, 0, stdout="", stderr="")
        return subprocess.CompletedProcess(cmd, 0, stdout="deadbeef\n", stderr="")

    monkeypatch.setattr(subprocess, "run", fake_run)
    assert openev.fetch_cmd() == 1
    assert (existing / "sentinel.txt").read_text(encoding="utf-8") == "keep-me"


@pytest.mark.parametrize("legal_text", ["", "<html><body>All rights reserved.</body></html>"])
def test_eafo_fetch_refuses_when_legal_notice_drops_cc_by_4(
    tmp_path: Path, legal_text: str
) -> None:
    link = (
        "/system/files/documents/2026-06/Recharging%20points%20per%20power%20level%20"
        "%28AFIR%29%20dataset%20%282020%20-%20May%202026%29.xlsx"
    )
    downloaded = False

    def handler(req: httpx.Request) -> httpx.Response:
        nonlocal downloaded
        if req.url.path.endswith("frequently-asked-questions"):
            return httpx.Response(200, text=f'<a href="{link}">Download</a>')
        if req.url.host == "commission.europa.eu":
            return httpx.Response(200, text=legal_text)
        downloaded = True
        return httpx.Response(200, content=b"xlsx")

    with (
        httpx.Client(transport=httpx.MockTransport(handler)) as client,
        pytest.raises(eafo.LicenceChanged),
    ):
        eafo.fetch(client, tmp_path)
    assert not downloaded
    assert not (tmp_path / eafo.FILE_NAME).exists()


# --- 3. Atomic raw fetch, fcntl.flock staging lock, and crash rollback -------------------


def test_atomic_open_leaves_existing_file_intact_on_failure(tmp_path: Path) -> None:
    dest = tmp_path / "data.bin"
    dest.write_bytes(b"good-version")
    with pytest.raises(RuntimeError, match="boom"), c.atomic_open(dest, "wb") as fh:
        fh.write(b"truncated")
        raise RuntimeError("boom")
    assert dest.read_bytes() == b"good-version"
    assert list(tmp_path.glob("*.part")) == []


def test_atomic_replace_dir_rolls_back_on_swap_error(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    target = tmp_path / "target"
    target.mkdir()
    (target / "good.txt").write_text("v1", encoding="utf-8")
    src = tmp_path / "src"
    src.mkdir()
    (src / "new.txt").write_text("v2", encoding="utf-8")

    real_rename = Path.rename

    def flaky_rename(self: Path, dest: Path) -> Path:
        if self == src and dest == target:
            raise OSError("simulated rename failure")
        return real_rename(self, dest)

    monkeypatch.setattr(Path, "rename", flaky_rename)
    with pytest.raises(OSError, match="simulated rename failure"):
        c.atomic_replace_dir(src, target)
    assert (target / "good.txt").read_text(encoding="utf-8") == "v1"


def test_rdw_fetch_preserves_existing_raw_on_mid_fetch_error(tmp_path: Path) -> None:
    (tmp_path / "page-000.json").write_text('[{"merk": "GOOD"}]\n', encoding="utf-8")

    def handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.startswith("/api/views/"):
            return httpx.Response(200, json={"name": "x", "licenseId": "PUBLIC_DOMAIN"})
        if "median" in req.url.params.get("$select", ""):
            return httpx.Response(503)
        return httpx.Response(200, json=[{"merk": "NEW", "handelsbenaming": "M", "n": "1"}])

    with (
        httpx.Client(transport=httpx.MockTransport(handler)) as client,
        pytest.raises(httpx.HTTPStatusError),
    ):
        rdw.fetch(client, tmp_path, sleep_s=0)
    assert json.loads((tmp_path / "page-000.json").read_text()) == [{"merk": "GOOD"}]


def test_flock_cross_process_exclusivity_and_sigkill_recovery(tmp_path: Path) -> None:
    """Real subprocess holds fcntl.flock; second process is refused; SIGKILL frees it."""
    pipeline_dir = Path(__file__).resolve().parents[1]
    holder_code = (
        "import sys\n"
        "from pathlib import Path\n"
        "from ev_pipeline.refresh import lock\n"
        "with lock.hold(Path(sys.argv[1])):\n"
        "    print('LOCKED', flush=True)\n"
        "    sys.stdin.read()\n"
    )
    proc = subprocess.Popen(
        [sys.executable, "-c", holder_code, str(tmp_path)],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        cwd=str(pipeline_dir),
    )
    try:
        assert proc.stdout is not None
        assert proc.stdout.readline().strip() == "LOCKED"
        h = lock.holder(tmp_path)
        assert h is not None and h["pid"] == proc.pid
        with pytest.raises(lock.StagingBusy), lock.hold(tmp_path):
            pass
        # SIGKILL leaves .refresh.lock behind on disk, but kernel releases flock immediately.
        proc.send_signal(signal.SIGKILL)
        proc.wait(timeout=5)
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait(timeout=5)

    assert lock.lock_path(tmp_path).exists()  # leftover file from SIGKILL
    # Even if an unrelated live PID (PID reuse) matched the leftover file, flock says free:
    lock.lock_path(tmp_path).write_text(
        json.dumps({"pid": os.getpid(), "started": "2026-11-30T00:00:00+00:00"}),
        encoding="utf-8",
    )
    assert lock.holder(tmp_path) is None
    with lock.hold(tmp_path):
        assert lock.holder(tmp_path)["pid"] == os.getpid()  # type: ignore[index]
    assert not lock.lock_path(tmp_path).exists()


def test_runner_rolls_back_staging_and_sidecar_meta_on_normalise_exception(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    data = tmp_path / "data"
    data.mkdir()
    (data / "sources.yaml").write_text(
        "schema: sources/v1\nsources:\n"
        "  - {id: fake, name: Fake, licence: CC0-1.0, cadence: daily, status: active}\n",
        encoding="utf-8",
    )
    monkeypatch.setenv("EV_DATA_DIR", str(data))

    class CrashingAdapter:
        NAME = "fake"
        DIR = "fake"
        STAGING_SUFFIX = ".towns.jsonl"
        REQUIRES_ENV: list[str] = []

        def __init__(self) -> None:
            self.crash = False

        def fetch_cmd(self) -> int:
            raw = c.raw_dir(self.DIR)
            raw.mkdir(parents=True, exist_ok=True)
            val = "v2" if self.crash else "v1"
            c.atomic_write_text(raw / "data.csv", f"a\n{val}\n")
            c.write_fetch_meta(raw, {"url": "https://example.org/data.csv"})
            return 0

        def normalise_cmd(self, from_fixtures: bool) -> int:
            out = c.staging_dir() / "fake.towns.jsonl"
            meta = c.staging_dir() / "fake.towns.meta.json"
            if self.crash:
                c.atomic_write_text(out, '{"bad": true}\n')
                c.atomic_write_text(meta, '{"version": 2}\n')
                raise RuntimeError("unexpected crash mid-normalise")
            c.atomic_write_text(out, '{"ok": 1}\n{"ok": 2}\n')
            c.atomic_write_text(meta, '{"version": 1}\n')
            return 0

    mod = CrashingAdapter()
    deps = runner.Deps(find=lambda sid: mod if sid == "fake" else None, now=lambda: NOW)
    rc1, _ = runner.refresh(runner.RefreshOptions(release=False), deps)
    assert rc1 == runner.EXIT_OK

    mod.crash = True
    rc2, _ = runner.refresh(runner.RefreshOptions(release=False, force=True), deps)
    assert rc2 == runner.EXIT_SOURCE_PROBLEMS
    assert (data / "staging" / "fake.towns.jsonl").read_text() == '{"ok": 1}\n{"ok": 2}\n'
    assert (data / "staging" / "fake.towns.meta.json").read_text() == '{"version": 1}\n'
    assert (data / "raw" / "fake" / "data.csv").read_text() == "a\nv1\n"
    assert list((data / "staging").glob("*.bak")) == []


def test_runner_recovers_leftover_bak_files_after_crash(tmp_path: Path) -> None:
    staging = tmp_path / "staging"
    staging.mkdir()
    (staging / "fake.records.jsonl").write_text("corrupt\n", encoding="utf-8")
    (staging / "fake.records.jsonl.bak").write_text("good\n", encoding="utf-8")
    recovered = runner.recover_staging_backups(tmp_path)
    assert recovered == ["fake.records.jsonl"]
    assert (staging / "fake.records.jsonl").read_text() == "good\n"
    assert not (staging / "fake.records.jsonl.bak").exists()


def test_atomic_copy_leaves_no_truncated_bak_on_failure(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    src = tmp_path / "staging.jsonl"
    bak = tmp_path / "staging.jsonl.bak"
    src.write_text("intact\n", encoding="utf-8")

    def boom(fsrc: Any, fdst: Any, *a: Any, **kw: Any) -> None:
        fdst.write(b"half")
        raise OSError("simulated mid-copy failure")

    monkeypatch.setattr(runner.shutil, "copyfileobj", boom)
    with pytest.raises(OSError, match="simulated mid-copy failure"):
        runner._atomic_copy(src, bak)
    assert not bak.exists()
    assert list(tmp_path.glob("*.part")) == []
    assert src.read_text() == "intact\n"


def test_snapshot_scan_tree_ignores_orphaned_hidden_temp_dirs(tmp_path: Path) -> None:
    from ev_pipeline.snapshot.store import content_hash, scan_tree

    raw = tmp_path / "rdw"
    raw.mkdir()
    (raw / "page-000.json").write_text("[]\n", encoding="utf-8")
    baseline = content_hash(scan_tree(raw))
    (raw / ".fetch-killed123").mkdir()
    (raw / ".fetch-killed123" / "page-000.json").write_text("[1]\n", encoding="utf-8")
    (raw / ".normals.old-999-abcd").mkdir()
    (raw / ".normals.old-999-abcd" / "06260.csv.gz").write_bytes(b"stale")
    files = scan_tree(raw)
    assert [f["path"] for f in files] == ["page-000.json"]
    assert content_hash(files) == baseline


def test_write_release_rolls_back_final_dir_when_write_latest_fails(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    data = tmp_path / "data"
    releases = data / "releases"
    (releases / "1").mkdir(parents=True)
    (releases / "latest").write_text("1\n", encoding="utf-8")
    (data / "review").mkdir(parents=True)
    res = release_build.ReleaseResult(
        release=2,
        catalogue={
            "release": 2,
            "generated_at": "2026-11-30T01:00:00+00:00",
            "sources": [],
            "generations": [],
            "rows": [],
        },
        facts=[],
        fact_years=[],
        diff={
            "release": 2,
            "previous_release": 1,
            "added": [],
            "removed": [],
            "changed": {},
            "counts": {"rows_previous": 0, "rows": 0, "added": 0, "removed": 0, "changed": 0},
        },
        match=None,  # type: ignore[arg-type]
        problems=[],
        unmatched_count=0,
    )
    monkeypatch.setattr(release_build, "_write_parquet", lambda p, rows: p.write_bytes(b"pq"))
    monkeypatch.setattr(release_build, "run_log", lambda r, outcome: {"outcome": outcome})
    monkeypatch.setattr("ev_pipeline.qa.release_step.finish_release", lambda *a, **kw: None)
    monkeypatch.setattr("ev_pipeline.release.publish.package", lambda *a, **kw: None)
    monkeypatch.setattr("ev_pipeline.release.publish.load_config", lambda *a, **kw: {})

    def fail_latest(rel_dir: Path, n: int) -> None:
        raise OSError("disk full updating latest")

    monkeypatch.setattr(release_build, "write_latest", fail_latest)
    with pytest.raises(OSError, match="disk full"):
        release_build.write_release(res, data, extras={})
    assert not (releases / "2").exists()
    assert not (releases / ".tmp-2").exists()
    assert (releases / "latest").read_text() == "1\n"


# --- 4. GeoNames streaming & net.py multi-member gzip ------------------------------------


def test_geonames_parse_and_alternates_stream_single_pass_generators(tmp_path: Path) -> None:
    city_lines = gn.read_zip(FIX / "geonames" / "cities5000.zip").splitlines(keepends=True)
    alt_lines = gn.read_zip(FIX / "geonames" / "alternatenames-BE.zip", "BE.txt").splitlines(
        keepends=True
    )
    log: Counter[str] = Counter()
    towns = gn.parse((ln for ln in city_lines), gn.launch_countries(), log)
    gn.add_names(towns, [(ln for ln in alt_lines)])
    bxl = next(t for t in towns if t["name"] == "Brussels")
    assert bxl["names"]["nl"] == "Brussel" and bxl["names"]["fr"] == "Bruxelles"

    # Multi-zip streaming picks preferred name even when spread across multiple files
    z1, z2 = tmp_path / "alternatenames-AA.zip", tmp_path / "alternatenames-BB.zip"
    with zipfile.ZipFile(z1, "w") as z:
        z.writestr("AA.txt", "1\t2800866\tnl\tRegular\t\t\t\t\t\t\n")
    with zipfile.ZipFile(z2, "w") as z:
        z.writestr("BB.txt", "2\t2800866\tnl\tPreferred\t1\t\t\t\t\t\n")
    gn.add_names_from_zips(towns, [z1, z2])
    assert next(t for t in towns if t["name"] == "Brussels")["names"]["nl"] == "Preferred"


def test_geonames_fetch_preserves_existing_zip_on_bad_download(tmp_path: Path) -> None:
    existing = tmp_path / gn.FILE_NAME
    existing.write_bytes(b"good-zip")

    def handler(req: httpx.Request) -> httpx.Response:
        if req.url.path.endswith("readme.txt"):
            return httpx.Response(200, text="licensed under a " + gn.LICENCE_SENTENCE)
        return httpx.Response(200, content=b"not-a-valid-zip")

    with (
        httpx.Client(transport=httpx.MockTransport(handler)) as client,
        pytest.raises(zipfile.BadZipFile),
    ):
        gn.fetch(client, tmp_path)
    assert existing.read_bytes() == b"good-zip"
    assert list(tmp_path.glob("*.part")) == []


class _ChunkStream(httpx.SyncByteStream):
    def __init__(self, data: bytes, step: int) -> None:
        self._data = data
        self._step = step

    def __iter__(self):
        for i in range(0, len(self._data), self._step):
            yield self._data[i : i + self._step]


@pytest.mark.parametrize("chunk_size", [1, 7, 64, 100_000])
def test_net_decodes_multi_member_gzip_across_arbitrary_chunks(chunk_size: int) -> None:
    m1 = b"first member\n" * 100
    m2 = b"second member\n" * 200
    m3 = b"third member!"
    payload = gzip.compress(m1) + gzip.compress(m2) + gzip.compress(m3)

    def handler(req: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            headers={"content-encoding": "gzip"},
            stream=_ChunkStream(payload, chunk_size),
        )

    with net.safe_client(
        "test", hosts=("opendata.example.org",), transport=httpx.MockTransport(handler)
    ) as cl:
        assert cl.get("https://opendata.example.org/multi").content == m1 + m2 + m3


def test_net_decodes_multi_member_gzip_exceeding_chunk_buffer_and_caps_second_member_bomb() -> None:
    large_m1 = (b"A" * 1000 + b"\n") * 100  # > net.CHUNK (64 KiB)
    m2 = b"tail-member"
    big_ok = gzip.compress(large_m1) + gzip.compress(m2)
    bomb = gzip.compress(b"small-header") + gzip.compress(b"\0" * 500_000)

    def handler(req: httpx.Request) -> httpx.Response:
        body = bomb if req.url.path == "/bomb" else big_ok
        return httpx.Response(200, headers={"content-encoding": "gzip"}, content=body)

    with net.safe_client(
        "test",
        hosts=("opendata.example.org",),
        transport=httpx.MockTransport(handler),
        max_bytes=200_000,
    ) as cl:
        assert cl.get("https://opendata.example.org/ok").content == large_m1 + m2
        with pytest.raises(net.ResponseTooLarge):
            cl.get("https://opendata.example.org/bomb")
