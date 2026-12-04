// URL state of the hero (T-080). The country is the path; the picker answers, budget, new/used and
// the presets the visitor removed have their own short params; the refine filters are Explore's
// own filters and params (src/lib/state.ts), so a shared hero link opens the same table below.
import {
  AREAS,
  asksTrips,
  CHARGES,
  CONDITIONS,
  DAILY_TRIP_KM,
  EMPTY_ANSWERS,
  MAX_TRIP_KM,
  PRESET_FIELDS,
  tripNeedKm,
  ROLES,
  TRIPS,
  type Answers,
  type Condition,
  type PresetField,
} from "./shortlist";
import { defaultFilters, EXPLORE_PARAM_KEYS, fromSearchParams, toSearchParams, defaultState, type ExploreFilters } from "./state";

/**
 * T-132: the hero asks one question at a time. The order is fixed. "results" is the top 10. The step
 * is in the URL (`q`), so the back button goes to the previous question and a shared link opens the
 * same screen.
 *
 * T-183 (Menno 2026-11-29: "3 steps, but some steps have 3–4 questions"): two questions per stop.
 * Stop 1 "Where" = country + where you live; stop 2 "Your driving" = what the car is for + charging;
 * stop 3 = budget. "use" asks car role and long trips in one tap: only the three profiles they pick
 * differ (shortlist_rules.yaml pickers), so the answers, URL params and scores are unchanged.
 */
export const HERO_STEPS = ["country", "area", "use", "charge", "budget", "results"] as const;
export type HeroStep = (typeof HERO_STEPS)[number];
/** The driving questions (progress road stop 2). */
export const DRIVING_STEPS = ["use", "charge"] as const satisfies readonly HeroStep[];
/** The questions at the first stop, after the country. */
export const WHERE_STEPS = ["area"] as const satisfies readonly HeroStep[];
/** Old step ids in shared links (before T-183) → today's step. */
const LEGACY_STEPS: Record<string, HeroStep> = { role: "use", trips: "use" };

/** One tap for car role + long trips (T-183). Each answer picks one base profile. */
export const CAR_USES = ["trips", "daily", "second"] as const;
export type CarUse = (typeof CAR_USES)[number];

/** The use answer the role + trips answers mean (null until both are known). */
export function carUseOf(a: Answers): CarUse | null {
  if (a.role === "second") return "second";
  if (a.role === null || a.trips === null) return null;
  return a.trips === "never" ? "daily" : "trips";
}

/** Role + trips for a use answer. A visitor's own role (only/main) is kept; it doesn't change the profile. */
export function answersForCarUse(u: CarUse, a: Answers): Pick<Answers, "role" | "trips"> {
  if (u === "second") return { role: "second", trips: null };
  const role = a.role === "only" || a.role === "main" ? a.role : "main";
  if (u === "daily") return { role, trips: "never" };
  // Keep a more precise old answer (monthly, often) when it already means road trips.
  return { role, trips: a.trips && a.trips !== "never" ? a.trips : "few_a_year" };
}

/**
 * T-185 (Menno 2026-11-29): the "use" question asks the furthest place the visitor wants to reach
 * without charging, one way or there and back. That distance picks the profile (beyond what the
 * daily driver covers = road trips) and sets a real-range must-have; "a second car" stays one tick.
 */
export function answersForTrip(t: { km: number | null; back: boolean; second: boolean }, a: Answers): Pick<Answers, "role" | "trips" | "km" | "back"> {
  // Round first: 0.2 km is no distance (review S2).
  const r = t.km !== null && Number.isFinite(t.km) ? Math.round(t.km) : 0;
  const km = r > 0 ? Math.min(r, MAX_TRIP_KM) : null;
  if (t.second) return { role: "second", trips: null, km, back: t.back };
  const role = a.role === "only" || a.role === "main" ? a.role : "main";
  const need = tripNeedKm({ km, back: t.back });
  if (need === null || need <= DAILY_TRIP_KM) return { role, trips: "never", km, back: t.back };
  // Keep a more precise old answer (monthly, often) when it already means road trips.
  return { role, trips: a.trips && a.trips !== "never" ? a.trips : "few_a_year", km, back: t.back };
}

/** Is this question answered? */
export function answered(step: HeroStep, a: Answers): boolean {
  if (step === "use") return carUseOf(a) !== null;
  if (step === "charge" || step === "area") return a[step] !== null;
  return true;
}

export const HERO_SORTS = ["match", "price", "winter", "dc"] as const;
export type HeroSort = (typeof HERO_SORTS)[number];

export interface HeroState {
  /** Explicit step from the URL; null = work it out from the answers (heroStep). */
  step: HeroStep | null;
  answers: Answers;
  budget: number | null;
  cond: Condition;
  presetsOff: PresetField[];
  filters: ExploreFilters;
  /** T-191: Finder sort order (default "match" = release shortlist score). */
  sort?: HeroSort;
}

export const HERO_PARAM_KEYS = ["q", "role", "trips", "km", "back", "winter", "charge", "area", "k8", "budget", "cond", "pxoff", "hsort"] as const;

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

function get(src: ParamSource, key: string): string | undefined {
  if (src instanceof URLSearchParams) return src.get(key) ?? undefined;
  const v = src[key];
  return Array.isArray(v) ? v[0] : v;
}

function oneOf<T extends string>(all: readonly T[], v: string | undefined): T | null {
  return v !== undefined && (all as readonly string[]).includes(v) ? (v as T) : null;
}

/** Highest budget we accept from a URL (anything above is treated as "no budget"). */
export const BUDGET_MAX = 500_000;

export interface BudgetRange {
  min: number;
  max: number;
  mid: number;
  quick: readonly [number, number, number, number];
  noCapLabelK: number;
  defaultBudget: { EUR: number; GBP: number };
}

/** T-194: Used EV budget controls — quick picks 10k, 15k, 20k, 25k, 30k+ and slider 10k–60k+ (no cap). */
export const USED_BUDGET_RANGE: BudgetRange = {
  min: 10_000,
  max: 60_000,
  mid: 35_000,
  quick: [10_000, 15_000, 20_000, 25_000],
  noCapLabelK: 30,
  defaultBudget: { EUR: 25_000, GBP: 20_000 },
};

/** T-194: New EV budget controls — quick picks 25k, 35k, 45k, 55k, 65k+ and slider 20k–100k+ (no cap). */
export const NEW_BUDGET_RANGE: BudgetRange = {
  min: 20_000,
  max: 100_000,
  mid: 60_000,
  quick: [25_000, 35_000, 45_000, 55_000],
  noCapLabelK: 65,
  defaultBudget: { EUR: 40_000, GBP: 35_000 },
};

/** Budget slider and quick-pick range for the active condition (T-194). */
export function budgetRangeFor(cond: Condition): BudgetRange {
  return cond === "new" ? NEW_BUDGET_RANGE : USED_BUDGET_RANGE;
}

/**
 * Adjust the visitor's budget when switching between Used and New (T-194):
 * - No cap (`null`) stays `null`.
 * - Switching to New: bump budgets <= 25k (e.g. default €25k -> €40k, £20k -> £35k); keep budgets already > 25k.
 * - Switching to Used: budgets >= 60k become no cap (`null`); smaller budgets stay as-is.
 */
export function adjustBudgetForCondition(budget: number | null, nextCond: Condition, currency: "EUR" | "GBP"): number | null {
  if (budget === null) return null;
  if (nextCond === "new") return budget <= 25_000 ? NEW_BUDGET_RANGE.defaultBudget[currency] : budget;
  return budget >= USED_BUDGET_RANGE.max ? null : budget;
}

export function defaultHeroState(): HeroState {
  return { step: null, answers: { ...EMPTY_ANSWERS }, budget: null, cond: "used", presetsOff: [], filters: defaultFilters(), sort: "match" };
}

/**
 * T-191: Live-first default starting state so real cars render immediately on first paint
 * without forcing a blind 5-screen wizard. Used only when the visitor has not set URL params yet.
 */
export function liveDefaults(currency: "EUR" | "GBP"): { answers: Answers; budget: number } {
  return {
    answers: {
      role: "main",
      trips: "few_a_year",
      charge: "home",
      area: "town",
      keep8: false,
      km: 250,
      back: false,
      strictWinter: false,
    },
    budget: USED_BUDGET_RANGE.defaultBudget[currency],
  };
}

/** Whether the URL explicitly carries any Finder answer or filter. */
export function hasExplicitHeroInput(s: HeroState): boolean {
  const a = s.answers;
  return (
    a.role !== null ||
    a.trips !== null ||
    a.charge !== null ||
    a.area !== null ||
    a.km !== null ||
    Boolean(a.strictWinter) ||
    s.budget !== null ||
    s.cond !== "used" ||
    s.presetsOff.length > 0
  );
}

/** Effective answers + budget for live ranking (fills in liveDefaults when URL has no explicit answers). */
export function effectiveHero(s: HeroState, currency: "EUR" | "GBP"): { answers: Answers; budget: number | null } {
  if (hasExplicitHeroInput(s)) {
    const a = { ...s.answers };
    // Ensure a complete profile even for partial URLs like ?km=300&budget=25000
    if (a.role === null) a.role = "main";
    if (a.role !== "second" && a.trips === null) {
      const need = tripNeedKm(a);
      a.trips = need !== null && need <= DAILY_TRIP_KM ? "never" : "few_a_year";
    }
    if (a.charge === null) a.charge = "home";
    if (a.area === null) a.area = "town";
    return { answers: a, budget: s.budget };
  }
  return liveDefaults(currency);
}

/** Parse; unknown or invalid values are dropped, never thrown. */
export function heroFromSearchParams(src: ParamSource): HeroState {
  const s = defaultHeroState();
  const q = get(src, "q");
  s.step = oneOf(HERO_STEPS, q) ?? (q !== undefined ? (LEGACY_STEPS[q] ?? null) : null);
  const strictWinter = get(src, "winter") === "1";
  s.answers = {
    role: oneOf(ROLES, get(src, "role")),
    trips: oneOf(TRIPS, get(src, "trips")),
    charge: oneOf(CHARGES, get(src, "charge")),
    area: oneOf(AREAS, get(src, "area")),
    keep8: get(src, "k8") === "1",
    km: null,
    back: get(src, "back") === "1",
    strictWinter,
  };
  const km = Number(get(src, "km"));
  if (get(src, "km") && Number.isFinite(km) && Math.round(km) > 0) s.answers.km = Math.min(Math.round(km), MAX_TRIP_KM);
  if (s.answers.km === null) s.answers.back = false;
  const b = Number(get(src, "budget"));
  s.budget = get(src, "budget") && Number.isFinite(b) && b > 0 && b <= BUDGET_MAX ? Math.round(b) : null;
  s.cond = oneOf(CONDITIONS, get(src, "cond")) ?? "used";
  s.sort = oneOf(HERO_SORTS, get(src, "hsort")) ?? "match";
  s.presetsOff = (get(src, "pxoff") ?? "")
    .split(",")
    .filter((x): x is PresetField => (PRESET_FIELDS as readonly string[]).includes(x))
    .filter((x, i, a) => a.indexOf(x) === i)
    .sort();
  s.filters = fromSearchParams(src).filters;
  // Decision 101: &winter=1 is the Hero's strict-winter toggle, not Explore's 1 km winterMin filter.
  if (strictWinter && s.filters.winterMin === 1) s.filters.winterMin = null;
  // Trip fit is parked (Decision 051); the hero never carries it.
  s.filters.tripFit = false;
  return s;
}

/** The hero's own params, defaults omitted. */
export function heroOwnParams(s: HeroState): URLSearchParams {
  const p = new URLSearchParams();
  const a = s.answers;
  if (s.step && s.step !== "results") p.set("q", s.step);
  if (a.role) p.set("role", a.role);
  if (a.trips && a.role !== "second") p.set("trips", a.trips);
  if (a.charge) p.set("charge", a.charge);
  if (a.area) p.set("area", a.area);
  if (a.km !== null) p.set("km", String(a.km));
  if (a.km !== null && a.back) p.set("back", "1");
  if (a.strictWinter) p.set("winter", "1");
  if (a.keep8) p.set("k8", "1");
  if (s.budget !== null) p.set("budget", String(s.budget));
  if (s.cond !== "used") p.set("cond", s.cond);
  if (s.sort && s.sort !== "match") p.set("hsort", s.sort);
  if (s.presetsOff.length) p.set("pxoff", [...s.presetsOff].sort().join(","));
  return p;
}

/** Hero params + the refine filters as Explore writes them. */
export function heroToSearchParams(s: HeroState): URLSearchParams {
  const p = heroOwnParams(s);
  toSearchParams({ ...defaultState(), filters: s.filters }).forEach((v, k) => {
    if (k === "winter" && s.answers.strictWinter) return;
    p.set(k, v);
  });
  return p;
}

/**
 * Merge into an existing URL: hero keys and filter keys are replaced, Explore's view/sort/level
 * and anything else stay as they are.
 */
export function mergeHeroIntoUrl(href: string, s: HeroState): string {
  const url = new URL(href);
  const filterKeys = EXPLORE_PARAM_KEYS.filter((k) => !["sort", "view", "level", "pay"].includes(k));
  for (const k of [...HERO_PARAM_KEYS, ...filterKeys]) url.searchParams.delete(k);
  heroToSearchParams(s).forEach((v, k) => url.searchParams.set(k, v));
  return url.pathname + url.search + url.hash;
}

// ── Steps (T-132, T-183) ────────────────────────────────────────────────────────────────────

/**
 * The screen to show. An explicit step wins. Without one: no answers → country; a full profile →
 * results (old shared links open the top 10); else the first unanswered question.
 */
export function heroStep(s: HeroState): HeroStep {
  const a = s.answers;
  const complete = a.role !== null && (!asksTrips(a) || a.trips !== null);
  if (s.step && (s.step !== "results" || complete)) return s.step;
  const any = a.role !== null || a.trips !== null || a.charge !== null || a.area !== null || s.budget !== null;
  if (!any) return "country";
  if (complete) return "results";
  const unanswered = [...WHERE_STEPS, ...DRIVING_STEPS].filter((st) => !answered(st, a));
  return unanswered[0] ?? "results";
}

/** The step after this one. */
export function nextStep(step: HeroStep): HeroStep {
  const i = HERO_STEPS.indexOf(step);
  return HERO_STEPS[Math.min(i + 1, HERO_STEPS.length - 1)] ?? "results";
}

/** The step before this one (country is first). */
export function prevStep(step: HeroStep): HeroStep {
  const i = HERO_STEPS.indexOf(step);
  return HERO_STEPS[Math.max(i - 1, 0)] ?? "country";
}

/** Progress road stop (0 where · 1 your driving · 2 budget · 3 shortlist). */
export function roadStop(step: HeroStep): 0 | 1 | 2 | 3 {
  if (step === "country" || step === "area") return 0;
  if (step === "budget") return 2;
  if (step === "results") return 3;
  return 1;
}

/** "question n of m" inside a stop with more than one question (null for budget and results). */
export function stopQuestion(step: HeroStep): { n: number; of: number } | null {
  for (const qs of [["country", ...WHERE_STEPS], DRIVING_STEPS] as readonly (readonly HeroStep[])[]) {
    const i = qs.indexOf(step);
    if (i >= 0) return { n: i + 1, of: qs.length };
  }
  return null;
}
