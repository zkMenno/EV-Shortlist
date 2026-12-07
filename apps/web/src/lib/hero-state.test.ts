// Hero URL state & live Finder defaults.
import { describe, expect, it } from "vitest";
import { adjustBudgetForCondition, answersForTrip, budgetRangeFor, defaultHeroState, effectiveHero, heroFromSearchParams, heroOwnParams, type HeroState } from "./hero-state";
import { EMPTY_ANSWERS, resolveProfile, type Answers } from "./shortlist";

const st = (answers: Partial<Answers>, extra: Partial<HeroState> = {}): HeroState => ({
  ...defaultHeroState(),
  answers: { ...EMPTY_ANSWERS, ...answers },
  ...extra,
});

describe("hero URL state & partial-URL defaults", () => {
  it("old step ids in links (q=role, q=trips) parse cleanly; q round-trips except results", () => {
    expect(heroFromSearchParams(new URLSearchParams("q=role")).step).toBe("use");
    expect(heroFromSearchParams(new URLSearchParams("q=trips&role=main")).step).toBe("use");
    expect(heroOwnParams(st({ role: "main" }, { step: "use" })).get("q")).toBe("use");
    expect(heroOwnParams(st({ role: "main", trips: "never" }, { step: "results" })).has("q")).toBe(false);
    expect(heroFromSearchParams(new URLSearchParams("q=budget")).step).toBe("budget");
    expect(heroFromSearchParams(new URLSearchParams("q=nonsense")).step).toBeNull();
  });

  it("partial URLs without km/trips (e.g. ?budget=25000 or ?cond=new) default km to 250 so slider and filter match", () => {
    const budgetOnly = effectiveHero(heroFromSearchParams(new URLSearchParams("budget=25000")), "EUR");
    expect(budgetOnly.budget).toBe(25000);
    expect(budgetOnly.answers.km).toBe(250);
    expect(budgetOnly.answers.trips).toBe("few_a_year");

    const newOnly = effectiveHero(heroFromSearchParams(new URLSearchParams("cond=new")), "EUR");
    expect(newOnly.answers.km).toBe(250);
    expect(newOnly.budget).toBeNull();

    // Explicit legacy profile URLs with trips set keep km=null so Hero displays "Any distance".
    const legacy = effectiveHero(heroFromSearchParams(new URLSearchParams("role=only&trips=monthly&charge=home")), "EUR");
    expect(legacy.answers.km).toBeNull();
  });

  it("strips Explore numeric winterMin filter on Hero (?winter=250 never silently filters Hero)", () => {
    const parsed = heroFromSearchParams(new URLSearchParams("winter=250"));
    expect(parsed.answers.strictWinter).toBe(false);
    expect(parsed.filters.winterMin).toBeNull();
  });
});

// T-185 (Menno 2026-11-29): "how far is the furthest place you want to reach without charging?"
describe("trip distance question (T-185)", () => {
  it("a short trip picks the daily driver, a long one the road tripper", () => {
    expect(answersForTrip({ km: 60, back: false, second: false }, EMPTY_ANSWERS)).toEqual({ role: "main", trips: "never", km: 60, back: false });
    expect(answersForTrip({ km: 90, back: true, second: false }, EMPTY_ANSWERS).trips).toBe("never"); // 180 km: daily still covers it
    expect(answersForTrip({ km: 100, back: true, second: false }, EMPTY_ANSWERS).trips).toBe("few_a_year"); // 200 km
    expect(answersForTrip({ km: 250, back: false, second: false }, { ...EMPTY_ANSWERS, trips: "often" }).trips).toBe("often");
  });

  it("a second car keeps the distance but not the trips answer; skip means daily", () => {
    expect(answersForTrip({ km: 80, back: true, second: true }, EMPTY_ANSWERS)).toEqual({ role: "second", trips: null, km: 80, back: true });
    expect(answersForTrip({ km: null, back: false, second: false }, EMPTY_ANSWERS)).toEqual({ role: "main", trips: "never", km: null, back: false });
    // Review M1: skipping from a second car is daily driving, not the runabout.
    expect(answersForTrip({ km: null, back: false, second: false }, { ...EMPTY_ANSWERS, role: "second" })).toEqual({ role: "main", trips: "never", km: null, back: false });
  });

  it("km and back round-trip through the URL; junk is dropped and clamped", () => {
    const s = st({ role: "main", trips: "few_a_year", km: 150, back: true });
    const back = heroFromSearchParams(heroOwnParams(s));
    expect(back.answers.km).toBe(150);
    expect(back.answers.back).toBe(true);
    expect(heroFromSearchParams(new URLSearchParams("km=abc&back=1")).answers).toMatchObject({ km: null, back: false });
    expect(heroFromSearchParams(new URLSearchParams("km=99999")).answers.km).toBe(1000);
    expect(heroFromSearchParams(new URLSearchParams("km=-5")).answers.km).toBe(null);
    // Review S2: under half a km rounds to no distance, and "back" goes with it.
    expect(heroFromSearchParams(new URLSearchParams("km=0.2&back=1")).answers).toMatchObject({ km: null, back: false });
    expect(answersForTrip({ km: 0.2, back: true, second: false }, EMPTY_ANSWERS).km).toBe(null);
  });

  it("the answers still resolve to a profile that carries the trip", () => {
    const rp = resolveProfile({ ...EMPTY_ANSWERS, ...answersForTrip({ km: 150, back: true, second: false }, EMPTY_ANSWERS), charge: "home" })!;
    expect(rp.base.id).toBe("road-tripper");
    expect(rp.tripKm).toBe(300);
  });
});

// T-194: Used / New toggle (Used default, &cond=new when New, omitted when Used) and dynamic budget ranges
describe("Used / New toggle & dynamic budget ranges (T-194)", () => {
  it("defaults to Used (omitted from URL) and serialises &cond=new only when New", () => {
    expect(defaultHeroState().cond).toBe("used");
    expect(heroFromSearchParams(new URLSearchParams("")).cond).toBe("used");
    expect(heroOwnParams(defaultHeroState()).has("cond")).toBe(false);

    const asNew = heroFromSearchParams(new URLSearchParams("cond=new&budget=40000"));
    expect(asNew.cond).toBe("new");
    expect(asNew.budget).toBe(40000);
    expect(heroOwnParams(asNew).get("cond")).toBe("new");

    const backToUsed = { ...asNew, cond: "used" as const };
    expect(heroOwnParams(backToUsed).has("cond")).toBe(false);
  });

  it("switches quick-picks and slider bounds between Used and New", () => {
    const used = budgetRangeFor("used");
    expect(used.quick).toEqual([10_000, 15_000, 20_000, 25_000]);
    expect(used.noCapLabelK).toBe(30);
    expect([used.min, used.max]).toEqual([10_000, 60_000]);

    const fresh = budgetRangeFor("new");
    expect(fresh.quick).toEqual([25_000, 35_000, 45_000, 55_000]);
    expect(fresh.noCapLabelK).toBe(65);
    expect([fresh.min, fresh.max]).toEqual([20_000, 100_000]);
  });

  it("adjusts budget when switching Used <-> New without clobbering in-range budgets or no-cap", () => {
    expect(adjustBudgetForCondition(25_000, "new", "EUR")).toBe(40_000);
    expect(adjustBudgetForCondition(15_000, "new", "EUR")).toBe(40_000);
    expect(adjustBudgetForCondition(20_000, "new", "GBP")).toBe(35_000);
    expect(adjustBudgetForCondition(35_000, "new", "EUR")).toBe(35_000);
    expect(adjustBudgetForCondition(55_000, "new", "EUR")).toBe(55_000);
    expect(adjustBudgetForCondition(null, "new", "EUR")).toBeNull();

    expect(adjustBudgetForCondition(40_000, "used", "EUR")).toBe(40_000);
    expect(adjustBudgetForCondition(60_000, "used", "EUR")).toBeNull();
    expect(adjustBudgetForCondition(80_000, "used", "EUR")).toBeNull();
    expect(adjustBudgetForCondition(null, "used", "EUR")).toBeNull();
  });
});
