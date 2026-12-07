import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { PublishedVariant, ShortlistBand, UsedPriceBand } from "@ev/schema";
import fixtureCatalogue from "../fixtures/catalogue.sample.json";
import fixtureScores from "../fixtures/shortlist-scores.sample.json";
import { loadRules, OUT_FILE, serialize } from "../../scripts/shortlist-rules.mjs";
import { toExploreRow, type ExploreRow } from "./explore-data";
import { parseShortlistScores } from "./release-scores";
import { getCatalogue } from "./catalogue";
import {
  ageRange,
  comboKey,
  diagnoseCar,
  isComplete,
  needsWinterStop,
  presetCheck,
  presetsFor,
  priceFit,
  rankHero,
  reasons,
  resolveProfile,
  PRESET_FIELDS,
  RULES,
  scoreFor,
  shortfall,
  suggestedScore,
  tripNeedKm,
  tripRangeMin,
  type PresetField,
  type UsedBands,
  type Answers,
  type ResolvedProfile,
} from "./shortlist";
import { defaultFilters } from "./state";

const here = path.dirname(fileURLToPath(import.meta.url));

function row(id: string, o: Partial<ExploreRow> = {}): ExploreRow {
  return {
    variant_id: id,
    variant_name: id,
    generation_id: `${id}-gen`,
    generation_name: "gen",
    model_id: o.model_id ?? `${id}-model`,
    model_name: id,
    make_id: "make",
    make_name: "Make",
    year_start: 2022,
    era: "2021-22",
    body: "hatchback",
    quality_tier: "sourced",
    provenance: {},
    ...o,
  } as ExploreRow;
}

const A = (o: Partial<Answers>): Answers => ({ role: null, trips: null, charge: null, area: null, keep8: false, km: null, back: false, ...o });
const roadTripper = resolveProfile(A({ role: "only", trips: "monthly", charge: "home", area: "town" }))!;

describe("generated rules", () => {
  it("is in step with data/editorial/shortlist_rules.yaml", () => {
    expect(readFileSync(OUT_FILE, "utf8")).toBe(serialize(loadRules()));
  });
  it("never carries sheet values or evidence (Decision 038)", () => {
    const raw = readFileSync(path.resolve(here, "../config/shortlist-rules.generated.json"), "utf8");
    expect(raw).not.toMatch(/sheet_value|sheet_field|evidence/);
  });
});

describe("picker → profile (Decision 050)", () => {
  it("needs a role, and long trips unless it is a second car", () => {
    expect(isComplete(A({ role: "main" }))).toBe(false);
    expect(isComplete(A({ role: "second" }))).toBe(true);
  });
  it("maps answers onto the four profiles, the kerbside layer and the modifier", () => {
    expect(roadTripper.base.id).toBe("road-tripper");
    expect(resolveProfile(A({ role: "main", trips: "never" }))!.base.id).toBe("daily-driver");
    expect(resolveProfile(A({ role: "second" }))!.base.id).toBe("runabout");
    const kerb = resolveProfile(A({ role: "only", trips: "often", charge: "public_only", area: "city" }))!;
    expect(kerb.layer?.id).toBe("kerbside-charger");
    expect(kerb.modifier?.id).toBe("urban");
    expect(resolveProfile(A({ role: "second", keep8: true }))!.addons.map((a) => a.id)).toEqual(["keep-8-years"]);
  });
  it("merges presets, the stricter one wins", () => {
    const kerb = resolveProfile(A({ role: "only", trips: "often", charge: "work" }))!;
    const dc = presetsFor(kerb).filter((p) => p.field === "dc_km_per_20min");
    expect(dc).toHaveLength(1);
    // Road-tripper 90 (T-183 floor), kerbside charger 120: the stricter wins.
    expect(dc[0]!.min).toBe(120);
    expect(presetsFor(kerb).some((p) => p.field === "ac_kw")).toBe(true);
  });
  it("an unknown value passes a preset as 'unknown', never 'fail'", () => {
    const p = { field: "boot_l" as const, min: 380, why: {} };
    expect(presetCheck(row("a"), p)).toBe("unknown");
    expect(presetCheck(row("a", { boot_l: 300 }), p)).toBe("fail");
  });
});

// ── Release scores (T-114, Decision 065) ─────────────────────────────────────────────────────
// The fixture is the pipeline's own output (pipeline/ev_pipeline/derive/shortlist.py, T-069) for
// the dev fixture rows; see its `note`. The web must show exactly these scores, never its own.
const fixtureCat = fixtureCatalogue as unknown as { rows: PublishedVariant[] };
const releaseScores = parseShortlistScores(fixtureScores)!;
const fixtureRows = fixtureCat.rows.map((r) => toExploreRow(r, undefined, releaseScores));

/** A row carrying a release score for one combination. */
function scored(r: ExploreRow, combo: string, score: number, band: ShortlistBand = "shortlist", reasonCodes: string[] = []): ExploreRow {
  return { ...r, shortlist: { s: { ...(r.shortlist?.s ?? {}), [combo]: [score, band, ...reasonCodes] } } };
}

/** Every complete answer set → its profile. */
const ALL_PROFILES: ResolvedProfile[] = [];
for (const role of ["only", "main", "second"] as const)
  for (const trips of [null, "never", "few_a_year", "monthly", "often"] as const)
    for (const charge of ["home", "work", "public_only"] as const)
      for (const area of [null, "city", "town", "countryside"] as const) {
        const rp = resolveProfile(A({ role, trips, charge, area }));
        if (rp) ALL_PROFILES.push(rp);
      }

describe("release scores (Decision 065)", () => {
  it("every picker answer set maps onto a combination the pipeline ships", () => {
    const combos = new Set((fixtureScores as { combos: string[] }).combos);
    expect(ALL_PROFILES.length).toBeGreaterThan(20);
    for (const rp of ALL_PROFILES) expect(combos.has(comboKey(rp)), comboKey(rp)).toBe(true);
    expect(comboKey(roadTripper)).toBe("road-tripper");
    expect(comboKey(resolveProfile(A({ role: "only", trips: "often", charge: "public_only", area: "countryside" }))!)).toBe("road-tripper+kerbside.rural");
    expect(comboKey(resolveProfile(A({ role: "second", charge: "home", area: "city" }))!)).toBe("runabout.urban");
  });
  it("parses the pipeline's file and skips malformed entries", () => {
    expect(releaseScores.variants.size).toBe(fixtureCat.rows.length);
    expect(parseShortlistScores(null)).toBeNull();
    expect(parseShortlistScores({ variants: "x" })).toBeNull();
    const p = parseShortlistScores({ release: 2, generated_at: "t", variants: [
      { variant_id: "a", scores: { "road-tripper": { score: 70, band: "shortlist", reasons: ["+dc-speed", 3] }, bad: { score: "x", band: "shortlist" }, odd: { score: 1, band: "great" } } },
      { variant_id: "b", scores: {} },
      { scores: { "road-tripper": { score: 1, band: "fallback" } } },
    ] })!;
    expect([...p.variants.keys()]).toEqual(["a"]);
    expect(p.variants.get("a")!.scores).toEqual({ "road-tripper": { score: 70, band: "shortlist", reasons: ["+dc-speed"] } });
  });
  it("shows exactly the release score, band and reasons for every variant and profile", () => {
    for (const rp of ALL_PROFILES) {
      for (const r of fixtureRows) {
        const want = releaseScores.variants.get(r.variant_id)!.scores[comboKey(rp)]!;
        const got = scoreFor(r, rp)!;
        expect(got.score).toBe(want.score);
        expect(got.band).toBe(want.band);
        expect(got.reasons).toEqual(want.reasons);
      }
    }
  });
  it("the hero order is the release order: best score per model, ruled-out cars never shown", () => {
    const q = { country: "NL" as const, cond: "any" as const, budget: null, filters: defaultFilters(), presetsOff: [...PRESET_FIELDS], nowYear: 2026 };
    for (const rp of ALL_PROFILES) {
      // Without prices, the order is the release order alone (prices come first otherwise: T-115).
      const unpriced = fixtureRows.map((r) => ({ ...r, price_new: undefined, on_sale_new: undefined, used_bands: undefined }) as ExploreRow);
      const res = rankHero(unpriced, rp, q, { hasScores: true });
      const best = new Map<string, number>();
      for (const r of fixtureRows) {
        const s = releaseScores.variants.get(r.variant_id)!.scores[comboKey(rp)]!;
        if (s.band === "ruled-out") continue;
        best.set(r.model_id, Math.max(best.get(r.model_id) ?? -1, s.score));
      }
      const want = [...best.values()].sort((x, y) => y - x).slice(0, 10);
      expect(res.status).toBe("ranked");
      expect(res.picks.map((p) => p.result.score), comboKey(rp)).toEqual(want);
      expect(res.picks.every((p) => p.result.band !== "ruled-out")).toBe(true);
    }
  });
  it("no scores file → 'ranking not available', never a ranking on another basis", () => {
    const res = rankHero(fixtureRows, roadTripper, { country: "NL", cond: "any", budget: null, filters: defaultFilters(), presetsOff: [], nowYear: 2026 }, { hasScores: false });
    expect(res).toMatchObject({ status: "no-scores", picks: [], qualifying: 0 });
  });
  it("a car the release didn't score for this profile is not ranked (counted as unscored)", () => {
    const rows = [scored(row("a"), "road-tripper", 60), row("b"), scored(row("c"), "runabout", 90)];
    // Presets off: these rows carry no figures, and an unknown must-have would leave them out first (T-138).
    const res = rankHero(rows, roadTripper, { country: "NL", cond: "any", budget: null, filters: defaultFilters(), presetsOff: [...PRESET_FIELDS], nowYear: 2026 }, { hasScores: true });
    expect(res.picks.map((p) => p.row.variant_id)).toEqual(["a"]);
    expect(res.unscored).toBe(2);
  });
  it("reason line codes come from the release: plus factors first, bonuses as adjustments", () => {
    const r = scored(row("a"), "road-tripper", 71.2, "shortlist", ["+dc-speed", "+winter-range", "+space", "-efficiency", "bonus:newest-version"]);
    const s = scoreFor(r, roadTripper)!;
    expect(reasons(s).map((x) => x.id)).toEqual(["dc-speed", "winter-range"]);
    expect(s.adjustments).toEqual([{ id: "newest-version", points: 4 }]);
  });
  it("rural penalty points align with shortlist_rules.yaml and pipeline (road-tripper -16, daily-driver/runabout -8; T-188)", () => {
    const rtRural = resolveProfile({ role: "only", trips: "often", charge: "home", area: "countryside", keep8: false, km: null, back: false })!;
    const ddRural = resolveProfile({ role: "only", trips: "never", charge: "home", area: "countryside", keep8: false, km: null, back: false })!;
    const raRural = resolveProfile({ role: "second", trips: null, charge: "home", area: "countryside", keep8: false, km: null, back: false })!;
    expect(scoreFor(scored(row("a"), "road-tripper.rural", 55, "consider", ["penalty:too-big-for-b-roads", "penalty:older-version"]), rtRural)!.adjustments).toEqual([
      { id: "too-big-for-b-roads", points: -16 },
      { id: "older-version", points: -6 },
    ]);
    expect(scoreFor(scored(row("a"), "daily-driver.rural", 55, "consider", ["penalty:too-big-for-b-roads"]), ddRural)!.adjustments).toEqual([
      { id: "too-big-for-b-roads", points: -8 },
    ]);
    expect(scoreFor(scored(row("a"), "runabout.rural", 55, "consider", ["penalty:too-big-for-b-roads"]), raRural)!.adjustments).toEqual([
      { id: "too-big-for-b-roads", points: -8 },
    ]);
    // Outside rural, applies_with: "rural" must not resolve to -16.
    expect(scoreFor(scored(row("a"), "road-tripper", 55, "consider", ["penalty:older-version"]), roadTripper)!.adjustments).toEqual([
      { id: "older-version", points: -6 },
    ]);
  });
  it("Nerd factors: release 0..1 values with rule weights; unknown stays null", () => {
    const vid = fixtureRows.find((r) => releaseScores.variants.get(r.variant_id)!.unknown["road-tripper"]?.includes("one-pedal"))!;
    const s = scoreFor(vid, roadTripper)!;
    expect(s.factors.map((f) => f.id)).toEqual(roadTripper.base.factors.map((f) => f.id));
    expect(s.factors.find((f) => f.id === "one-pedal")!.score).toBeNull();
    const dc = releaseScores.variants.get(vid.variant_id)!.factors["road-tripper"]!["dc-speed"];
    expect(s.factors.find((f) => f.id === "dc-speed")!.score).toBe(dc);
    expect(s.derived).toEqual(releaseScores.variants.get(vid.variant_id)!.derived);
  });
  it("Nerd values are the car's own figures (T-097), on the basis the release scored (T-114)", () => {
    const vid = fixtureRows.find((r) => typeof r.dc_km_per_20min === "number" && releaseScores.variants.get(r.variant_id)!.derived.winter_range_km)!;
    const s = scoreFor(vid, roadTripper)!;
    const f = (id: string) => s.factors.find((x) => x.id === id)!;
    // DC: the row's own km per 20 min, not ×3 km/h and not the basis-scaled value.
    expect(f("dc-speed")).toMatchObject({ field: "dc_km_per_20min", raw: vid.dc_km_per_20min });
    // Winter range and efficiency: the release's derived estimates the score was built on.
    expect(f("winter-range")).toMatchObject({ field: "winter_range_km", raw: s.derived.winter_range_km });
    expect(f("efficiency").field).toBe("real_wh_km");
    expect(f("efficiency").raw).toBe(s.derived.real_wh_km ?? null);
  });
});

describe("prices", () => {
  const band = (o: Partial<UsedPriceBand>): UsedPriceBand => ({
    generation_id: "u-gen",
    country: "NL",
    currency: "EUR",
    median: 20000,
    samples: 9,
    period: "2026-10",
    source_id: "src",
    ...o,
  });
  it("parses age bands", () => {
    expect(ageRange("3-5")).toEqual([3, 5]);
    expect(ageRange("8+")).toEqual([8, 30]);
    expect(ageRange(null)).toBeNull();
  });
  it("picks the youngest used band within budget and its build years", () => {
    const r = row("u", { year_start: 2018, year_end: null });
    const bands = { "u-gen": [band({ age_band_years: "1-2", median: 30000 }), band({ age_band_years: "3-5", median: 21000, p25: 19000, p75: 23000 })] };
    const { fit } = priceFit(r, { country: "NL", cond: "used", budget: 25000, usedBands: bands, nowYear: 2026 });
    expect(fit).toMatchObject({ kind: "used", amount: 21000, yearFrom: 2021, yearTo: 2023, low: 19000 });
  });
  it("over budget only when every known price is over; no price at all → unpriced, not over", () => {
    const r = row("n", { on_sale_new: true, price_new: { NL: { amount: 45000, currency: "EUR" } } as ExploreRow["price_new"] });
    expect(priceFit(r, { country: "NL", cond: "any", budget: 30000, nowYear: 2026 })).toEqual({ fit: null, status: "over" });
    expect(priceFit(row("x"), { country: "NL", cond: "any", budget: 30000, nowYear: 2026 })).toEqual({ fit: null, status: "unpriced" });
  });
});

describe("rankHero", () => {
  const rows: ExploreRow[] = [];
  for (let i = 0; i < 14; i++) {
    rows.push(scored(row(`car${i}`, { dc_km_per_20min: 200 + i * 10, real_range_km: 350 + i * 10, boot_l: 400 }), "road-tripper", 40 + i));
  }
  rows.push(scored(row("car13b", { model_id: "car13-model", year_start: 2020, dc_km_per_20min: 200, real_range_km: 350, boot_l: 400 }), "road-tripper", 41));
  const q = { country: "NL" as const, cond: "any" as const, budget: null, filters: defaultFilters(), presetsOff: [], nowYear: 2026 };
  const on = { hasScores: true };

  it("one card per model, top 10, best first", () => {
    const res = rankHero(rows, roadTripper, q, on);
    expect(res.picks).toHaveLength(10);
    expect(res.picks[0]!.row.variant_id).toBe("car13");
    expect(res.picks[0]!.alternatives).toBe(1);
    expect(new Set(res.picks.map((p) => p.row.model_id)).size).toBe(10);
  });
  it("presets are hard filters on known values; removing one brings cars back", () => {
    const withPresets = rankHero(rows, roadTripper, q, on).qualifying;
    const off = rankHero(rows, roadTripper, { ...q, presetsOff: ["dc_km_per_20min", "real_range_km"] }, on).qualifying;
    const strict = rankHero(rows, roadTripper, { ...q, filters: { ...defaultFilters(), rangeMin: 420 } }, on).qualifying;
    expect(off).toBe(withPresets);
    expect(strict).toBeLessThan(withPresets);
  });
  it("budget re-ranks: cars with a known price over budget drop out", () => {
    const priced = rows.map((r, i) => ({ ...r, on_sale_new: true, price_new: { NL: { amount: 20000 + i * 3000, currency: "EUR" } } }) as ExploreRow);
    const all = rankHero(priced, roadTripper, q, on);
    const cheap = rankHero(priced, roadTripper, { ...q, budget: 40000 }, on);
    expect(cheap.picks[0]!.row.variant_id).not.toBe(all.picks[0]!.row.variant_id);
    expect(cheap.picks.every((p) => (p.price?.amount ?? 0) <= 40000)).toBe(true);
  });
  it("uses the real rules file", () => {
    expect(RULES.profiles.map((p) => p.id)).toEqual(["road-tripper", "daily-driver", "runabout", "kerbside-charger"]);
  });
});

describe("per-variant used bands by build year (T-081)", async () => {
  const { variantFit } = await import("./shortlist");
  const { parseVariantUsedPrices } = await import("./variant-prices");
  const { compactBands } = await import("./explore-data");
  const doc = {
    variants: [
      {
        variant_id: "v",
        bands: {
          NL: [
            { build_year: 2021, p25: 17000, median: 19000, p75: 21000, currency: "EUR", samples: 0, method: "model", estimate: true, confidence: "medium" },
            { build_year: 2023, p25: 24000, median: 26000, p75: 28000, currency: "EUR", samples: 0, method: "model", estimate: true, confidence: "low" },
            { build_year: 2022, p25: 20000, median: 22000, p75: 24000, currency: "EUR", samples: 0, method: "model", estimate: true, confidence: "medium" },
            { build_year: "x", median: 1 },
          ],
          xx: [{ build_year: 2022, median: 5 }],
        },
      },
    ],
  };
  const r = row("v", { year_start: 2021, year_end: 2023, used_bands: compactBands(parseVariantUsedPrices(doc).get("v")) });
  it("parses, sorts by year and drops bad rows and keys", () => {
    expect(r.used_bands).toEqual({ NL: [[2021, 17000, 19000, 21000, 1], [2022, 20000, 22000, 24000, 1], [2023, 24000, 26000, 28000, 3]] });
  });
  it("the newest build year within budget sets the price; the years that fit are listed", () => {
    expect(variantFit(r, "NL", 23000)).toMatchObject({ amount: 22000, low: 20000, high: 24000, yearFrom: 2021, yearTo: 2022, estimate: true, lowConfidence: false });
    expect(variantFit(r, "NL", null)).toMatchObject({ amount: 26000, yearFrom: 2023, yearTo: 2023, lowConfidence: true });
    expect(variantFit(r, "NL", 10000)).toBeNull();
    expect(variantFit(r, "DE", 30000)).toBeNull();
    // The visitor's build-year filter narrows the years a price may come from.
    expect(variantFit(r, "NL", 30000, { from: 2021, to: 2021 })).toMatchObject({ amount: 19000, yearFrom: 2021, yearTo: 2021 });
  });
  it("priceFit: over budget when the car has bands but none fit", () => {
    expect(priceFit(r, { country: "NL", cond: "used", budget: 10000, nowYear: 2026 })).toEqual({ fit: null, status: "over" });
    expect(priceFit(r, { country: "NL", cond: "used", budget: 23000, nowYear: 2026 }).fit?.amount).toBe(22000);
  });
});

describe("Explore 'Suggested' sort (T-067)", async () => {
  const { sortRows } = await import("./filters");
  const { topFactors } = await import("@/components/SuggestedSort");
  it("orders by score, ruled-out cars last, and the URL key round-trips", async () => {
    const { fromSearchParams, toSearchParams, defaultState } = await import("./state");
    const rows = [
      scored(row("slow"), "road-tripper", 0, "ruled-out", ["gate:dc-not-terrible"]),
      scored(row("good"), "road-tripper", 72),
      scored(row("ok"), "road-tripper", 55, "consider"),
      row("unscored"),
    ];
    const score = (r: ExploreRow) => suggestedScore(r, roadTripper);
    expect(sortRows(rows, "suggested", "desc", "NL", score).map((r) => r.variant_id)).toEqual(["good", "ok", "slow", "unscored"]);
    const st = { ...defaultState(), sort: "suggested" as const, dir: "desc" as const };
    expect(fromSearchParams(toSearchParams(st)).sort).toBe("suggested");
  });
  it("names the heaviest factors after the layer's and modifier's weight steps", () => {
    expect(topFactors(roadTripper)).toEqual(["dc-speed", "winter-range", "space"]);
    const kerb = resolveProfile(A({ role: "main", trips: "never", charge: "public_only" }))!;
    expect(topFactors(kerb)[0]).toBe("efficiency");
  });
});

// ── Budget rule (T-115, Decision 064): band → estimate → new price → none ─────────────────────
describe("budget rule (Decision 064)", async () => {
  const { parseVariantUsedPrices } = await import("./variant-prices");
  const { compactBands } = await import("./explore-data");
  // Shapes as main's pipeline writes them (pipeline/ev_pipeline/derive/used_price.py, #64; schema UsedPriceYearBand).
  const FITTED_SOURCE = { name: "Depreciation curve fitted on our own used price samples (T-113)", ref: "pipeline/ev_pipeline/derive/used_price_params.yaml#fitted" };
  const model = (y: number, median: number, extra: Record<string, unknown> = {}) => ({
    build_year: y, p25: median - 2000, median, p75: median + 2000, currency: "EUR", samples: 0, method: "model", basis: "estimate", estimate: true,
    curve: "fitted", curve_fitted_on: ["BE", "NL"], source: FITTED_SOURCE, date: "2026-11-17",
    age_years: 2026 - y, kept_share: 0.55, list_price: Math.round(median / 0.55), list_basis: "year", list_source_ids: ["rdw-catalogusprijs"], confidence: "medium", ...extra,
  });
  const samples = (y: number, median: number, scope: "variant" | "generation" = "variant") => ({
    build_year: y, p25: median - 1500, median, p75: median + 1500, currency: "EUR", samples: 7, method: "samples", basis: "band", scope, estimate: false,
    date: "2026-11-01", observed_at: "2026-11-01", source: { name: "Manual sample (AutoScout24 search)", url: "https://example.org" }, source_id: "manual-autoscout24", confidence: "medium",
  });
  const withBands = (id: string, bands: object[], o: Partial<ExploreRow> = {}) =>
    row(id, { year_start: 2020, year_end: 2024, used_bands: compactBands(parseVariantUsedPrices({ variants: [{ variant_id: id, bands: { NL: bands } }] }).get(id)), ...o });
  const opts = (budget: number | null, cond: "any" | "new" | "used" = "any") => ({ country: "NL" as const, cond, budget, nowYear: 2026 });

  it("(1) a real used band for those build years: basis 'band', with its source", () => {
    const r = withBands("s", [samples(2021, 18000), model(2023, 26000)]);
    const { fit, status } = priceFit(r, opts(20000));
    expect(status).toBe("fits");
    expect(fit).toMatchObject({ kind: "used", basis: "band", scope: "variant", amount: 18000, yearFrom: 2021, yearTo: 2021, how: { src: "Manual sample (AutoScout24 search)", url: "https://example.org", date: "2026-11-01", n: 7 } });
  });
  it("(1) the generation's sourced band counts as a real band", () => {
    const r = row("g", { year_start: 2019, year_end: null });
    const bands = { "g-gen": [{ generation_id: "g-gen", country: "NL", currency: "EUR", median: 21000, p25: 19000, p75: 23000, samples: 9, period: "2026-10", source_id: "src-a", age_band_years: "3-5" }] } as UsedBands;
    expect(priceFit(r, { ...opts(25000), usedBands: bands }).fit).toMatchObject({ basis: "band", scope: "generation", amount: 21000, sourceIds: ["src-a"] });
  });
  it("(1) beats (2): a real band that fits wins over an estimate that fits", () => {
    const r = withBands("p", [samples(2021, 19000), model(2022, 18000)]);
    expect(priceFit(r, opts(20000)).fit).toMatchObject({ basis: "band", amount: 19000 });
  });
  it("(2) no real band: our used price estimate, labelled, with list price, kept share and source", () => {
    const r = withBands("e", [model(2021, 17000), model(2022, 21000), model(2023, 26000)]);
    const { fit, status } = priceFit(r, opts(22000));
    expect(status).toBe("fits");
    expect(fit).toMatchObject({ kind: "used", basis: "estimate", estimate: true, amount: 21000, yearFrom: 2021, yearTo: 2022 });
    expect(fit!.how).toEqual({ src: FITTED_SOURCE.name, ref: FITTED_SOURCE.ref, date: "2026-11-17", curve: "fitted", on: ["BE", "NL"], list: Math.round(21000 / 0.55), ls: ["rdw-catalogusprijs"], kept: 0.55 });
  });
  it("(3) the new price, for a car on sale new; 'new' condition uses only that", () => {
    const r = row("n", { on_sale_new: true, price_new: { NL: { amount: 33000, currency: "EUR" } } as ExploreRow["price_new"] });
    expect(priceFit(r, opts(35000)).fit).toMatchObject({ kind: "new", basis: "new", amount: 33000 });
    expect(priceFit(r, opts(30000))).toEqual({ fit: null, status: "over" });
    const both = withBands("nb", [model(2023, 24000)], { on_sale_new: true, price_new: { NL: { amount: 33000, currency: "EUR" } } as ExploreRow["price_new"] });
    expect(priceFit(both, opts(35000, "new")).fit).toMatchObject({ basis: "new", amount: 33000 });
    expect(priceFit(both, opts(35000, "any")).fit).toMatchObject({ basis: "estimate", amount: 24000 });
    expect(priceFit(both, opts(35000, "used")).fit).toMatchObject({ basis: "estimate" });
  });
  it("none: no band, no estimate, no new price → 'unpriced' (budget or not)", () => {
    expect(priceFit(row("x"), opts(15000))).toEqual({ fit: null, status: "unpriced" });
    expect(priceFit(row("x"), opts(null))).toEqual({ fit: null, status: "unpriced" });
    // A car only sold used has no new price to fall back on.
    const old = row("o", { on_sale_new: false, price_new: { NL: { amount: 30000, currency: "EUR" } } as ExploreRow["price_new"] });
    expect(priceFit(old, opts(35000)).status).toBe("unpriced");
  });
  it("over: every price the car has is above the budget", () => {
    const r = withBands("ov", [samples(2022, 28000), model(2023, 31000)]);
    expect(priceFit(r, opts(20000))).toEqual({ fit: null, status: "over" });
  });

  it("reads basis and scope, not only method/estimate: a generation band stands in as a real band", () => {
    const r = withBands("gs", [samples(2021, 18000, "generation"), model(2022, 21000)]);
    expect(priceFit(r, opts(20000)).fit).toMatchObject({ basis: "band", scope: "generation", estimate: false, amount: 18000 });
    // basis wins over a stale method/estimate pair.
    const odd = withBands("odd", [{ ...model(2022, 19000), basis: "band", method: "model" }]);
    expect(priceFit(odd, opts(20000)).fit).toMatchObject({ basis: "band" });
  });
  it("an estimate never stands in for a build year that has a real band (same year over budget → that year is over)", () => {
    const r = withBands("sy", [samples(2022, 26000), model(2022, 19000)]);
    expect(priceFit(r, opts(20000))).toEqual({ fit: null, status: "over" });
  });

  describe("Nerd price text is built from the row's own fields (Decision 064)", async () => {
    const { priceHowText } = await import("./price-how");
    const en = (await import("@/i18n/en.json")).default as Record<string, string>;
    const t = ((k: string, v: Record<string, string | number> = {}) => (en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? `{${x}}`))) as never;
    const money = (n: number) => `€${n}`;
    const names = { "rdw-catalogusprijs": "RDW list prices" };
    const fitOf = (bands: object[], budget = 40000) => priceFit(withBands("h", bands), opts(budget)).fit!;
    it("fitted estimate: curve, countries, source and date from the row, list price source by name; no fixed R-40 citation", () => {
      const s = priceHowText(fitOf([model(2022, 21000)]), t, "en-GB", money, names)!;
      expect(s).toContain("fitted on our own used price samples from Belgium, Netherlands");
      expect(s).toContain(`Curve: ${FITTED_SOURCE.name} (2026-11-17)`);
      expect(s).toContain("RDW list prices");
      expect(s).toContain("55 %");
      expect(s).not.toMatch(/R-40/);
    });
    it("segment curve and published curve read differently", () => {
      expect(priceHowText(fitOf([model(2022, 21000, { curve: "fitted:J-medium" })]), t, "en-GB", money, names)).toContain("segment J-medium");
      const pub = priceHowText(fitOf([model(2022, 21000, { curve: "published", curve_fitted_on: undefined, source: { name: "DAT residual values (via autohaus.de)" }, date: "2026-09-28" })]), t, "en-GB", money, names)!;
      expect(pub).toContain("a published depreciation curve");
      expect(pub).toContain("DAT residual values (via autohaus.de) (2026-09-28)");
      expect(pub).not.toContain("fitted");
    });
    it("bands: variant scope names the version, generation scope says typical for this generation", () => {
      expect(priceHowText(fitOf([samples(2021, 18000)]), t, "en-GB", money, names)).toBe("Used price band from 7 counted listings of this version (2026-11-01). Source: Manual sample (AutoScout24 search).");
      expect(priceHowText(fitOf([samples(2021, 18000, "generation")]), t, "en-GB", money, names)).toBe("Used price band from 7 counted listings of all versions of this generation (2026-11-01). Source: Manual sample (AutoScout24 search).");
      // The card itself labels it at every level (Decision 069).
      expect(en["hero.card.generationBand"]).toMatch(/^Typical for this generation/);
    });
  });

  describe("an unknown must-have counts as not met (T-138, A-36 B1, A-37 M1)", () => {
    const q = (budget: number | null, presetsOff: PresetField[] = []) => ({ country: "NL" as const, cond: "any" as const, budget, filters: defaultFilters(), presetsOff, nowYear: 2026 });
    const on = { hasScores: true };
    // Release 4 shape: the Spring facelift has a price and a high score but no range, DC or boot figure.
    const noData = scored(withBands("spring-facelift", [model(2024, 13500)], { model_id: "spring-fl", generation_id: "spring-fl-g", year_start: 2024 }), "road-tripper", 80);
    const good = (i: number, o: Partial<ExploreRow> = {}) =>
      scored(withBands(`good${i}`, [model(2021, 12000 + i * 500)], { model_id: `good${i}`, generation_id: `good${i}-g`, dc_km_per_20min: 250, real_range_km: 400, boot_l: 450, ...o }), "road-tripper", 50 + i);
    const noBoot = good(9, { boot_l: undefined });

    it("the presets of the road-tripper are the three fields the no-data fixture lacks", () => {
      expect(presetsFor(roadTripper).map((p) => p.field).sort()).toEqual(["boot_l", "dc_km_per_20min", "real_range_km"]);
      for (const p of presetsFor(roadTripper)) expect(presetCheck(noData, p)).toBe("unknown");
    });
    it("a car with no data on the profile's must-haves is never a pick, even as the only priced car", () => {
      const res = rankHero([noData], roadTripper, q(15000), on);
      expect(res.picks).toEqual([]);
      expect(res.priced).toBe(0);
      expect(res.shortlistN).toBe(0);
      // T-180 (Decision 094): fewer than 5 pass, so it is shown apart as a closest car, its three
      // must-haves marked not known; shown there, it is no longer counted as left out.
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["spring-facelift"]);
      expect(res.closest[0]!.misses.map((m) => [m.field, m.have])).toEqual([
        ["dc_km_per_20min", null],
        ["real_range_km", null],
        ["boot_l", null],
      ]);
      expect(res.unknownMustHave).toBe(0);
    });
    it("with 5 known cars passing, it is left out and counted (the T-138 note), never closest", () => {
      const res = rankHero([noData, good(0), good(1), good(2), good(3), good(4)], roadTripper, q(15000), on);
      expect(res.picks).toHaveLength(5);
      expect(res.closest).toEqual([]);
      expect(res.unknownMustHave).toBe(1);
      expect(res.unknownFields).toEqual(["dc_km_per_20min", "real_range_km", "boot_l"]);
    });
    it("with known cars it never takes a place, though it scores highest", () => {
      for (const budget of [null, 15000, 25000, 35000]) {
        const res = rankHero([noData, good(0), good(1), good(2)], roadTripper, q(budget), on);
        expect(res.picks.map((p) => p.row.variant_id)).toEqual(["good2", "good1", "good0"]);
        expect(res.picks.map((p) => p.rank)).toEqual([1, 2, 3]);
        // T-180: fewer than 5 pass, so it follows them as a closest car (never ranked, never a pick);
        // shown there, it is not counted as left out. Any price fits when there is no budget.
        expect(res.closest.map((c) => [c.row.variant_id, c.rank])).toEqual([["spring-facelift", null]]);
        expect(res.unknownMustHave).toBe(0);
      }
    });
    it("one unknown must-have is enough to leave a car out (boot unknown, range and DC known)", () => {
      const res = rankHero([noBoot, good(0)], roadTripper, q(35000), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["good0"]);
      // T-180: shown as closest, missing only the boot figure.
      expect(res.closest.map((c) => [c.row.variant_id, c.misses.map((m) => m.field)])).toEqual([["good9", ["boot_l"]]]);
      expect(res.unknownMustHave).toBe(0);
    });
    it("an unpriced car with unknown must-haves is not a fill-in either", () => {
      const unpricedNoData = scored(row("ghost", { model_id: "ghost", generation_id: "ghost-g" }), "road-tripper", 90);
      const res = rankHero([unpricedNoData, good(0)], roadTripper, q(null), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["good0"]);
      expect(res.unpriced).toBe(0);
      expect(res.unknownMustHave).toBe(1);
    });
    it("removing the presets brings it back: the visitor can choose to see it", () => {
      const res = rankHero([noData, good(0)], roadTripper, q(15000, ["boot_l", "dc_km_per_20min", "real_range_km"]), on);
      expect(res.picks[0]!.row.variant_id).toBe("spring-facelift");
      expect(res.unknownMustHave).toBe(0);
    });
    it("a sibling version with the figures carries the model; it is not counted as left out", () => {
      const sibling = good(3, { model_id: "spring-fl", variant_id: "spring-pre" } as Partial<ExploreRow>);
      const res = rankHero([noData, sibling], roadTripper, q(15000), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["spring-pre"]);
      expect(res.unknownMustHave).toBe(0);
    });
    it("a known value outside the preset still fails as before", () => {
      const res = rankHero([good(0, { boot_l: 300 }), good(1)], roadTripper, q(null), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["good1"]);
      expect(res.unknownMustHave).toBe(0);
    });
  });
  describe("closest cars when fewer than 5 pass (T-180, Decision 094)", () => {
    const q = (budget: number | null) => ({ country: "NL" as const, cond: "any" as const, budget, filters: defaultFilters(), presetsOff: [] as PresetField[], nowYear: 2026 });
    const on = { hasScores: true };
    // Road-tripper must-haves (T-183): DC ≥ 90 km/20 min, real range ≥ 300 km, boot ≥ 350 l (data/editorial/shortlist_rules.yaml).
    const car = (id: string, o: Partial<ExploreRow> = {}, score = 50, price = 13000) =>
      scored(withBands(id, [model(2021, price)], { model_id: id, generation_id: `${id}-g`, dc_km_per_20min: 250, real_range_km: 400, boot_l: 450, ...o }), "road-tripper", score);
    const pass = (n: number) => Array.from({ length: n }, (_, i) => car(`pass${i}`, {}, 40 + i));
    const misses = [
      car("boot310", { boot_l: 310 }, 30), // 1 miss, 11.4 % short
      car("boot340", { boot_l: 340 }, 20), // 1 miss, 2.9 % short: nearer than boot310 despite the lower score
      car("noboot", { boot_l: undefined }, 90), // 1 miss, unknown = 100 %
      car("two", { boot_l: 345, real_range_km: 295 }, 95), // 2 misses: after every 1-miss car
      car("range250", { real_range_km: 250 }, 10), // 1 miss, 16.7 %
      car("dear", { boot_l: 345 }, 99, 40000), // over budget: never closest
    ];

    it("documents the nearest formula: relative shortfall, unknown = 1", () => {
      expect(shortfall({ field: "boot_l", dir: "min", need: 350, have: 310 })).toBeCloseTo(40 / 350);
      expect(shortfall({ field: "length_mm", dir: "max", need: 4300, have: 4515 })).toBeCloseTo(215 / 4300);
      expect(shortfall({ field: "boot_l", dir: "min", need: 350, have: null })).toBe(1);
    });
    it("0 passing: 5 closest cars, nearest first (fewest misses, then smallest shortfall), none ranked", () => {
      const res = rankHero(misses, roadTripper, q(15000), on);
      expect(res.picks).toEqual([]);
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["boot340", "boot310", "range250", "noboot", "two"]);
      expect(res.closest.every((c) => c.rank === null && c.price !== null && c.price.amount <= 15000)).toBe(true);
      expect(res.closest[1]!.misses).toEqual([{ field: "boot_l", dir: "min", need: 350, have: 310 }]);
      expect(res.closest[3]!.misses).toEqual([{ field: "boot_l", dir: "min", need: 350, have: null }]);
    });
    it("3 passing: passing cars first, then 2 closest", () => {
      const res = rankHero([...misses, ...pass(3)], roadTripper, q(15000), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["pass2", "pass1", "pass0"]);
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["boot340", "boot310"]);
    });
    it("5 or more passing: no closest group", () => {
      for (const n of [5, 7]) expect(rankHero([...misses, ...pass(n)], roadTripper, q(15000), on).closest).toEqual([]);
    });
    it("a known near miss comes before an unknown figure; the unknown one still counts in the left-out note when it doesn't fit", () => {
      const res = rankHero([...misses, ...pass(4)], roadTripper, q(15000), on);
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["boot340"]);
      // noboot (unknown boot, otherwise a pick) is not shown, so the T-138 note counts it.
      expect(res.unknownMustHave).toBe(1);
      expect(res.unknownFields).toEqual(["boot_l"]);
    });
    it("one card per model: the model's nearest version; a model with a passing version is never closest", () => {
      const nearV = car("m-near", { model_id: "m", boot_l: 345 }, 10);
      const farV = car("m-far", { model_id: "m", boot_l: 280 }, 90);
      const res = rankHero([farV, nearV], roadTripper, q(15000), on);
      expect(res.closest.map((c) => [c.row.variant_id, c.alternatives])).toEqual([["m-near", 1]]);
      const passV = car("m-pass", { model_id: "m" }, 5);
      const res2 = rankHero([farV, nearV, passV], roadTripper, q(15000), on);
      expect(res2.picks.map((p) => p.row.variant_id)).toEqual(["m-pass"]);
      expect(res2.closest).toEqual([]);
    });
    it("a car ruled out by a gate may be closest, but only after every ungated near miss", () => {
      const gated = scored(withBands("slowdc", [model(2021, 12000)], { model_id: "slowdc", generation_id: "slowdc-g", dc_km_per_20min: 60, real_range_km: 400, boot_l: 450 }), "road-tripper", 99, "ruled-out");
      const res = rankHero([gated, ...misses], roadTripper, q(15000), on);
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["boot340", "boot310", "range250", "noboot", "two"]);
      const res2 = rankHero([gated, misses[0]!], roadTripper, q(15000), on);
      expect(res2.closest.map((c) => c.row.variant_id)).toEqual(["boot310", "slowdc"]);
      expect(res2.closest[1]!.misses).toEqual([{ field: "dc_km_per_20min", dir: "min", need: 90, have: 60 }]);
      expect(res2.ruledOutByGate).toBe(0);
    });
    it("an owner-ruled-out generation stays out of closest too (T-183 + T-180)", () => {
      const res = rankHero([misses[0]!, misses[1]!], roadTripper, q(15000), { ...on, ownerEras: { "boot340-g": "ruled_out" } });
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["boot310"]);
    });
    it("left-out counters are unchanged: a car failing a must-have is not counted over budget", () => {
      const res = rankHero(misses, roadTripper, q(15000), on);
      expect(res.overBudget).toBe(0);
    });
    it("unpriced fill-ins never steal closest slots from real priced cars (T-186)", () => {
      const unp = (id: string, s: number) =>
        scored(row(id, { model_id: id, generation_id: `${id}-g`, dc_km_per_20min: 150, real_range_km: 400, boot_l: 450 }), "road-tripper", s);
      const fillIns = [unp("u1", 95), unp("u2", 94), unp("u3", 93)];
      // 1 priced passing + 3 unpriced fill-ins → still 4 closest priced cars (1 + 4 = 5 priced).
      const res1 = rankHero([...pass(1), ...fillIns, ...misses], roadTripper, q(15000), on);
      expect(res1.priced).toBe(1);
      expect(res1.unpriced).toBe(3);
      expect(res1.closest).toHaveLength(4);
      // 0 priced passing + 3 unpriced fill-ins → still 5 closest priced cars.
      const res0 = rankHero([...fillIns, ...misses], roadTripper, q(15000), on);
      expect(res0.priced).toBe(0);
      expect(res0.unpriced).toBe(3);
      expect(res0.closest).toHaveLength(5);
    });
    it("not-enough-data sorts alongside ruled-out, behind known-data misses (T-186, A-38 M1)", () => {
      const e208 = scored(withBands("e208", [model(2021, 13000)], { model_id: "e208", generation_id: "e208-g", dc_km_per_20min: 110, real_range_km: 310, boot_l: 309 }), "road-tripper", 40, "ruled-out");
      const zoe = scored(withBands("zoe", [model(2020, 10000)], { model_id: "zoe", generation_id: "zoe-g", dc_km_per_20min: undefined, real_range_km: undefined, boot_l: 338 }), "road-tripper", 50, "not-enough-data");
      const knownUngated = car("known", { boot_l: 310 }, 30);
      const res = rankHero([zoe, e208, knownUngated], roadTripper, q(15000), on);
      // Known-data ungated first, then e208 (ruled-out, 1 miss) ahead of zoe (not-enough-data, 3 misses).
      expect(res.closest.map((c) => c.row.variant_id)).toEqual(["known", "e208", "zoe"]);
    });
    it("no presets active: nothing can miss, so no closest group", () => {
      const res = rankHero(misses, roadTripper, { ...q(15000), presetsOff: [...PRESET_FIELDS] }, on);
      expect(res.closest).toEqual([]);
      expect(res.picks.length).toBeGreaterThanOrEqual(5);
    });
  });
  describe("ranking", () => {
    const q = (budget: number | null) => ({ country: "NL" as const, cond: "any" as const, budget, filters: defaultFilters(), presetsOff: [...PRESET_FIELDS], nowYear: 2026 });
    const on = { hasScores: true };
    // Unpriced cars score highest on purpose: they must still never reach the top 5.
    const rows: ExploreRow[] = [];
    for (let i = 0; i < 6; i++) rows.push(scored(row(`free${i}`), "road-tripper", 95 - i));
    for (let i = 0; i < 8; i++) rows.push(scored(withBands(`cheap${i}`, [model(2021, 12000 + i * 500)]), "road-tripper", 40 + i));
    for (let i = 0; i < 8; i++) rows.push(scored(withBands(`dear${i}`, [model(2023, 30000 + i * 500)]), "road-tripper", 60 + i));

    it("a car with no price is never in the top 5 and comes after every priced car", () => {
      for (const budget of [null, 15000, 35000]) {
        const res = rankHero(rows, roadTripper, q(budget), on);
        expect(res.shortlistN).toBe(5);
        const firstUnpriced = res.picks.findIndex((p) => p.price === null);
        if (firstUnpriced >= 0) {
          expect(firstUnpriced).toBeGreaterThanOrEqual(5);
          expect(res.picks.slice(firstUnpriced).every((p) => p.price === null)).toBe(true);
        }
        expect(res.picks.slice(0, 5).every((p) => p.price !== null)).toBe(true);
      }
    });
    it("fewer than five priced cars: the shortlist is shorter, never filled with unpriced cars", () => {
      const res = rankHero([...rows.slice(0, 6), ...rows.slice(6, 8)], roadTripper, q(15000), on);
      expect(res.shortlistN).toBe(2);
      expect(res.picks.slice(0, 2).every((p) => p.price !== null)).toBe(true);
    });
    it("release-2 shape (NL road-tripper €15k): 1 priced car + 8 higher-scoring unpriced → 1 ranked pick, then at most 3 unranked (A-35 B2, T-152)", () => {
      // Release 2 had Dacia Spring (€13,600 estimate, score 54) and 8 unpriced premium models
      // (Zeekr 001 78.9 … GV60 39.2). The unpriced cars may not take places 2-5.
      const spring = scored(withBands("spring", [model(2024, 13600)], { model_id: "spring" }), "road-tripper", 54);
      const premium = [78.9, 75.1, 68, 67.6, 56.1, 55, 47.9, 39.2].map((s, i) => scored(row(`prem${i}`, { model_id: `prem${i}`, generation_id: `prem${i}-g` }), "road-tripper", s));
      const res = rankHero([...premium, spring], roadTripper, q(15000), on);
      expect(res.priced).toBe(1);
      expect(res.shortlistN).toBe(1);
      // T-152: with a budget, at most UNPRICED_MAX unpriced fill-ins (was 8); the cut ones are counted.
      expect(res.picks.map((p) => p.rank)).toEqual([1, null, null, null]);
      expect(res.unpricedCapped).toBe(5);
      expect(res.picks[0]!.row.variant_id).toBe("spring");
      // No unpriced car carries a place number in 1-5, or anywhere.
      for (const p of res.picks) expect(p.rank === null).toBe(p.price === null);
      // Enough priced cars: places run 1..n over priced cars only.
      const full = rankHero(rows, roadTripper, q(35000), on);
      expect(full.picks.filter((p) => p.rank !== null).map((p) => p.rank)).toEqual(Array.from({ length: full.priced }, (_, i) => i + 1));
    });
    it("€15k and €35k give different top 10s, and every top-5 price is within the budget", () => {
      const low = rankHero(rows, roadTripper, q(15000), on);
      const high = rankHero(rows, roadTripper, q(35000), on);
      expect(low.picks.map((p) => p.row.variant_id)).not.toEqual(high.picks.map((p) => p.row.variant_id));
      for (const [res, b] of [[low, 15000], [high, 35000]] as const) {
        for (const p of res.picks.slice(0, res.shortlistN)) expect(p.price!.amount).toBeLessThanOrEqual(b);
      }
      expect(low.overBudget).toBe(8 + 1); // every "dear" car and cheap7 (€15,500); cheap6 is exactly €15,000
    });
    it("one card per model: a priced version wins over a higher-scoring unpriced one", () => {
      const a = scored(row("m-a", { model_id: "m" }), "road-tripper", 90);
      const b = scored(withBands("m-b", [model(2021, 14000)], { model_id: "m" }), "road-tripper", 50);
      const res = rankHero([a, b], roadTripper, q(15000), on);
      expect(res.picks.map((p) => p.row.variant_id)).toEqual(["m-b"]);
      expect(res.picks[0]!.alternatives).toBe(1);
    });
    it("an unpriced version doesn't carry a model whose priced versions are all over budget (T-115 review)", () => {
      // Same generation: one version priced at €40k, one unpriced. At €15k neither may show.
      const dear = scored(withBands("x-dear", [model(2023, 40000)], { model_id: "x", generation_id: "x-g1" }), "road-tripper", 60);
      const free = scored(row("x-free", { model_id: "x", generation_id: "x-g1" }), "road-tripper", 99);
      expect(rankHero([dear, free], roadTripper, q(15000), on).picks).toEqual([]);
      expect(rankHero([dear, free], roadTripper, q(15000), on).overBudget).toBe(2);
      // No budget: the unpriced version stays, listed last.
      expect(rankHero([dear, free], roadTripper, q(null), on).picks.map((p) => p.row.variant_id)).toEqual(["x-dear"]);
      // A sibling that fits keeps the generation in; the priced one is the card.
      const fits = scored(withBands("x-ok", [model(2021, 14000)], { model_id: "x", generation_id: "x-g1" }), "road-tripper", 30);
      expect(rankHero([dear, free, fits], roadTripper, q(15000), on).picks.map((p) => p.row.variant_id)).toEqual(["x-ok"]);
      // Generation without any price: the model's other generations decide.
      const newGen = scored(row("x-g2-free", { model_id: "x", generation_id: "x-g2" }), "road-tripper", 99);
      expect(rankHero([dear, newGen], roadTripper, q(15000), on).picks).toEqual([]);
      // A model with no price anywhere stays (unpriced, last), as Decision 064 says.
      const lone = scored(row("y-free", { model_id: "y", generation_id: "y-g1" }), "road-tripper", 99);
      expect(rankHero([dear, lone], roadTripper, q(15000), on).picks.map((p) => [p.row.variant_id, p.price])).toEqual([["y-free", null]]);
    });
    describe("unpriced fill-ins at a small budget (T-152)", () => {
      const spring = scored(withBands("spring", [model(2024, 13600)], { model_id: "spring", segment: "A" }), "road-tripper", 54);
      const unp = (id: string, score: number, o: Partial<ExploreRow> = {}) => scored(row(id, { model_id: id, generation_id: `${id}-g`, ...o }), "road-tripper", score);
      it("a car priced only in another country at more than 2× the budget is no fill-in; at 2× or less it stays", () => {
        const dear = unp("dear-de", 90, { price_new: { DE: { amount: 77250, currency: "EUR" } } });
        const near = unp("near-de", 80, { price_new: { DE: { amount: 30000, currency: "EUR" } } });
        const res = rankHero([dear, near, spring], roadTripper, q(15000), on);
        expect(res.picks.map((p) => p.row.variant_id)).toEqual(["spring", "near-de"]);
        expect(res.unpricedFar).toBe(1);
        expect(res.overBudget).toBe(1);
        // No price is made up: the fill-in still has none.
        expect(res.picks[1]!.price).toBeNull();
      });
      it("a used band in another country counts; the cheapest price we hold decides", () => {
        const usedFr = unp("used-fr", 90, { used_bands: { FR: [[2022, null, 40000, null, 0]] } as never });
        const mixed = unp("mixed", 85, { price_new: { DE: { amount: 60000, currency: "EUR" } }, used_bands: { BE: [[2020, null, 25000, null, 0]] } as never });
        const res = rankHero([usedFr, mixed, spring], roadTripper, q(15000), on);
        expect(res.picks.map((p) => p.row.variant_id)).toEqual(["spring", "mixed"]);
      });
      it("other currencies are never compared or converted", () => {
        const gbp = unp("gbp", 90, { price_new: { UK: { amount: 90000, currency: "GBP" } } });
        expect(rankHero([gbp, spring], roadTripper, q(15000), on).picks.map((p) => p.row.variant_id)).toEqual(["spring", "gbp"]);
      });
      it("no price for the car: its generation's prices elsewhere, else its segment's median list price", () => {
        const sib = scored(row("sib", { model_id: "g", generation_id: "g-g", price_new: { DE: { amount: 50000, currency: "EUR" } } }), "road-tripper", 10);
        const noPriceSameGen = scored(row("same-gen", { model_id: "g2", generation_id: "g-g" }), "road-tripper", 90);
        const lux = scored(row("lux-priced", { model_id: "lux", generation_id: "lux-g", segment: "F", price_new: { DE: { amount: 132000, currency: "EUR" } } }), "road-tripper", 10);
        const luxFree = unp("lux-free", 95, { segment: "F" });
        const smallFree = unp("small-free", 70, { segment: "A" });
        const noSeg = unp("no-seg", 60);
        const res = rankHero([sib, noPriceSameGen, lux, luxFree, smallFree, noSeg, spring], roadTripper, q(15000), on);
        // Spring (€13.6k, segment A) keeps the A car in; nothing is known for no-seg, so it stays.
        expect(res.picks.map((p) => p.row.variant_id)).toEqual(["spring", "small-free", "no-seg"]);
        // sib and lux-priced (only priced abroad, far over), same-gen (via sib), lux-free (via segment F).
        expect(res.unpricedFar).toBe(4);
      });
      it("UK GBP farOverBudget converts held EUR prices and EUR segment medians via latest ECB how.fx.r when GBP prices are absent (T-186)", () => {
        const ukQ = (budget: number | null) => ({ ...q(budget), country: "UK" as const });
        // Carrier row with two UK bands carrying ECB fx rates (2024: 0.84662, 2025: 0.85679 → latest 2025 wins).
        const ukCarrier = scored(
          row("uk-niro", {
            model_id: "niro",
            generation_id: "niro-g",
            segment: "C",
            used_bands: {
              UK: [
                [2021, 12000, 14000, 16000, 9, { fx: { r: 0.84662, y: 2024 } }],
                [2022, 13000, 14500, 16500, 9, { fx: { r: 0.85679, y: 2025 } }],
              ],
            } as never,
          }),
          "road-tripper",
          55,
        );
        // Segments F and J-large have EUR price_new only (zero GBP price_new), matching release 7.
        const eurSegF = scored(row("eur-f", { model_id: "ef", generation_id: "ef-g", segment: "F", price_new: { DE: { amount: 150000, currency: "EUR" } } }), "road-tripper", 10);
        const eurSegJL = scored(row("eur-jl", { model_id: "ejl", generation_id: "ejl-g", segment: "J-large", price_new: { DE: { amount: 85000, currency: "EUR" } } }), "road-tripper", 10);
        const eurSegA = scored(row("eur-a", { model_id: "ea", generation_id: "ea-g", segment: "A", price_new: { DE: { amount: 23000, currency: "EUR" } } }), "road-tripper", 10);
        const lucid = unp("lucid-air", 99, { segment: "F" });
        const eletre = unp("lotus-eletre", 98, { segment: "J-large" });
        const eurHeld = unp("eur-held-lux", 97, { price_new: { DE: { amount: 40000, currency: "EUR" } } }); // 40000 * 0.85679 = 34271 > 30000
        const smallA = unp("small-a", 70, { segment: "A" }); // 23000 * 0.85679 = 19706 <= 30000
        // Segment D has a local GBP list price (£28k ≤ £30k) alongside an expensive EUR list price (€60k): local GBP wins.
        const gbpSegD = scored(row("gbp-d", { model_id: "gd", generation_id: "gd-g", segment: "D", price_new: { UK: { amount: 28000, currency: "GBP" }, DE: { amount: 60000, currency: "EUR" } } }), "road-tripper", 10);
        const segDFree = unp("seg-d-free", 65, { segment: "D" });

        const rows15 = [ukCarrier, eurSegF, eurSegJL, eurSegA, gbpSegD, lucid, eletre, eurHeld, smallA, segDFree];
        const res15 = rankHero(rows15, roadTripper, ukQ(15000), on);
        const ids15 = res15.picks.map((p) => p.row.variant_id);
        expect(ids15).not.toContain("lucid-air");
        expect(ids15).not.toContain("lotus-eletre");
        expect(ids15).not.toContain("eur-held-lux");
        expect(ids15).toContain("uk-niro");
        expect(ids15).toContain("small-a");
        expect(ids15).toContain("seg-d-free");
        // No price is invented or displayed for remaining fill-ins.
        expect(res15.picks.find((p) => p.row.variant_id === "small-a")?.price).toBeNull();

        // At £40k (limit £80k), J-large (~£72.8k) fits again while F (~£128.5k) stays out.
        const ids40 = rankHero(rows15, roadTripper, ukQ(40000), on).picks.map((p) => p.row.variant_id);
        expect(ids40).toContain("lotus-eletre");
        expect(ids40).not.toContain("lucid-air");

        // Without any ECB fx rate on UK bands, EUR prices are not converted (safe fallback).
        const resNoFx = rankHero([eurSegF, lucid], roadTripper, ukQ(15000), on);
        expect(resNoFx.picks.map((p) => p.row.variant_id)).toContain("lucid-air");
      });
      it("no price anywhere: a cheap used car of another model doesn't vouch for its segment (T-183, Lotus Eletre at €25k)", () => {
        // Segment J-large: one old model cheap used, typical new list prices far over a €25k budget.
        const oldUsed = scored(row("old-used", { model_id: "old", generation_id: "old-g", segment: "J-large", used_bands: { FR: [[2019, null, 24000, null, 0]] } as never }), "road-tripper", 5);
        const listA = scored(row("list-a", { model_id: "a", generation_id: "a-g", segment: "J-large", price_new: { DE: { amount: 52000, currency: "EUR" } } }), "road-tripper", 5);
        const listB = scored(row("list-b", { model_id: "b", generation_id: "b-g", segment: "J-large", price_new: { DE: { amount: 82000, currency: "EUR" } } }), "road-tripper", 5);
        const listC = scored(row("list-c", { model_id: "c", generation_id: "c-g", segment: "J-large", price_new: { DE: { amount: 110000, currency: "EUR" } } }), "road-tripper", 5);
        const eletre = unp("eletre", 99, { segment: "J-large" });
        const res = rankHero([oldUsed, listA, listB, listC, eletre, spring], roadTripper, q(25000), on);
        expect(res.picks.map((p) => p.row.variant_id)).not.toContain("eletre");
        // Median list price €82k ≤ 2 × €45k: at that budget it may fill in again.
        expect(rankHero([oldUsed, listA, listB, listC, eletre, spring], roadTripper, q(45000), on).picks.map((p) => p.row.variant_id)).toContain("eletre");
      });
      it("owner verdicts (T-183): a ruled-out generation never shows; a vetted one isn't dropped for a missing figure", () => {
        // Every road-tripper floor met except the boot, which we don't know for m3.
        const ok = { dc_km_per_20min: 150, real_range_km: 400, boot_l: 450 };
        const leaf = scored(withBands("leaf", [model(2020, 14000)], { model_id: "leaf", generation_id: "leaf-ze1", ...ok }), "road-tripper", 80);
        const m3 = scored(withBands("m3", [model(2019, 14500)], { model_id: "m3", generation_id: "m3-gen1", ...ok, boot_l: undefined }), "road-tripper", 70);
        const eras = { "leaf-ze1": "ruled_out", "m3-gen1": "unrated" } as const;
        const withPresets = { ...q(15000), presetsOff: [] };
        const ids = (o?: typeof eras) => rankHero([leaf, m3], roadTripper, withPresets, { ...on, ownerEras: o ?? {} }).picks.map((p) => p.row.variant_id);
        expect(ids()).toContain("leaf");
        expect(ids(eras)).not.toContain("leaf");
        expect(ids(eras)).toContain("m3");
        expect(ids()).not.toContain("m3");
      });
      it("at most 3 unpriced fill-ins with a budget, after every priced car; none dropped without a budget", () => {
        const many = Array.from({ length: 8 }, (_, i) => unp(`free-${i}`, 90 - i));
        const low = rankHero([...many, spring], roadTripper, q(15000), on);
        expect(low.picks.map((p) => p.row.variant_id)).toEqual(["spring", "free-0", "free-1", "free-2"]);
        expect([low.unpriced, low.unpricedCapped, low.qualifying]).toEqual([3, 5, 9]);
        const none = rankHero([...many, spring], roadTripper, q(null), on);
        expect(none.picks).toHaveLength(9);
        expect(none.unpricedCapped).toBe(0);
      });
      it("ten priced cars leave no room: nothing counts as left out", () => {
        const ten = Array.from({ length: 10 }, (_, i) => scored(withBands(`p${i}`, [model(2021, 10000 + i * 100)]), "road-tripper", 50 + i));
        const res = rankHero([...ten, unp("far", 99, { price_new: { DE: { amount: 90000, currency: "EUR" } } }), unp("free", 98)], roadTripper, q(15000), on);
        expect(res.priced).toBe(10);
        expect([res.unpriced, res.unpricedFar, res.unpricedCapped]).toEqual([0, 0, 0]);
      });
      it("only unpriced, far-over cars: an empty list that can say why", () => {
        const res = rankHero([unp("only-far", 90, { price_new: { DE: { amount: 99000, currency: "EUR" } } })], roadTripper, q(15000), on);
        expect(res.picks).toEqual([]);
        expect(res.unpricedFar).toBe(1);
      });
      it("'left out' counts only cars that would have been shown: an unscored or ruled-out far car isn't counted", () => {
        const farPrice = { price_new: { DE: { amount: 99000, currency: "EUR" as const } } };
        const ruled = scored(row("ruled", { model_id: "ruled", generation_id: "ruled-g", ...farPrice }), "road-tripper", 10, "ruled-out");
        const unscoredFar = row("unscored", { model_id: "unscored", generation_id: "unscored-g", ...farPrice });
        const shown = unp("shown-far", 90, farPrice);
        const res = rankHero([ruled, unscoredFar, shown, spring], roadTripper, q(15000), on);
        expect(res.picks.map((p) => p.row.variant_id)).toEqual(["spring"]);
        expect(res.unpricedFar).toBe(1);
      });
    });
    it("the visitor's refine filters can't hide the over-budget sibling", () => {
      const dear = scored(withBands("z-dear", [model(2023, 40000)], { model_id: "z", generation_id: "z-g1", real_range_km: 200 }), "road-tripper", 60);
      const free = scored(row("z-free", { model_id: "z", generation_id: "z-g1", real_range_km: 500 }), "road-tripper", 99);
      const res = rankHero([dear, free], roadTripper, { ...q(15000), filters: { ...defaultFilters(), rangeMin: 400 } }, on);
      expect(res.picks).toEqual([]);
    });
  });
});


// T-185 & Decision 101 (T-191): the furthest place without charging becomes a real-range must-have.
describe("trip distance must-have (T-185, Decision 101)", () => {
  it("uses mild real range (+10% buffer) by default, and winter cutoff only when strictWinter is true", () => {
    expect(tripNeedKm({ km: 150, back: false })).toBe(150);
    expect(tripNeedKm({ km: 150, back: true })).toBe(300);
    expect(tripNeedKm({ km: null, back: true })).toBe(null);
    // Decision 101: default mild floor = ceil((trip / 0.9) / 10) * 10
    expect(tripRangeMin(300)).toBe(340); // 300 / 0.9 = 333.3 → 340
    expect(tripRangeMin(100)).toBe(120); // 100 / 0.9 = 111.1 → 120
    // Strict winter ("Even in freezing winter"): ceil((trip / (0.8 × 0.9)) / 10) * 10
    expect(tripRangeMin(300, true)).toBe(420); // 300 / 0.72 = 416.7 → 420
    expect(tripRangeMin(100, true)).toBe(140);
  });

  it("replaces the profile's range floor only when it asks more, and checks real_range_winter_km under strictWinter", () => {
    const long = resolveProfile(A({ role: "only", trips: "monthly", charge: "home", area: "town", km: 150, back: true }))!;
    const range = presetsFor(long).filter((p) => p.field === "real_range_km");
    expect(range).toHaveLength(1);
    expect(range[0]).toMatchObject({ min: 340, from: "trip", tripKm: 300 });
    const strict = resolveProfile(A({ role: "only", trips: "monthly", charge: "home", area: "town", km: 150, back: true, strictWinter: true }))!;
    const winterPreset = presetsFor(strict).find((p) => p.field === "real_range_winter_km");
    expect(winterPreset).toMatchObject({ min: 340, from: "trip", tripKm: 300 });
    // High mild range (430 km) with poor winter range (280 km) fails strictWinter; 350 km winter passes.
    expect(presetCheck(row("poor-winter", { real_range_km: 430, real_range_winter_km: 280 }), winterPreset!)).toBe("fail");
    expect(presetCheck(row("good-winter", { real_range_km: 400, real_range_winter_km: 350 }), winterPreset!)).toBe("pass");
    // Missing winter range falls back to 80% of mild range (425 * 0.8 = 340 -> pass; 400 * 0.8 = 320 -> fail).
    expect(presetCheck(row("fallback-pass", { real_range_km: 425, real_range_winter_km: null }), winterPreset!)).toBe("pass");
    expect(presetCheck(row("fallback-fail", { real_range_km: 400, real_range_winter_km: null }), winterPreset!)).toBe("fail");
    const short = resolveProfile(A({ role: "only", trips: "monthly", charge: "home", area: "town", km: 50 }))!;
    expect(presetsFor(short).find((p) => p.field === "real_range_km")).toMatchObject({ min: 300, from: "road-tripper" });
  });

  it("a car short of the trip is not a pick", () => {
    const rp = resolveProfile(A({ role: "only", trips: "monthly", charge: "home", area: "town", km: 200, back: true }))!;
    const need = tripRangeMin(400);
    const p = presetsFor(rp).find((x) => x.from === "trip")!;
    expect(presetCheck(row("t1", { real_range_km: need - 10 }), p)).toBe("fail");
    expect(presetCheck(row("t2", { real_range_km: need }), p)).toBe("pass");
  });

  it("Decision 101 regression: France + 300 km + €25k includes Renault Mégane E-Tech EV60 with winter-stop pill", () => {
    const cat = getCatalogue();
    const scores = cat.shortlistScores();
    const used = cat.variantUsedPrices();
    const all = cat.rows().map((r) => toExploreRow(r, used, scores));
    const megane = all.find((r) => r.variant_id === "renault-megane-e-tech-gen1-ev60");
    if (!megane || !scores) return; // dev fixture fallback has no Mégane or release scores
    const rp = resolveProfile(A({ role: "main", trips: "few_a_year", charge: "home", area: "town", km: 300, back: false, strictWinter: false }))!;
    const res = rankHero(all, rp, { country: "FR", cond: "any", budget: 25000, filters: defaultFilters(), presetsOff: [], nowYear: 2026 }, { hasScores: true });
    expect(res.picks.some((p) => p.row.variant_id === "renault-megane-e-tech-gen1-ev60")).toBe(true);
    expect(needsWinterStop(megane, 300)).toBe(true);
    // Strict winter mode excludes it and diagnoseCar explains why
    const rpStrict = resolveProfile(A({ role: "main", trips: "few_a_year", charge: "home", area: "town", km: 300, back: false, strictWinter: true }))!;
    const resStrict = rankHero(all, rpStrict, { country: "FR", cond: "any", budget: 25000, filters: defaultFilters(), presetsOff: [], nowYear: 2026 }, { hasScores: true });
    expect(resStrict.picks.some((p) => p.row.variant_id === "renault-megane-e-tech-gen1-ev60")).toBe(false);
    const diag = diagnoseCar(megane, rpStrict, { country: "FR", cond: "any", budget: 25000, filters: defaultFilters(), presetsOff: [], nowYear: 2026 }, resStrict);
    expect(diag.status).toBe("filtered-out");
    if (diag.status === "filtered-out") expect(diag.reasons.some((r) => r.kind === "range" && r.strictWinter)).toBe(true);
  });
});

// T-179 (A-37 S7): count line distinguishes driving fits from priced fits within budget.
describe("hero count breakdown: pricedTotal and fitDriving (T-179)", () => {
  const on = { hasScores: true, ownerEras: {} };
  const q = (budget: number | null) => ({
    country: "NL" as const,
    cond: "any" as const,
    budget,
    filters: defaultFilters(),
    presetsOff: [] as string[],
    nowYear: 2026,
  });
  const ok = { dc_km_per_20min: 150, real_range_km: 400, boot_l: 450 };
  const model = (year: number, median: number): [number, number | null, number, number | null, number] => [year, null, median, null, 0];

  it("counts priced fits separately from over-budget and unpriced driving fits", () => {
    const cheap = scored(row("cheap", { model_id: "cheap", generation_id: "cheap-g", ...ok, used_bands: { NL: [model(2022, 20000)] } }), "road-tripper", 80);
    const dear = scored(row("dear", { model_id: "dear", generation_id: "dear-g", ...ok, used_bands: { NL: [model(2023, 45000)] } }), "road-tripper", 85);
    const unpriced = scored(row("unp", { model_id: "unp", generation_id: "unp-g", ...ok }), "road-tripper", 75);
    const farUnpriced = scored(row("far", { model_id: "far", generation_id: "far-g", ...ok, price_new: { DE: { amount: 90000, currency: "EUR" } } }), "road-tripper", 90);
    const gated = scored(row("gated", { model_id: "gated", generation_id: "gated-g", ...ok, used_bands: { NL: [model(2022, 45000)] } }), "road-tripper", 20, "ruled-out");
    const shortRange = scored(row("short", { model_id: "short", generation_id: "short-g", ...ok, real_range_km: 150, used_bands: { NL: [model(2022, 20000)] } }), "road-tripper", 60);

    const withBudget = rankHero([cheap, dear, unpriced, farUnpriced, gated, shortRange], roadTripper, q(30000), on);
    expect(withBudget.priced).toBe(1);
    expect(withBudget.pricedTotal).toBe(1);
    // cheap + dear + unpriced + farUnpriced = 4 models fit driving; gated and shortRange do not.
    expect(withBudget.fitDriving).toBe(4);
    expect(withBudget.qualifying).toBe(2); // cheap + unpriced

    const noBudget = rankHero([cheap, dear, unpriced, farUnpriced, gated, shortRange], roadTripper, q(null), on);
    expect(noBudget.pricedTotal).toBe(2); // cheap + dear
    expect(noBudget.fitDriving).toBe(4);
    expect(noBudget.qualifying).toBe(4);
  });

  it("keeps pricedTotal uncapped above TOP_N while priced stays capped at 10, and sorts all matching cars before TOP_N slicing", () => {
    const twelve = Array.from({ length: 12 }, (_, i) =>
      scored(
        row(`c${i}`, {
          model_id: `c${i}`,
          generation_id: `c${i}-g`,
          ...ok,
          real_range_winter_km: i === 0 ? 480 : 300 + i,
          used_bands: { NL: [model(2022, i === 0 ? 12000 : 20000 + i * 500)] },
        }),
        "road-tripper",
        60 + i,
      ),
    );
    const res = rankHero(twelve, roadTripper, q(30000), on);
    expect(res.priced).toBe(10);
    expect(res.pricedTotal).toBe(12);
    expect(res.fitDriving).toBe(12);
    expect(res.picks.some((p) => p.row.variant_id === "c0")).toBe(false);

    const byPrice = rankHero(twelve, roadTripper, { ...q(30000), sort: "price" }, on);
    expect(byPrice.picks[0]?.row.variant_id).toBe("c0");
    expect(byPrice.picks[0]?.rank).toBe(1);

    const byWinter = rankHero(twelve, roadTripper, { ...q(30000), sort: "winter" }, on);
    expect(byWinter.picks[0]?.row.variant_id).toBe("c0");
    expect(byWinter.picks[0]?.rank).toBe(1);
  });
});

describe("Used / New mode filtering & diagnosis (T-194)", () => {
  const on = { hasScores: true, ownerEras: {} };
  const ok = { dc_km_per_20min: 150, real_range_km: 400, boot_l: 450 };

  it("in New mode, ranks only on_sale_new cars by price_new and diagnoses discontinued cars as notNew without a bogus New budget reason", () => {
    const newCar = scored(
      row("new-ev", { model_id: "new-ev", generation_id: "new-ev-g", ...ok, on_sale_new: true, price_new: { NL: { amount: 39000, currency: "EUR" } } }),
      "road-tripper",
      80,
    );
    const oldCar = scored(
      row("old-ev", {
        model_id: "old-ev",
        generation_id: "old-ev-g",
        ...ok,
        on_sale_new: false,
        price_new: { NL: { amount: 65000, currency: "EUR" } },
        used_bands: { NL: [[2021, 18000, 20000, 22000, 0]] },
      }),
      "road-tripper",
      90,
    );
    const qNew = { country: "NL" as const, cond: "new" as const, budget: 40000, filters: defaultFilters(), presetsOff: [] as string[], nowYear: 2026 };
    const res = rankHero([newCar, oldCar], roadTripper, qNew, on);
    expect(res.picks.map((p) => p.row.variant_id)).toEqual(["new-ev"]);
    expect(res.picks[0]?.price).toMatchObject({ kind: "new", basis: "new", amount: 39000 });

    const diag = diagnoseCar(oldCar, roadTripper, qNew, res, { ownerEras: {} });
    expect(diag.status).toBe("filtered-out");
    if (diag.status === "filtered-out") {
      expect(diag.reasons.some((r) => r.kind === "notNew")).toBe(true);
      expect(diag.reasons.some((r) => r.kind === "budget")).toBe(false);
    }
  });
});


