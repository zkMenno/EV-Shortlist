#!/usr/bin/env python3
"""claim_check (rule G-75): is anyone already working on these tasks? Run it before any other work.

Usage:  python3 scripts/claim_check.py T-178 T-180          (task ids, audit ids like A-38, or a word
                                                             from the CHATS row, e.g. "re-check")
        python3 scripts/claim_check.py --claim "<chat link>" T-178 T-180
            → when nothing is running, appends `CLAIM T-178 T-180` (from <chat link>) to
              workstreams/WS0/INBOX.md on main (log file, straight to main per AGENTS.md).

Exit 0 = free (and claimed, with --claim); 1 = already running somewhere: do NOT start, append the
printed `DUPLICATE` INBOX line, tell Menno in one line, stop; 2 = could not ask GitHub / claim failed.

Signals (any one, within the last HOURS = 12 h, means "running"):
1. An INBOX line with a `CLAIM <id>` token that is not released. Released only by a later line from
   the same chat (its link is in the line) that says done / stop / blocked, or by an explicit
   `RELEASE <id>` / `DONE <id>` token. Other chats' lines that merely mention the id never release it.
2. A remote branch named `<id>-…` (lower case, e.g. t-178-boot) with a commit in the window.
3. An open PR whose branch is `<id>-…` or whose title names the id.
4. A CHATS.md row naming the id, dated today or yesterday (UTC), whose chat has no done / stop /
   blocked INBOX line (with its link) dated on or after the row's date.

Stdlib only; GitHub calls go through `gh api` (REST; GraphQL is blocked in Claude sessions).
"""

from __future__ import annotations

import base64
import json
import re
import subprocess
import sys
from datetime import UTC, datetime, timedelta

REPO = "zkMenno/EV-Shortlist"
INBOX = "workstreams/WS0/INBOX.md"
HOURS = 12
RELEASE_WORDS = re.compile(r"\b(done|stop|stopped|blocked|released)\b", re.IGNORECASE)
CLAIM_TOKEN = re.compile(r"(?<!RELEASE )\bCLAIM\b")
LINE_TS = re.compile(r"^- (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) UTC")
LINK = re.compile(r"https://claude\.ai/code/session_\w+|Antigravity: [^·|]+")


def gh(path: str) -> object:
    out = subprocess.run(["gh", "api", path], capture_output=True, text=True, check=False)
    if out.returncode != 0:
        raise RuntimeError(out.stderr.strip() or out.stdout.strip())
    return json.loads(out.stdout)


def file_on_main(path: str) -> tuple[str, str]:
    d = gh(f"repos/{REPO}/contents/{path}?ref=main")
    if not isinstance(d, dict):
        raise RuntimeError(f"unexpected contents answer for {path}")
    return base64.b64decode(d["content"]).decode("utf-8"), d["sha"]


def mentions(text: str, key: str) -> bool:
    return re.search(rf"(?<![\w-]){re.escape(key)}(?![\w-])", text, re.IGNORECASE) is not None


def explicit_release(line: str, key: str) -> bool:
    # Only ids may sit between the keyword and the id: `RELEASE T-178`, `DONE T-180 T-182`.
    ids = r"(?:[A-Z]+-\d+[,\s]+)*"
    return re.search(rf"\b(?:RELEASE|DONE)\s+{ids}{re.escape(key)}(?![\w-])", line) is not None


def line_day(line: str) -> str:
    m = LINE_TS.match(line)
    return m.group(1)[:10] if m else ""


def chat_link(text: str) -> str | None:
    m = LINK.search(text)
    return m.group(0).strip() if m else None


def releases(line: str, key: str, link: str | None) -> bool:
    if explicit_release(line, key):
        return True
    return bool(link) and link in line and bool(RELEASE_WORDS.search(line)) and not CLAIM_TOKEN.search(line)


def inbox_claims(keys: list[str], since: datetime, lines: list[str]) -> list[str]:
    found = []
    for i, ln in enumerate(lines):
        m = LINE_TS.match(ln)
        if not m or not CLAIM_TOKEN.search(ln):
            continue
        ts = datetime.strptime(m.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=UTC)
        claimed = CLAIM_TOKEN.split(ln, maxsplit=1)[1]
        link = chat_link(ln)
        for k in keys:
            if ts >= since and mentions(claimed, k) and not any(releases(x, k, link) for x in lines[i + 1 :]):
                found.append(f"INBOX claim: {ln[:160]}")
    return found


def branches(keys: list[str], since: datetime) -> list[str]:
    found = []
    page = 1
    while True:
        br = gh(f"repos/{REPO}/branches?per_page=100&page={page}")
        if not isinstance(br, list):
            raise RuntimeError("unexpected branches answer")
        for b in br:
            name = b["name"].lower()
            if not any(name.startswith(k.lower() + "-") or name == k.lower() for k in keys):
                continue
            c = gh(f"repos/{REPO}/commits/{b['commit']['sha']}")
            if not isinstance(c, dict):
                continue
            when = datetime.fromisoformat(c["commit"]["committer"]["date"].replace("Z", "+00:00"))
            if when >= since:
                found.append(f"branch {b['name']} (last commit {when:%Y-%m-%d %H:%M} UTC)")
        if len(br) < 100:
            return found
        page += 1


def open_prs(keys: list[str]) -> list[str]:
    prs = gh(f"repos/{REPO}/pulls?state=open&per_page=100")
    if not isinstance(prs, list):
        raise RuntimeError("unexpected pulls answer")
    found = []
    for p in prs:
        ref = p["head"]["ref"].lower()
        for k in keys:
            if ref.startswith(k.lower() + "-") or ref == k.lower() or mentions(p["title"], k):
                found.append(f"open PR #{p['number']} {p['head']['ref']}: {p['title'][:80]}")
    return found


def chats_rows(keys: list[str], now: datetime, chats: str, lines: list[str]) -> list[str]:
    days = {now.strftime("%Y-%m-%d"), (now - timedelta(days=1)).strftime("%Y-%m-%d")}
    found = []
    for row in chats.splitlines():
        if not row.startswith("|"):
            continue
        cells = [c.strip() for c in row.strip().strip("|").split("|")]
        row_day = next((c for c in reversed(cells) if re.fullmatch(r"\d{4}-\d{2}-\d{2}", c)), "")
        if row_day not in days or cells[0].upper().startswith("COORDINATOR"):
            continue
        link = chat_link(" | ".join(cells[2:])) or ""
        for k in keys:
            if not mentions(" ".join(cells[:2]), k):
                continue
            done = bool(link) and any(
                link in ln and RELEASE_WORDS.search(ln) and not CLAIM_TOKEN.search(ln) and line_day(ln) >= row_day
                for ln in lines
            )
            if not done:
                found.append(f"CHATS row: {cells[0][:70]} ({link[:70]})")
    return found


def claim(inbox: str, inbox_sha: str, link: str, keys: list[str], now: datetime) -> int:
    # Write against the same sha we just checked: if anyone appended since (a rival claim),
    # GitHub answers 409 and nothing is written. The body goes through stdin: the INBOX is far
    # larger than one command-line argument may be.
    line = f"- {now:%Y-%m-%d %H:%M} UTC · from {link} · CLAIM {' '.join(keys)}"
    body = inbox.rstrip("\n") + "\n" + line + "\n"
    payload = json.dumps({
        "message": f"INBOX: CLAIM {' '.join(keys)} (G-75)\n\nVerified: claim_check FREE",
        "content": base64.b64encode(body.encode()).decode(),
        "sha": inbox_sha,
        "branch": "main",
    })
    try:
        out = subprocess.run(
            ["gh", "api", "-X", "PUT", f"repos/{REPO}/contents/{INBOX}", "--input", "-"],
            input=payload, capture_output=True, text=True, check=False,
        )
    except OSError as e:
        print(f"claim push failed: {e}")
        return 2
    if out.returncode != 0:
        print(f"claim push failed (someone may have just written the INBOX): {out.stderr.strip()[:200]}")
        print("Re-run claim_check; start only if it says FREE again.")
        return 2
    print(f"CLAIMED: {line}")
    return 0


def main(argv: list[str]) -> int:
    link = None
    if argv[:1] == ["--claim"]:
        if len(argv) < 3:
            print(__doc__)
            return 2
        link, argv = argv[1], argv[2:]
    if not argv:
        print(__doc__)
        return 2
    now = datetime.now(UTC)
    since = now - timedelta(hours=HOURS)
    try:
        inbox, inbox_sha = file_on_main(INBOX)
        chats, _ = file_on_main("CHATS.md")
        lines = [ln for ln in inbox.splitlines() if ln.startswith("- ")]
        found = sorted(
            set(inbox_claims(argv, since, lines) + branches(argv, since) + open_prs(argv)
                + chats_rows(argv, now, chats, lines))
        )
    except (RuntimeError, OSError, ValueError, KeyError) as e:
        print(f"could not ask GitHub: {e}")
        return 2
    ids = " ".join(argv)
    if found:
        print(f"RUNNING: {ids} is already being worked on. Do not start. Signals:")
        for f in found:
            print(f"  - {f}")
        print(f"Next: append `- {now:%Y-%m-%d %H:%M} UTC · from <your chat> · DUPLICATE {ids}: "
              "already running (see above), not started` to the INBOX, tell Menno in one line, stop.")
        return 1
    print(f"FREE: nothing running for {ids} in the last {HOURS} h.")
    return claim(inbox, inbox_sha, link, argv, now) if link else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
