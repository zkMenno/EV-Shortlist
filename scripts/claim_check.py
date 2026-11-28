#!/usr/bin/env python3
"""claim_check (rule G-75): is anyone already working on these tasks? Run it before any other work.

Usage:  python3 scripts/claim_check.py T-178 T-180          (task ids, audit ids like A-38, or a word
                                                             from the CHATS row, e.g. "QA re-check")
        python3 scripts/claim_check.py --claim "<chat link>" T-178 T-180
            → when nothing is running, appends `CLAIM T-178 T-180 · <chat link>` to
              workstreams/WS0/INBOX.md on main (log file, straight to main per AGENTS.md).

Exit 0 = free (and claimed, with --claim); 1 = already running somewhere: do NOT start, append one
`DUPLICATE` INBOX line, tell Menno in one line, stop; 2 = could not ask GitHub.

Signals (any one, within the last HOURS = 12 h, means "running"):
1. An INBOX line `CLAIM <id>` with no later INBOX line that mentions <id> and says done / stop /
   blocked / RELEASE.
2. A remote branch whose name starts with the lower-case id (t-178-…) with a commit in the window.
3. An open PR whose branch or title names the id.
4. A CHATS.md row naming the id, dated today or yesterday (UTC), whose chat has not reported done
   in the INBOX since.

Stdlib only; GitHub calls go through `gh api` (REST; GraphQL is blocked in Claude sessions).
"""

from __future__ import annotations

import base64
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone

REPO = "zkMenno/EV-Shortlist"
INBOX = "workstreams/WS0/INBOX.md"
HOURS = 12
RELEASE_WORDS = re.compile(r"\b(done|stop|stopped|blocked|RELEASE|released)\b", re.I)
LINE_TS = re.compile(r"^- (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) UTC")


def gh(path: str) -> object:
    out = subprocess.run(["gh", "api", path], capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(out.stderr.strip() or out.stdout.strip())
    return json.loads(out.stdout)


def file_on_main(path: str) -> tuple[str, str]:
    d = gh(f"repos/{REPO}/contents/{path}?ref=main")
    assert isinstance(d, dict)
    return base64.b64decode(d["content"]).decode("utf-8"), d["sha"]


def mentions(text: str, key: str) -> bool:
    return re.search(rf"(?<![\w-]){re.escape(key)}(?![\w])", text, re.I) is not None


def check(keys: list[str], now: datetime) -> list[str]:
    since = now - timedelta(hours=HOURS)
    found: list[str] = []
    inbox, _ = file_on_main(INBOX)
    lines = [ln for ln in inbox.splitlines() if ln.startswith("- ")]

    def released_after(i: int, key: str) -> bool:
        return any(mentions(ln, key) and RELEASE_WORDS.search(ln) for ln in lines[i + 1 :])

    for i, ln in enumerate(lines):
        m = LINE_TS.match(ln)
        if not m or "CLAIM" not in ln:
            continue
        ts = datetime.strptime(m.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
        for k in keys:
            if ts >= since and mentions(ln.split("CLAIM", 1)[1], k) and not released_after(i, k):
                found.append(f"INBOX claim: {ln[:160]}")

    for k in keys:
        prefix = k.lower()
        page = 1
        while True:
            br = gh(f"repos/{REPO}/branches?per_page=100&page={page}")
            assert isinstance(br, list)
            for b in br:
                if b["name"].lower().startswith(prefix + "-") or b["name"].lower() == prefix:
                    c = gh(f"repos/{REPO}/commits/{b['commit']['sha']}")
                    assert isinstance(c, dict)
                    when = datetime.fromisoformat(c["commit"]["committer"]["date"].replace("Z", "+00:00"))
                    if when >= since:
                        found.append(f"branch {b['name']} (last commit {when:%Y-%m-%d %H:%M} UTC)")
            if len(br) < 100:
                break
            page += 1

    prs = gh(f"repos/{REPO}/pulls?state=open&per_page=100")
    assert isinstance(prs, list)
    for p in prs:
        for k in keys:
            if p["head"]["ref"].lower().startswith(k.lower()) or mentions(p["title"], k):
                found.append(f"open PR #{p['number']} {p['head']['ref']}: {p['title'][:80]}")

    chats, _ = file_on_main("CHATS.md")
    days = {now.strftime("%Y-%m-%d"), (now - timedelta(days=1)).strftime("%Y-%m-%d")}
    for row in chats.splitlines():
        if not row.startswith("|") or not any(d in row for d in days):
            continue
        cells = [c.strip() for c in row.strip("|").split("|")]
        if cells and cells[0].upper().startswith("COORDINATOR"):
            continue
        link = next((c for c in cells if "claude.ai" in c or "Antigravity" in c), "")
        for k in keys:
            if not mentions(" ".join(cells[:2]), k):
                continue
            done = link and any(link in ln and RELEASE_WORDS.search(ln) for ln in lines)
            if not done:
                found.append(f"CHATS row: {cells[0][:70]} ({link[:70]})")
    return sorted(set(found))


def main(argv: list[str]) -> int:
    claim_link = None
    if argv[:1] == ["--claim"]:
        if len(argv) < 3:
            print(__doc__)
            return 2
        claim_link, argv = argv[1], argv[2:]
    if not argv:
        print(__doc__)
        return 2
    now = datetime.now(timezone.utc)
    try:
        found = check(argv, now)
    except Exception as e:  # noqa: BLE001 - any GitHub failure means "could not ask"
        print(f"could not ask GitHub: {e}")
        return 2
    if found:
        print(f"RUNNING: {' '.join(argv)} is already being worked on. Do not start. Signals:")
        for f in found:
            print(f"  - {f}")
        print(f"Next: append `- {now:%Y-%m-%d %H:%M} UTC · from <your chat> · DUPLICATE {' '.join(argv)}: "
              "already running (see above), not started` to the INBOX, tell Menno in one line, stop.")
        return 1
    print(f"FREE: nothing running for {' '.join(argv)} in the last {HOURS} h.")
    if claim_link:
        text, sha = file_on_main(INBOX)
        line = f"- {now:%Y-%m-%d %H:%M} UTC · from {claim_link} · CLAIM {' '.join(argv)}"
        body = text.rstrip("\n") + "\n" + line + "\n"
        out = subprocess.run(
            ["gh", "api", "-X", "PUT", f"repos/{REPO}/contents/{INBOX}",
             "-f", f"message=INBOX: CLAIM {' '.join(argv)} (G-75)\n\nVerified: claim_check FREE",
             "-f", f"content={base64.b64encode(body.encode()).decode()}", "-f", f"sha={sha}"],
            capture_output=True, text=True,
        )
        if out.returncode != 0:
            print(f"claim push failed (someone else may have just claimed): {out.stderr.strip()[:200]}")
            print("Re-run claim_check; start only if it says FREE again.")
            return 2
        print(f"CLAIMED: {line}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
