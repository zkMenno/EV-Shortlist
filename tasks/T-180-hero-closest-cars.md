# T-180 Hero: show the closest cars when fewer than 5 pass (Decision 094)
Role: builder   Lane: WS2 (apps/web/src/lib/shortlist.ts, hero results components, i18n)   Wave: launch (must-fix before the QA re-check)
Status: review (batch T-180 + T-182, Claude https://claude.ai/code/session_01JuyZETTiFt4BpPyWwHkRg3, 2026-11-29; Menno chose this chat over the Antigravity row)

## Goal
A road-tripper at €15k sees honest near-misses instead of an empty list.

## Acceptance criteria
- [ ] When fewer than 5 cars pass the active must-haves, fill up to 5 with the nearest misses in a separate "Closest at your budget" group below the passing cars; passing cars always rank first.
- [ ] Each closest car says which must-have it misses and by how much (e.g. "boot 330 l, you asked 380 l"), or "not known yet" for an unknown figure (Decision 092); nearest = fewest misses, then smallest relative shortfall (document the formula in shortlist.ts).
- [ ] The left-out note from T-138 still counts the rest.
- [ ] English (EN + EN-GB) only at launch (Decision 082, REVIEW D6): put new strings in the English catalogue; other languages fill in after launch. 360/1280 px light + dark (+ ~6 % wider letters), axe clean, keyboard.
- [ ] Unit tests (0, 3 and ≥ 5 passing; unknown vs known miss); hero e2e; staging walk after deploy: road-tripper and kerbside at €/£15k and 35k in all 7 countries show ≥ 5 cards (passing or marked closest).
- [ ] Fresh review in its own worktree; `Verified:` on every commit.

## Inputs
Decisions 065, 092, 094; T-138 (#251); T-173 notes (release 5 walk numbers); `data/editorial/shortlist_rules.yaml`.

## Out of scope
Changing the must-have thresholds; data fills (T-178).

## Handoff notes
- 2026-11-29 (Claude batch): `rankHero` returns `closest` (≤ SHORTLIST_N − picks). Candidates: priced, within budget, scored, passing the visitor's own filters, failing or unknown on ≥ 1 active preset; one per model (its nearest version); models with a passing version never appear. Order: not gate-ruled-out first, then fewest misses, then smallest sum of relative shortfalls (unknown = 1), then release score (`shortfall()` doc comment).
- Judgement call (reversible): gate-ruled-out cars may be closest, after every ungated one. Release 5 NL road-tripper €15k: 27 priced near-miss variants, 20 of them gated (DC < 100 km/20 min or range floor, the same fields as the must-haves); without them only 3 models → 1 + 3 cards. With them: 1 + 4.
- The T-138 note now counts only cars not shown as closest; `ruledOutByGate`/`overBudget` counters unchanged (preset-failing cars still aren't counted there).
- UI: `ClosestCard` in Hero.tsx, own group `hero-closest` after "no price" rows and before the left-out notes; cards `hero-closest-card` (not `hero-card`, so T-138/T-152 e2e keep counting passing cars only). Phone layout `.evs-lrow--closest` in globals.css (no rank column).
- Strings: English + draft NL/DE/FR/ES/IT (English only is served, Decision 082).
- Pre-existing, not fixed: NL road-tripper €15k's one passing card is an unpriced `lotus-eletre-gen1-base` fill-in (T-152 can't rule it out: no price anywhere for it or its segment). Flagged in INBOX.

## Review
- Fresh subagent review (own worktree), 2026-11-29: round 1 PASS WITH NITS on 012c33b (S1 ruled-out cards don't say so, S2 loosened T-138 test, N1–N3) https://github.com/zkMenno/EV-Shortlist/pull/266#issuecomment-7248401451 · round 2 FAIL on dd04baf (M1: the road-trip floor sentence said "real range" though the gate runs on winter range) https://github.com/zkMenno/EV-Shortlist/pull/266#issuecomment-7248776959 · round 3 **PASS WITH NITS** on 23add1d: R0–R3, D6, D8, D10 pass https://github.com/zkMenno/EV-Shortlist/pull/266#issuecomment-7248923667. Open nits: N4 no e2e for the `ruledOutAny` fallback; N5 (pre-existing) Suggested-sort reasons end with a stray ";". Pre-existing for WS1/WS3: P1 Leaf e+ 62 (DC 93 km/20 min) not gated by dc-not-terrible; P2 Zoe/Spring 45 DC shown "not known" (no DC / optional DC); P3 unpriced Lotus Eletre fill-in at NL €15k.
