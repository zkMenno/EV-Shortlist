# Roadmap — EV Finder

Where this project is going. The full plan, with phase gates and durations, lives in section 16 of the Master spec v2 (linked in DECISIONS.md). This file tracks the engineering side and keeps ideas from leaking into code.

**Scope guard:** every feature is **Core** (phases 0–2, the first complete version), **Next** (phases 3–5, once the data or users exist) or **Later** (parked until there's demand and revenue). Adding a Core item means removing one.

**Statuses:** `active` · `idea` · `parked` · `decided` (see DECISIONS.md)

---

## Launch — public go/no-go `status: active` (updated 2026-11-29)

Staging (`staging.evshortlist.com`) runs data release 6 in all 7 launch countries (NL BE DE FR ES IT UK, Decision 091), English only (Decision 082). Scope: docs/spec/launch-scope.md (Decision 051).

- [x] A-37 must-fixes: T-138 hero ranks on known must-haves (Decision 092), T-139 citations, T-172 UK prices (Decisions 091, 093), T-173 price coverage (gate: ≥ 80 % of the top 30 × 7 countries)
- [x] Hero never shows fewer than 5 cars: closest cars with what they miss (T-180, Decision 094)
- [x] Popular cars' figures filled from cited maker sources (T-178, release 6)
- [x] Parked features off (T-174), /learn launch guides only (T-176), NL monthly estimate (T-177)
- [x] Hero wizard 2+2+1 (T-183, #270)
- [x] Data release 7: Phase A data cleanliness (#275)
- [ ] Hero distance question (T-185, #280, running)
- [ ] Menno approves the 3 launch guides (banners stay until then)
- [ ] QA re-check of A-37 M1–M4 → go/no-go (next)
- [ ] Before public launch: T-175 car-page provenance, T-179, T-181 data follow-ups
- [ ] Production cut-over (domain, prod route, robots open) — Menno's step, after the go

## Phase 0 — Foundations `status: active` (code done; backups, permissions and business items open; checked 2026-11-29)

Repo and infrastructure:
- [x] GitHub repo, licences, agent scaffold, CI skeleton, issue templates
- [x] Monorepo skeleton: `apps/web`, `pipeline`, `packages/schema`, `infra`, each with a nested `AGENTS.md`
- [x] Deploy on the AppInfra server: staging, Caddy route, `/health` (Decision 006; no database in use at launch, Decision 008)
- [ ] **Backups** (AppInfra #93): before live, or before staging gets real users, AppInfra adds EV's data to the nightly backup + off-site copy.
  - Not needed yet (checked 2026-11-17): at launch EV stores nothing that can't be rebuilt. The catalogue is release files (git + GitHub Releases), the web containers are read-only, no database is in use (Decision 008), and `/srv/ev/data` holds only pipeline working files rebuilt from git and object storage.
  - Trigger: the first data only the server holds (the `ev` Postgres database getting real rows, e.g. accounts, favourites or alerts, all after launch; uploaded files; or real users on staging). Then open an AppInfra issue, label `handoff`, "From: EV Shortlist: add EV data to the nightly backup".
  - Privacy page (when EV gets one): backup copies are kept at most 32 days (AppInfra README, "How long backups are kept").
- [x] CI builds arm64 images and deploys staging (`images.yml`)
- [ ] Preview deploys per branch (not needed for launch)

Data:
- [x] JSON Schema for Make → Model → Generation → Variant → Market variant → Fact
- [x] Pipeline: OpenEV import, merge, validate, numbered releases (6 so far) with QA gates
- [ ] Bjørn Nyland sheet import: waiting for his permission (`data/sources.yaml` `nyland`)
- [x] Real-range fallback model and back-test report (T-032/T-033)
- [x] Generations for the top popular models, hand-checked; long tail after launch
- [x] Country config for the 7 launch countries; UI strings English only at launch (Decision 082)

App:
- [ ] Staff area v0: review queue (read-only, `apps/web/src/app/staff/review`) done; vehicle editor not built (after launch)

Non-code (Menno):
- [x] Working name EV Shortlist (Decision 018; final brand still open); evshortlist.com in use for staging
- [ ] Permission emails: Bjørn Nyland, NAF/Motor, Spritmonitor, EV Database
- [ ] Open-data coverage check for the full catalogue (~1,500 variants, incl. pre-2020)
- [ ] Affiliate programmes and pre-filled search URLs per launch country (Q-028)
- [ ] Book a legal check on automated price sampling (layer 3)
- [ ] Draft partner pitch: Autonex, Adevinta, Vend, OLX Group

## Phases 1–2 — Core product `status: active` (launch subset built; rest after launch)

Explore table, generation pages, compare tray, rankings, "See listings" links, light accounts. See spec §2–9.

Also Core: charging buildout (link-outs, /learn "Charging in 2026", country pages) and bidirectional charging + plugs (phase 1: schema, EU plug data, "buying a wallbox from 2027" learn section; phase 2: V2H/V2G filters, caveat badges, model-page "Power out" block). See docs/spec/bidirectional-and-connectors.md, Decision 011.

## Phases 3–5 — Next `status: idea`

Listing feeds, price bands, Gem Score, alerts, battery-health context, PHEVs with 80 km+ electric range, US and Australia (incl. CCS1/NACS ports per model year and the Supercharger filter, T-022), then the rest of Europe.

## Parking lot `status: parked`

- Owner range logs and reviews
- TCO, import-cost and range-simulator tools
- Paid B2B API and widgets
- Vans
- China market
- Catalogue long tail: rare models, ~900–1,200 variants in total (R-41 task 5; WS0 2026-11-18: after launch)

## Decided

- **Agent scaffold and workflow** → Decision 001
- **Public repo, AGPL + CC BY** → Decision 002
- **Lean monolith + pipeline** → Decision 003, hosting → Decision 006
- **Secrets and sampling config out of repo** → Decision 004

<!-- Agentic Scaffold v0.5.0 | https://github.com/montymerlin/agentic-scaffold-plugin -->
