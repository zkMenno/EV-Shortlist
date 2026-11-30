"""G-49 (T-153, T-189): `ev refresh` holds data/staging/ while it writes it; `ev verify` refuses to
rebuild from a half-written staging.

Exclusivity is enforced by an OS-level `fcntl.flock` exclusive lock on
`data/staging/.refresh.flock` (never unlinked, so every process locks the same inode and a
crashed/SIGKILLed refresh releases its lock automatically in the kernel with no stale-lock
TOCTOU race; fixes #185 nit 3). While the flock is held, `data/staging/.refresh.lock`
({"pid", "started"}) is written atomically for diagnostics and removed before the flock is
released.

T-158: every refresh that takes the lock also writes `data/staging/.refresh.last`
({"pid", "started"}) and leaves it in place, so `ev verify` can tell that a refresh ran during
its rebuild even when that refresh was short and has already finished. A refused refresh says
so in its own words (`busy_message(.., "refresh")`), not verify's.
"""

from __future__ import annotations

import fcntl
import json
import os
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from ev_pipeline.sources import _common as c

LOCK_NAME = ".refresh.lock"
FLOCK_NAME = ".refresh.flock"
LAST_NAME = ".refresh.last"


class StagingBusy(RuntimeError):
    """Another live `ev refresh` holds data/staging."""


def lock_path(data_dir: Path) -> Path:
    return data_dir / "staging" / LOCK_NAME


def flock_path(data_dir: Path) -> Path:
    return data_dir / "staging" / FLOCK_NAME


def last_path(data_dir: Path) -> Path:
    return data_dir / "staging" / LAST_NAME


def last_run(data_dir: Path) -> str | None:
    """The stamp of the last refresh that took the lock (raw text), or None if none ever did."""
    try:
        return last_path(data_dir).read_text(encoding="utf-8")
    except OSError:
        return None


def _alive(pid: int) -> bool:
    if pid <= 0:
        return False
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True  # another user's process: it exists
    return True


def _read_lock_doc(p: Path) -> dict[str, Any] | None:
    try:
        doc = json.loads(p.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None
    except (OSError, ValueError):
        return {"pid": None, "started": None, "note": "unreadable lock file"}
    return doc if isinstance(doc, dict) else {"pid": None, "started": None}


def _flock_held(fp: Path) -> bool | None:
    """Probe the OS flock without blocking. True = held, False = free, None = no flock file."""
    try:
        fd = os.open(fp, os.O_RDONLY)
    except FileNotFoundError:
        return None
    except OSError:
        return True  # fail closed if unreadable
    try:
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return True
        fcntl.flock(fd, fcntl.LOCK_UN)
        return False
    finally:
        os.close(fd)


def holder(data_dir: Path) -> dict[str, Any] | None:
    """The live lock's content, or None when no refresh holds staging (no lock, or stale)."""
    fp = flock_path(data_dir)
    held = _flock_held(fp)
    p = lock_path(data_dir)
    if held is True:
        return _read_lock_doc(p) or {"pid": None, "started": None, "note": "staging flock is held"}
    if held is False:
        # Kernel confirms no process holds .refresh.flock (immune to stale files / PID reuse).
        return None
    # Legacy fallback when only .refresh.lock exists (no .refresh.flock created yet).
    doc = _read_lock_doc(p)
    if doc is None:
        return None
    pid = doc.get("pid")
    if isinstance(pid, int) and not _alive(pid):
        return None
    return doc


@contextmanager
def hold(data_dir: Path, now: datetime | None = None) -> Iterator[Path]:
    """Hold the OS-level exclusive staging flock for the duration of the block.

    Raises StagingBusy immediately when another live holder owns the flock. Because the kernel
    releases flock on process death, a crashed/SIGKILLed refresh never leaves a stale lock.
    """
    p = lock_path(data_dir)
    fp = flock_path(data_dir)
    fp.parent.mkdir(parents=True, exist_ok=True)
    started = (now or datetime.now(UTC)).isoformat(timespec="seconds")
    body = json.dumps({"pid": os.getpid(), "started": started}) + "\n"

    fd = os.open(fp, os.O_CREAT | os.O_RDWR, 0o644)
    try:
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise StagingBusy(
                busy_message(data_dir, "refresh") or "data/staging is locked"
            ) from None
    except BaseException:
        os.close(fd)
        raise

    try:
        c.atomic_write_text(p, body)
        c.atomic_write_text(last_path(data_dir), body)
        yield p
    finally:
        p.unlink(missing_ok=True)  # safe: we still hold the exclusive flock
        try:
            fcntl.flock(fd, fcntl.LOCK_UN)
        finally:
            os.close(fd)


def busy_message(data_dir: Path, command: str) -> str | None:
    """Plain message when a live refresh holds staging, worded for `command` ("verify" or
    "refresh"), else None."""
    h = holder(data_dir)
    if h is None:
        return None
    who = f"process {h['pid']}" if h.get("pid") else "an unknown process"
    since = f" since {h['started']}" if h.get("started") else ""
    if command == "refresh":
        return (
            f"another ev refresh is already writing data/staging ({who}{since}). Wait for it to "
            "finish; two refreshes must not write staging at once (G-49). "
            f"If no ev refresh is running, delete {lock_path(data_dir)}."
        )
    return (
        f"ev refresh is still writing data/staging ({who}{since}). Wait for it to finish, "
        "then run ev verify again (a half-written staging gives a wrong rebuild, G-49). "
        f"If no ev refresh is running, delete {lock_path(data_dir)}."
    )


def refusal(data_dir: Path) -> str | None:
    """Plain message for `ev verify` when a refresh holds staging, else None."""
    return busy_message(data_dir, "verify")
