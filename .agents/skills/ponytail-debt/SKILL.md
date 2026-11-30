---
name: ponytail-debt
description: >
  Harvest every `shortcut:` (and legacy `ponytail:`) comment in EV Shortlist
  into a tracked debt ledger, flagging markers without an upgrade trigger.
  One-shot report, changes no code.
---

# Ponytail Debt (EV Shortlist)

Collect every deliberate `shortcut: <limit>, <when to upgrade>` comment (and older `ponytail:` comments) across EV Shortlist so deferred work stays visible at phase retros.

## Scan

Run from the repo root (skips `.git`, gitignored paths, and `_archive/`):

```bash
git grep -nE '(#|//|/[*]) ?(shortcut|ponytail):' -- . ':!_archive'
```

If a custom marker is requested (`/ponytail-debt TODO`), search for that marker instead. Skip prose or unrelated comments (e.g. keyboard shortcuts).

## Output

Group by file (or lane), one row per marker:

`<file>:<line> — <what was simplified>. Ceiling: <limit>. Upgrade: <trigger>.`

Flag any marker without an upgrade trigger as `no-trigger` (rot risk). Add `git blame -L<line>,<line>` only if asked.

End with `<N> markers, <M> with no trigger.` (or `No shortcut debt. Clean ledger.` if none found).

## Boundaries

Reads and reports only; changes no files.
