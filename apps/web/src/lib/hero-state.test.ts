// T-132: one question per screen; the step lives in the URL (`q`).
import { describe, expect, it } from "vitest";
import { answersForCarUse, defaultHeroState, heroFromSearchParams, heroOwnParams, heroStep, nextStep, prevStep, roadStop, stopQuestion, CAR_USES, carUseOf, type HeroState } from "./hero-state";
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
