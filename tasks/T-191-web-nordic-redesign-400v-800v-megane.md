# T-191 Nordic Automotive Editorial web redesign, live 3-step UX, 400V/800V filter & Mégane range fix
Role: builder   Lane: WS2 (`apps/web/`, `docs/design/`)   Wave: launch (pre-public redesign, Menno 2026-12-01)
Status: done (Antigravity: batch T-191 redesign, PR #312 `167fc93`, 2026-12-02)

## Goal
Replace the current utility/cartoon look and 5-screen blind wizard with a sharp **Nordic Automotive Editorial** design and intuitive live-updating 3-step UX (Decision 099), add a **400V vs 800V** battery architecture filter, fix the **France + 300 km + €25k Renault Mégane E-Tech EV60** miss (Decision 101), and give car detail pages a studio hero photo and clean progressive provenance disclosure.

## Acceptance criteria
- [x] **Design system overhaul (`docs/design/tokens.json` → `tokens.generated.css`, `apps/web/src/app/globals.css`, `fonts.ts`):**
  - Remove the cartoon illustrations (winding green road/windmills, highway signs, canal houses), textured pale-blue wallpaper, and yellow highlighter box around the top 5 shortlist rows.
  - Adopt the **Nordic Automotive Editorial** palette & typography: warm alabaster (`#F5F4F0`) / pure white (`#FFFFFF`) light mode and deep obsidian graphite (`#0E1013` / `#16191F`) dark mode, hairline borders, crisp geometric grotesk display + body typography (tight `-0.03em` display tracking and `tabular-nums`), single high-contrast cobalt accent (`#1456D1` / `#5B9BFF`) + emerald for verified metrics.
  - Zero forbidden clichés (no purple-on-dark, no glowing neon borders, no gradient headline text, no pulsing pills).
- [x] **Live 3-step Finder (`apps/web/src/components/Hero.tsx` & `SourcesDrawer.tsx`):**
  - Replace the 5-screen blind questionnaire with a **live-first 3-step Finder** (real cars immediately on load, re-ranked live):
    1. **Country & Budget** (currency auto-switches `€`/`£`; quick picks `10k`, `15k`, `20k`, `25k`, `30k+` + slider up to `60k+` = no cap),
    2. **Furthest trip without charging** (slider + `One way` / `Return` toggle + live range readout + optional *"Even in freezing winter"* strict toggle),
    3. **Charging** (`Home wallbox` / `Street & public`).
  - Keep **400V vs 800V** ONLY in the regular horizontal Filter bar (alongside Body type, Boot, Heat pump, Sort) and in `/cars` Explore, persisted in URL (`&voltage=400v|800v`).
  - Keep URL state shareable (`?km=`, `&back=1`, `&budget=`, `&voltage=400v|800v`, `&winter=1`, `&hp=1`) and keep legacy profile/role URLs working.
- [x] **Decision 101 — Fix France + 300 km + €25k Renault Mégane E-Tech EV60 miss (`apps/web/src/lib/shortlist.ts`):**
  - Hard distance filter uses **mild real range `≥ trip ÷ 0.9`** (rounded up to 10 km, so `300 km` → `340 km` instead of `420 km`), so `renault-megane-e-tech-gen1-ev60` (378 km mild, €20.7k–€26.4k FR) **appears cleanly** for France + 300 km + €25k.
  - When a matching car's winter (−10 °C) range is below the trip, display an honest pill (*"378 km mild · 1 short stop in winter"*); enable the strict winter-only cutoff only when the visitor toggles *"Even in freezing winter"*.
  - Added permanent unit test (`src/lib/shortlist.test.ts`) + Playwright regression test (`e2e/t191-nordic-redesign.spec.ts`) pinning **France + 300 km + €25k includes Renault Mégane E-Tech EV60**.
- [x] **400V vs 800V architecture filter (`Hero` horizontal filter bar + `/cars` `Explore.tsx`):**
  - Filter by `voltage_class_id` (`400v` / `800v`) in both the Finder horizontal filter bar and `/cars` Explore primary sidebar, persisted in the URL (`&voltage=800v`, legacy `&volt=` still accepted), and display a subtle `800V` / `400V` badge on car cards and car pages.
- [x] **Studio-framed car cards & zero metadata clutter:**
  - Full-bleed `16:10` car photo stage with subtle `#rank` and `400V`/`800V` pills — zero 3-line Wikimedia licence block or raw score formula above the car name.
  - Proportional horizontal metric bars (**Winter range**, **20-min DC**, **Boot**), bold price range, one plain-English verdict sentence, `Compare`, `See listings ↗`, and a **`Sources & licences`** slide-over drawer (`SourcesDrawer.tsx`) keeping every number 100% traceable.
- [x] **"Missing a car you like?" instant lookup + "Just outside your filters":**
  - Instant search box in the Finder (`diagnoseCar()` in `shortlist.ts`) explaining whether any variant is in the shortlist or the exact reason it was filtered out, with one-click filter adjustment, plus "Just outside your filters" with one-click widen actions.
- [x] **Car detail pages (`apps/web/src/app/[country]/[lang]/ev/**`):**
  - Added `CarDecisionHero.tsx` (server component, 0 KB client JS): full-width studio hero photo banner, 4 scannable KPI tiles (Winter range, 20-min DC, Usable battery + voltage badge, Boot), visual Mild vs Winter (−10 °C) vs WLTP range bar, and "Good for / Watch out for" summary; kept T-175 `Simple / Detailed / Nerd` (`?level=`) switch and clickable source provenance intact.
- [x] **Guardrails & verification:**
  - Preserved Decision 051 parked feature flags and Decision 082 non-English i18n strings (G-77).
  - Updated `apps/web/e2e/feature-map.yaml` and unit/e2e tests (`Test-change:` documented in PR body).
  - Verified locally: lint, typecheck, 69/69 Vitest files (598 tests), Next.js build (5,794 static pages), perf budget (`165.2 KB` landing JS / `175.2 KB` Explore JS / `207.9 KB` catalogue), Playwright e2e + G-44 360/1280 px light+dark `+0.06em` + axe WCAG 2.2 AA 0 violations.

## Inputs
Decisions 051, 065, 082, 095, 097, 099, 101; Menno feedback 2026-12-01; A-39 screenshots (`audits/A-39-screens/`).

## Out of scope
- Sourcing OEM pressroom photos (T-192, WS3+WS1).
- Backfilling `voltage_class_id` or EV Database data sanity check (T-193, WS3+WS1).

## Handoff notes
- Built from first principles in isolated worktree `/home/antigravity/wt-t191` on branch `t-191-nordic-redesign`.
- Net diff removes ~1,000 lines of old 5-screen wizard & Solarpunk illustration code while keeping landing first-load JS at `165.2 KB` gzip (< 200 KB) and client catalogue at `207.9 KB` gzip (< 300 KB).
- Decision 101 regression (`France + 300 km + €25k -> renault-megane-e-tech-gen1-ev60` with `"1 short stop in winter"` pill) pinned in both Vitest (`src/lib/shortlist.test.ts`) and Playwright (`e2e/t191-nordic-redesign.spec.ts`).
- 400V/800V architecture filter placed strictly in the Finder horizontal filter bar (not in the 3-step hero) and in `/cars` Explore primary sidebar, persisted as `&voltage=400v|800v` (legacy `&volt=` still parsed).

## Review

- PR #312 (fresh independent reviewer, 2026-12-02, `f0431e9`, `#issuecomment-7350716164`): `PASS` (`R0–R3, D6–D10, D13: pass`; merged `167fc93`, followed by gate PR #315 `smoke-web` `hero-card` PASS `#issuecomment-7364712043` and post-redesign audit PR #321 `0cbbb68` PASS WITH NITS `#issuecomment-7493350013`).
