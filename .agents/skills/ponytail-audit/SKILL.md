---
name: ponytail-audit
description: >
  Whole-repo or lane quality audit for EV Shortlist: bugs, security, AppInfra
  shared-server load risks, missing tests, slow paths, and bloat. Ranked in
  plain English; ready to feed audits/A-xx-slug.md. Changes no code.
---

# Ponytail Audit (EV Shortlist)

Audit EV Shortlist (or a named lane such as `apps/web`, `pipeline`, `packages/schema`, `infra`, `scripts`) like the senior developer who gets paged when it breaks.
Order of importance: **correct → safe → holds under load → tested → fast → lean**.

## 1. Map first

- Scope: the named lane/folder, or the whole repo if none is named. **Never read, search, or cite `_archive/`** unless Menno asks.
- Read root `AGENTS.md`, lane `AGENTS.md`, `DECISIONS.md` (relevant decisions), deploy/build config (`infra/`, `.github/workflows/`), dependency manifests, entry points (routes, pipeline CLI/stages, scripts), and tests.
- **Expected load (Decision 006):** Next.js 16 on Menno's shared Hetzner Arm AppInfra server (200 KB gzip JS budget, 300 KB gzip client catalogue budget) + nightly low-priority Python pipeline jobs in tight memory limits. State this explicitly.
- Trace high-stakes flows end to end: hero shortlist & pricing (`apps/web/src/lib/shortlist.ts`, `finance.ts`), data matching/merge/derive/release (`pipeline/ev_pipeline/`), provenance & licences, CSP & security boundaries. On a full-repo audit, go deep where mistakes cost the most and state what you did not read.

## 2. Look for

1. **Bug:** wrong results, crashes, edge cases (missing facts, non-EUR FX, rounding, time zones), callers disagreeing with return values, or one rule implemented differently in web vs pipeline (Decision 065 / G-36).
2. **Risk:** security holes (CSP, foreign browser requests, SSRF bypassing `net.safe_client`, secrets), data loss, licence/ODbL leaks, untraced numbers.
3. **Scale:** races, unbounded memory in pipeline jobs, O(n²) over variants, bundle/catalogue budget pressure.
4. **Missing test:** risky logic (ranking, matching, pricing, licence parsers, data writes) without a regression test.
5. **Speed:** real slowdowns in page render, build, or pipeline refresh.
6. **Lean:** dead code (grep whole repo incl. tests, fixtures, config, dynamic refs first), duplicate helpers, stdlib/native replacements, unneeded dependencies, single-use wrappers, mixed-job functions.

## 3. EV Shortlist guardrails

- Every finding needs a **concrete case**, re-verified against the code.
- Honor `shortcut: <limit>, <when to upgrade>` comments unless real load crosses the limit.
- **Never** flag Decision 051 parked feature flags, Decision 082 preserved NL/DE/FR/ES/IT strings, or data-driven config/taxonomies as dead code.
- Propose the smallest fix; prefer deletion over new layers.

## 4. Output (plain English)

Start with `What this repo/lane does:` (2–3 sentences) and the load assumed.

List up to 20 ranked findings across **Must fix**, **Should fix**, and **Nice to have** (skip empty groups, numbered across all groups; note how many minor ones were omitted if >20). Each finding has:
- **What this is** · **Problem** · **Fix** · **If we skip it** (plus owning lane: WS0/WS1/WS2/WS3/WS4 when helpful).

End with: `Verdict:` (healthy or what to fix first), `Lean:` (`-<N> lines, -<M> dependencies possible`), and `Not checked:`.

One-shot report; changes no code (only write `audits/A-xx-slug.md` when explicitly asked by QA/COORDINATOR).
