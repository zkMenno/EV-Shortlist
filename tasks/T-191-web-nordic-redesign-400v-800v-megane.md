# T-191 Nordic Automotive Editorial web redesign, live 3-step UX, 400V/800V filter & Mégane range fix
Role: builder   Lane: WS2 (`apps/web/`, `docs/design/`)   Wave: launch (pre-public redesign, Menno 2026-12-01)
Status: todo

## Goal
Replace the current utility/cartoon look and 5-screen blind wizard with a sharp **Nordic Automotive Editorial** design and intuitive live-updating 3-step UX (Decision 099), add a **400V vs 800V** battery architecture filter, fix the **France + 300 km + €25k Renault Mégane E-Tech EV60** miss (Decision 101), and give car detail pages a studio hero photo and clean progressive provenance disclosure.

## Acceptance criteria
- [ ] **Design system overhaul (`docs/design/tokens.json` → `tokens.generated.css`, `apps/web/src/app/globals.css`, `fonts.ts`):**
  - Remove the cartoon illustrations (winding green road/windmills, highway signs, canal houses), textured pale-blue wallpaper, and yellow highlighter box around the top 5 shortlist rows.
  - Adopt the **Nordic Automotive Editorial** palette & typography: warm alabaster (`#F5F4F0`) / pure white (`#FFFFFF`) light mode and deep obsidian graphite (`#0E1013` / `#16191F`) dark mode, hairline borders, crisp geometric grotesk display + body typography (`Inter` / neo-grotesk with tight `-0.03em` display tracking and `tabular-nums`), single high-contrast cobalt accent (`#1456D1` / `#5B9BFF`) + emerald for verified metrics.
  - Zero forbidden clichés (no purple-on-dark, no glowing neon borders, no gradient headline text, no pulsing pills).
- [ ] **Live 3-step split-screen Finder (`apps/web/src/components/Hero.tsx` & shortlist components):**
  - Replace the 5-screen blind questionnaire with a **true 3-step live split-screen** on desktop (compact sticky 3-step bar on 360 px mobile) where the shortlist updates live as the visitor adjusts:
    1. **Country & Budget** (currency auto-switches `€`/`£`; slider + quick pills),
    2. **Furthest trip without charging** (slider + `One way` / `There & back` toggle + live range readout + optional *"Even in freezing winter"* strict toggle),
    3. **Charging & Architecture** (`Home wallbox` / `Street & public` + **`All` / `400V` / `800V`** battery architecture filter).
  - Keep URL state shareable (`?km=`, `&back=1`, `&budget=`, `&voltage=400v|800v`, `&winter=1`) and keep legacy profile/role URLs working.
- [ ] **Decision 101 — Fix France + 300 km + €25k Renault Mégane E-Tech EV60 miss (`apps/web/src/lib/shortlist.ts`):**
  - Hard distance filter uses **mild real range `≥ trip ÷ 0.9`** (rounded up to 10 km, so `300 km` → `340 km` instead of `420 km`), so `renault-megane-e-tech-gen1-ev60` (378 km mild, €20.7k–€26.4k FR) **appears cleanly** for France + 300 km + €25k.
  - When a matching car's winter (−10 °C) range is below the trip, display an honest pill (*"378 km mild · 1 short stop in winter"*); enable the strict winter-only cutoff only when the visitor toggles *"Even in freezing winter"*.
  - Add a permanent unit test + Playwright regression test pinning **France + 300 km + €25k includes Renault Mégane E-Tech EV60**.
- [ ] **400V vs 800V architecture filter (`Hero` + `/cars` `Explore.tsx`):**
  - Filter by `voltage_class_id` (`400v` / `800v`) in both the live Finder and `/cars` Explore sidebar, persisted in the URL (`&voltage=800v`), and display a subtle `800V` / `400V` badge on car cards and car pages.
- [ ] **Studio-framed car cards & zero metadata clutter:**
  - Full-bleed `16:10` car photo stage (ready for OEM pressroom photos from T-192) with discrete credit on hover/drawer — **never** a 3-line Wikimedia licence block or raw score formula above the car name.
  - Proportional horizontal metric bars (**Winter range**, **20-min DC**, **Boot**), bold price range, one plain-English verdict sentence, `Compare`, `See listings ↗`, and a **`Sources & licences`** slide-over drawer (or popover) that keeps every number 100% traceable without cluttering the card.
- [ ] **"Missing a car you like?" instant lookup + "Just outside your filters":**
  - Search box right in the Finder where typing *Renault Mégane* (or any of the 419 variants) immediately shows whether it's in the shortlist or the exact reason it was filtered out (budget / range / 400V-800V), with one click to adjust filters.
- [ ] **Car detail pages (`apps/web/src/app/[country]/[lang]/ev/**`):**
  - Add a full-width studio hero photo banner + 4 scannable KPI tiles (Winter range, 20-min DC, Usable battery + voltage architecture, Boot) above the clean spec table; keep the `Simple / Detailed / Nerd` (`?level=`) switch and clickable source provenance intact (T-175).
- [ ] **Guardrails & verification:**
  - Preserve Decision 051 parked feature flags and Decision 082 non-English i18n strings (G-77).
  - Update `apps/web/e2e/feature-map.yaml` (and unit/e2e tests; `Test-change:` in PR body if updating selectors/tests).
  - Full local lint, typecheck, Vitest, Playwright (own `E2E_PORT`, G-73), 360/1280 px light + dark + `+0.06em` wide letters (G-44), axe WCAG 2.2 AA 0 violations, perf budget `< 200 KB` JS / `< 300 KB` catalogue (G-69), fresh independent review in its own worktree (G-71), `sh scripts/merge_ready.sh <PR>` READY, `Verified:` on every commit.

## Inputs
Decisions 051, 065, 082, 095, 097, 099, 101; Menno feedback 2026-12-01; A-39 screenshots (`audits/A-39-screens/`); interactive redesign prototype (`ev_shortlist_redesign.html`).

## Out of scope
- Sourcing OEM pressroom photos (T-192, WS3+WS1).
- Backfilling `voltage_class_id` or EV Database data sanity check (T-193, WS3+WS1).

## Handoff notes

## Review
