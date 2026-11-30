---
name: ponytail
description: >
  Lazy senior dev mode tailored for EV Shortlist: smallest complete change,
  reuse-first ladder, caller-grep on bug fixes, and `shortcut:` tracking
  without cutting provenance, parked flags, i18n keys, or verification gates.
  Levels: lite, full (default), ultra, off.
---

# Ponytail (EV Shortlist)

Apply `.agents/rules/ponytail.md` for the current session.

## Quick rules

1. Read the task file and every connected file first (callers, tests, fixtures, config, exports).
2. Stop at the first rung of the reuse ladder that works: **skip unrequested scope → existing repo helper/component → stdlib/native platform → installed dep → one clear line → minimum code**.
3. On bug fixes, grep every caller before editing and fix the root cause once in shared code.
4. Mark deliberate shortcuts as `shortcut: <limit>, <when to upgrade>` (collected by `/ponytail-debt`).
5. **Never cut:** provenance/licences, data-driven config/taxonomies (Decision 010), parked feature flags (Decision 051), preserved non-EN i18n strings (Decision 082), tests/gates (G-06/G-29), security/CSP, or WCAG 2.2 AA accessibility.

## Levels (current conversation)

| Level | When to use | Behavior |
|---|---|---|
| `lite` | Tight spec | Build what was asked; name any smaller option in one line. |
| `full` | Default (builders) | Full `.agents/rules/ponytail.md` discipline. |
| `ultra` | COORDINATOR planning / Menno asks for opinion | Push back on unjustified scope before building. Never drop settled task ACs silently. |
| `off` | Opt out | Resume normal mode for the rest of this conversation. |

Note: Antigravity has no Claude Code lifecycle hooks or prompt band; levels apply to the active conversation only.
