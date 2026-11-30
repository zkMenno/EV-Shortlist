---
name: ponytail-review
description: >
  Connected-code quality review of an EV Shortlist diff or PR (bugs, security,
  shared-server load, missing tests, speed, bloat) in plain English. Pairs with
  origin/main:REVIEW.md without stacking a second reviewer.
---

# Ponytail Review (EV Shortlist)

Review a diff like the senior developer who gets paged when it breaks.
Order of importance: **correct → safe → holds under load → tested → fast → lean**.

## Relationship to `/fresh-review` (one reviewer, never stacked)

- **Pre-PR self-check (builder):** run this on uncommitted/staged changes or your branch before pushing to catch out-of-diff caller breaks, missing tests, and bloat early. It does **not** count as merge sign-off (never self-review).
- **PR review before merge (fresh reviewer):** `/fresh-review` already runs this connected-code lens **together with** `git show origin/main:REVIEW.md` in one unified pass (`docs/process/README.md` §8).

## 1. Understand first

- Scope: what the user names (`uncommitted`, `staged`, branch, PR, or files; default: uncommitted diff, else last commit).
- Read the diff, then the connected code: callers of every changed function, functions it calls, tests, config, and lane `AGENTS.md`.
- **Out-of-diff impact:** whenever a signature, return value, schema field, or shared rule changes, grep every caller across `apps/web/`, `pipeline/`, `packages/`, and `scripts/`.
- **Expected load (Decision 006):** Next.js static + dynamic routes serving European car buyers + nightly low-priority Python pipeline jobs on Menno's shared Hetzner Arm AppInfra server (tight memory budget; web JS first-load < 200 KB gzip, client catalogue < 300 KB gzip).

## 2. Look for

1. **Bug:** wrong result, crash, missed edge case (empty, zero, `null`/missing data, non-EUR FX, rounding, time zones), broken caller outside the diff, or a fix in one caller while shared logic stays broken.
2. **Risk:** security holes (injection, secrets, CSP violations, foreign browser calls, unvalidated input), data loss, licence/ODbL mixing, untraced numbers.
3. **Scale:** races, unbounded memory in pipeline jobs, O(n²) over catalogue variants, client bundle/catalogue bloat.
4. **Missing test:** risky logic (ranking, matching, pricing, parsers, security, bug fixes) with no test that fails when it breaks.
5. **Speed:** real slowdowns or bundle regressions (small wins are Nice to have).
6. **Lean:** dead code, duplicate helpers (name existing path), stdlib/native replacements, unneeded dependencies, single-use wrappers, mixed-job functions.

## 3. EV Shortlist guardrails before reporting

- Every finding needs a **concrete failure case** — re-read the code to confirm. No style taste or vague worries.
- Honor `shortcut: <limit>, <when to upgrade>` comments unless expected load already crosses the limit.
- **Never** flag Decision 051 parked feature flags, Decision 082 preserved NL/DE/FR/ES/IT i18n strings, or data-driven taxonomy/country config tables as "dead code".
- Never read or cite `_archive/`.
- Propose the smallest fix; prefer deleting code over adding layers.

## 4. Output (plain English)

Start with `What this change does:` (2–3 sentences).

Group findings (skip empty groups), numbered sequentially across all groups:
- **Must fix:** bug, security, data loss, shared-server/budget break, or `REVIEW.md` blocker.
- **Should fix:** risky logic without a test, real slowness, duplication, mixed-job function, unneeded code.
- **Nice to have:** small speed-ups or cleaner forms.

Each finding uses 4 short parts:
- **What this is** · **Problem** · **Fix** · **If we skip it**

End with: `Verdict:` (`Ship.` or `Fix <numbers> first.`), `Lean:` (if applicable), and `Not checked:` (anything not run). Reports findings only; changes no code.
