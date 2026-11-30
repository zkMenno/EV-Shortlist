# GEMINI.md — EV Shortlist (Antigravity adapter)

Read `AGENTS.md` in full first. It is the canonical engineering rule set. Then `docs/process/README.md` (how we work). This file only translates the Claude-era mechanics in those docs to Antigravity. Where they conflict on *mechanics*, this file wins; on *rules and product*, AGENTS.md and docs/ win.

Project: a used-EV finder, a better EV Database. Owner: Menno, not a developer. He wants autonomy, few questions, plain language. Repo: github.com/zkMenno/EV-Shortlist.

## Translation table: Claude-era → Antigravity

| Docs say | In Antigravity, do |
|---|---|
| "Attach the repo with push access (`add_repo …`)" | Work in the local clone opened as the workspace. `git pull` main first. Push with Menno's normal GitHub auth (`gh` / git credentials). |
| "chat" / "session" | An Antigravity conversation (or an agent in Agent Manager). |
| Coordinator chat (WS0) | One named conversation, title starting `WS0 coordinator`. Start it with `/start-coordinator`. |
| Throwaway batch chat | A fresh conversation per batch. Start it with `/start-batch`. |
| Row in `CHATS.md` with a `claude.ai/code/session_…` link | Add a row with link `Antigravity: <conversation title>` and the date. Old claude.ai links are history. |
| "Popup, max 4, recommended option first" | Ask in the conversation: numbered options, max 4, recommended first, one plain sentence of why. Or a short entry in `QUESTIONS.md` if Menno is away. |
| "Fresh subagent review before merge" | A reviewer that has **not** seen the build: a new Antigravity agent/conversation running `/fresh-review <PR>`. Never self-review. |
| "After a push from a Claude session, start CI with `workflow_dispatch`" | Claude-proxy quirk. Normal pushes trigger CI. Only use `workflow_dispatch` if the PR head has no run. Rule R0 still holds: trust only the CI run on the PR head commit. |
| "Proxy blocks GraphQL / branch deletion" | No longer applies. You may delete merged branches yourself. |
| Publishing GitHub Release assets (`gh release upload`) | `uploads.github.com` returns HTTP 401 via the Antigravity VM proxy; publish data releases via `gh workflow run data-refresh.yml` (rule G-70), and fetch locally via `uv run ev release fetch latest --via-gh` (rule G-66). |
| Project doc `claude/brand-design-decisions.md` | `docs/design/brand-design-decisions.md` in the repo (added at migration). |
| claude.ai artifact links (design system, board, architecture) | Not reachable. Use `docs/design/` (tokens.json, components, assets) — it is the source of truth for code. |
| "Before a chat gets long … successor prompt" | Same idea: before context gets heavy, run `/handoff`. |
| Claude skills (unslop etc.) | Not available. For anything in Menno's name: plain, human writing, no filler; he approves before it is sent. |
| Ponytail Claude plugin (`hooks/`, `band`, persistent mode) | Antigravity does not run Claude lifecycle hooks or the prompt band. Use `.agents/rules/ponytail.md` (always-on discipline) and the four Antigravity skills in `.agents/skills/` (`/ponytail`, `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`; Decision 097). Levels (`lite`/`full`/`ultra`/`off`) apply to the active conversation only. |

## Always
- Decide, do, log (DECISIONS.md). Ask Menno only for: money over €50/month or €200 one-off; legal or licence risk; public or irreversible steps; anything sent in his name; scope.
- Reading public websites is pre-approved. Logins, forms, payments and posting need him. **Never scrape marketplaces.**
- Done = proven: evidence in the PR, `Verified: <how>` on every commit, fresh review before merge, `sh scripts/merge_ready.sh <pr>` says READY right before merging. Every miss becomes a check (docs/process/rules.md).
- Only tasks in **Launch** on BOARD.md get built (Decision 051). New ideas go to ROADMAP.md.
- Never read `_archive/` unless Menno asks. Retire files there with `git mv`, never delete.
- Never invent data. Flag licences and uncertainty.
- Antigravity "Review" / auto-run settings: terminal and browser actions for code, tests and public reading may run; anything touching accounts, payments, posting, DNS, AppInfra production or deleting data waits for Menno.

## Coding discipline (Ponytail — Decision 097, rule G-77)
See `.agents/rules/ponytail.md` (full ladder) and `.agents/skills/ponytail*/`.
- **Smallest complete change:** skip unrequested scope → reuse existing repo helper/component → stdlib/native platform → installed dep → one clear line → minimum code. On bug fixes, grep every caller first and fix the root cause once in shared code.
- **Shortcuts:** mark deliberate deferrals as `shortcut: <limit>, <when to upgrade>` (collected via `/ponytail-debt`).
- **Never cut:** provenance/licences, data-driven config/taxonomies (Decision 010), parked feature flags (Decision 051), preserved non-EN i18n keys (Decision 082), tests/gates (G-06/G-29), security/CSP, or WCAG 2.2 AA accessibility.
- **Single reviewer:** `/fresh-review` pairs `origin/main:REVIEW.md` with connected-code review in one pass; `/ponytail-review` is for pre-PR self-checks only (never self-merge).

## Talking to Menno
See `.agents/rules/talking-to-menno.md`.
