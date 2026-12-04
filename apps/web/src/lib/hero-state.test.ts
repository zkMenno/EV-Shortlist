// T-132: one question per screen; the step lives in the URL (`q`).
import { describe, expect, it } from "vitest";
import { adjustBudgetForCondition, answersForCarUse, answersForTrip, budgetRangeFor, defaultHeroState, heroFromSearchParams, heroOwnParams, heroStep, nextStep, prevStep, roadStop, stopQuestion, CAR_USES, carUseOf, type HeroState } from "./hero-state";
import { EMPTY_ANSWERS, resolveProfile, type Answers } from "./shortlist";

const st = (answers: Partial<Answers>, extra: Partial<HeroState> = {}): HeroState => ({
  ...defaultHeroState(),
  answers: { ...EMPTY_ANSWERS, ...answers },
  ...extra,
});

describe("hero steps (T-132, T-183: two questions per stop)", () => {
  it("a fresh visit starts at the country question", () => {
    expect(heroStep(defaultHeroState())).toBe("country");
  });

  it("old shared links with a full profile open the results", () => {
    expect(heroStep(heroFromSearchParams(new URLSearchParams("role=only&trips=monthly&charge=home")))).toBe("results");
    expect(heroStep(heroFromSearchParams(new URLSearchParams("role=second")))).toBe("results");
  });

  it("old step ids in links (q=role, q=trips) open the one-tap use question", () => {
    expect(heroFromSearchParams(new URLSearchParams("q=role")).step).toBe("use");
    expect(heroFromSearchParams(new URLSearchParams("q=trips&role=main")).step).toBe("use");
  });

  it("without q, a half-answered link opens the first open question", () => {
    expect(heroStep(st({ role: "main" }))).toBe("area");
    expect(heroStep(st({ area: "town", role: "main" }))).toBe("use");
    expect(heroStep(st({ area: "town", charge: "home" }))).toBe("use");
    expect(heroStep(st({}, { budget: 20000 }))).toBe("area");
  });

  it("an explicit step wins; results needs a full profile", () => {
    expect(heroStep(st({ role: "only", trips: "never" }, { step: "area" }))).toBe("area");
    expect(heroStep(st({ role: "only", area: "city" }, { step: "results" }))).toBe("use");
  });

  it("walks country → area → use → charge → budget → results, and back", () => {
    const order = ["country", "area", "use", "charge", "budget", "results"] as const;
    for (let i = 0; i < order.length - 1; i++) {
      expect(nextStep(order[i]!)).toBe(order[i + 1]);
      expect(prevStep(order[i + 1]!)).toBe(order[i]);
    }
    expect(prevStep("country")).toBe("country");
    expect(nextStep("results")).toBe("results");
  });

  it("question count and road stop: 2 + 2 + 1", () => {
    expect(stopQuestion("country")).toEqual({ n: 1, of: 2 });
    expect(stopQuestion("area")).toEqual({ n: 2, of: 2 });
    expect(stopQuestion("use")).toEqual({ n: 1, of: 2 });
    expect(stopQuestion("charge")).toEqual({ n: 2, of: 2 });
    expect(stopQuestion("budget")).toBeNull();
    expect(["country", "area", "use", "charge", "budget", "results"].map((x) => roadStop(x as never))).toEqual([0, 0, 1, 1, 2, 3]);
  });

  it("the use answer maps to the same role + trips answers, so profiles and links don't change", () => {
    const e = { ...EMPTY_ANSWERS };
    expect(answersForCarUse("second", e)).toEqual({ role: "second", trips: null });
    expect(answersForCarUse("daily", e)).toEqual({ role: "main", trips: "never" });
    expect(answersForCarUse("trips", e)).toEqual({ role: "main", trips: "few_a_year" });
    // A visitor's own role and a more precise trips answer are kept.
    expect(answersForCarUse("trips", { ...e, role: "only", trips: "often" })).toEqual({ role: "only", trips: "often" });
    expect(answersForCarUse("daily", { ...e, role: "only", trips: "often" })).toEqual({ role: "only", trips: "never" });
    for (const u of CAR_USES) {
      const a = { ...e, ...answersForCarUse(u, e) };
      expect(carUseOf(a)).toBe(u);
      expect(resolveProfile(a)?.base.id).toBe({ trips: "road-tripper", daily: "daily-driver", second: "runabout" }[u]);
    }
    expect(carUseOf({ ...e, role: "main" })).toBeNull();
  });

  it("q is written for every step but results, and read back", () => {
    expect(heroOwnParams(st({ role: "main" }, { step: "use" })).get("q")).toBe("use");
    expect(heroOwnParams(st({ role: "main", trips: "never" }, { step: "results" })).has("q")).toBe(false);
    expect(heroFromSearchParams(new URLSearchParams("q=budget")).step).toBe("budget");
    expect(heroFromSearchParams(new URLSearchParams("q=nonsense")).step).toBeNull();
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
