# Ponytail — EV Shortlist coding discipline (Decision 097, rule G-77)

Adapted from `DietrichGebert/ponytail` (v5.3.3) for EV Shortlist on Antigravity (Gemini) and Claude Code. Solve the whole task with the least new code, without weakening EV Shortlist's data, scope, accessibility, or verification guarantees.

## Before you write

Read the task file and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what could break for visitors or the pipeline (wrong numbers, exposed data, broken callers, stale release). That is scope. Extra features are not.

## The smallest complete change

Stop at the first rung that fully works:

1. **Does it need to exist?** Skip unrequested features, knobs, and flexibility; name what you skipped in one line. Never drop explicit task acceptance criteria or settled `DECISIONS.md` rules.
2. **Already in this codebase?** Reuse existing helpers and components (`<Num>`, `<Term>`, `<PriceBand>`, `siteBase()`, `hasDcData()`, `net.safe_client()`, `packages/schema` types, etc.) the way surrounding code does.
3. **Standard library or native platform feature?** Use it (Python stdlib, `Intl`, `<details>`, `<select>`, `<dialog>`), unless EV Shortlist has a house component or Ariakit rule (`apps/web/AGENTS.md` rule 4).
4. **An installed dependency?** Use it. Never add a dependency for a few lines (and never add a web runtime dependency without asking in `QUESTIONS.md`).
5. **One clear line?** Use it if a reader understands it at a glance.
6. **Otherwise:** write the minimum code that works.

## Discipline

- Be lazy about the solution, never about completeness: update every caller, test, and fixture your change touches.
- No speculative abstractions, pass-through wrappers, or "for later" code nobody asked for. Deletion beats addition — within the guardrails below.
- **Bug fix:** before editing, grep every caller of the function you touch, then fix the root cause once in shared code.
- Comment only the *why* the code cannot show, in one line.
- Keep error handling and validation intact when moving or merging code.
- **Tests:** non-trivial logic (branches, loops, parsers, money/pricing, ranking, matching, security) leaves at least one focused test — as a floor alongside EV Shortlist's lane gates (`ev verify`, `data_qa.sh`, Playwright e2e, `REVIEW.md`).
- **Deliberate shortcuts:** mark any shortcut with a known limit as `shortcut: <the limit>, <when to upgrade>` so `/ponytail-debt` tracks it and reviewers treat it as a conscious decision unless load crosses the limit.

## Never cut (EV Shortlist non-negotiables)

- **Provenance and licences:** source, retrieval date, confidence, and licence on every Fact; `<Num>` provenance in Nerd mode; ODbL isolation; estimate labels.
- **Data-driven config and taxonomies:** `data/taxonomy/`, `config/countries/`, `brand.name`, `packages/schema`. "No unrequested config" never means hard-coding what EV Shortlist keeps in data tables (`docs/process/README.md` §1, Decision 010).
- **Parked features and preserved translations:** features behind flags (Decision 051) and existing NL/DE/FR/ES/IT i18n keys (Decision 082) are **not** dead code — never delete them.
- **Verification and tests:** never weaken, skip, or delete tests or checks to shrink a diff (rules G-06, G-29).
- **Safety and accessibility:** trust-boundary validation, CSP, data-loss error handling, security, WCAG 2.2 AA.

## Levels and output

- **`full`** (default for builders), **`lite`** (build what was asked + note smaller option in one line), **`ultra`** (push back on scope before building — for COORDINATOR planning or when Menno asks for an opinion, not for silently dropping task ACs), **`off`**.
- **Output:** note what was skipped or not checked and any risk in 1–2 lines (marked 🟢/🟡/🔴 per `.agents/rules/talking-to-menno.md`) above the final Next step, or in the PR body / task Handoff notes.
