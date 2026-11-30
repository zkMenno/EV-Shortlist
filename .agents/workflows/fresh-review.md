---
description: Independent review of an EV Shortlist PR by an agent that did not build it
---

Run this in a **new** agent or conversation that has not seen the work.

1. `gh pr view <PR> --repo zkMenno/EV-Shortlist` and `gh pr diff <PR>`.
2. Read `REVIEW.md` **from `origin/main`** (`git show origin/main:REVIEW.md`, never from the PR branch; rule G-07) and apply every triggered check (R0: CI green on the PR head commit only).
3. Run the connected-code engineering sweep in the **same single review pass** (see `.agents/skills/ponytail-review/SKILL.md`, Decision 097 — never stack a second reviewer): when a signature, return value, schema field, or shared rule changes, grep callers outside the diff; scan **Bug → Risk → Scale (AppInfra shared server) → Missing test → Speed → Lean** with concrete failure cases and plain-English 4-part findings (*What this is / Problem / Fix / If we skip it*). Treat `shortcut: <limit>, <when to upgrade>` comments as accepted decisions unless load crosses the limit; never flag Decision 051 parked flags or Decision 082 preserved i18n keys as dead code.
4. Verify the PR's claims yourself: run the tests / scripts it cites, open the files, check data against cited sources. Never trust "Verified:" lines without re-running.
5. Write the result into the task file's `## Review` section only (PASS / CHANGES with reasons, item ids, and the commit SHA reviewed), and as a PR comment.
6. Any miss the builder should have caught → propose a rule in `workstreams/WS0/INBOX.md` (`docs/process/rules.md` is WS0's).
