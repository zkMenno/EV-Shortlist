import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { buildPopularUsed, IN_FILE, OUT_FILE } from "../../scripts/popular-used.mjs";
import type { ExploreRow } from "./explore-data";
import { minusSign, popularTitles, popularUsedCards } from "./popular-used";

const row = (generation_id: string, variant_id: string, extra: Partial<ExploreRow> = {}) =>
  ({ generation_id, variant_id, make_id: "m", make_name: "M", model_name: "X", generation_name: generation_id, year_start: 2020, year_end: 2023, provenance: {}, ...extra }) as unknown as ExploreRow;


const METHOD = { registration_top: 40, owner_points: { shortlist: 20, consider: 10, unrated: 0, ruled_out: -10 }, favourite_bonus: 5 };

describe("popularUsedCards", () => {
  const list = {
    landing_count: 2,
    generations: [
      { generation_id: "a", why: "first" },
      { generation_id: "no-rows", why: "listed but not in the release" },
      { generation_id: "b", why: "second" },
      { generation_id: "c", why: "third" },
    ],
  };

  it("keeps the editorial order, skips generations without rows and still fills landing_count", () => {
    const cards = popularUsedCards([row("c", "c1"), row("b", "b1"), row("a", "a1"), row("a", "a2")], "NL", list);
    expect(cards.map((c) => c.card.generation_id)).toEqual(["a", "b"]);
    expect(cards.map((c) => c.why)).toEqual(["first", "second"]);
    expect(cards[0]!.card.rows).toHaveLength(2);
  });

  it("shows fewer cards rather than empty ones when the release has too few", () => {
    expect(popularUsedCards([row("c", "c1")], "NL", list).map((c) => c.card.generation_id)).toEqual(["c"]);
    expect(popularUsedCards([], "NL", list)).toEqual([]);
  });
});

describe("popularTitles (T-171)", () => {
  const card = (make_name: string, model_name: string, generation_name: string, yearStart = 2020, yearEnd: number | null = 2023) =>
    ({ card: { lead: { make_name, model_name, generation_name }, yearStart, yearEnd } }) as unknown as Parameters<typeof popularTitles>[0][number];

  it("keeps 'Make Model' when the name is unique on the landing", () => {
    expect(popularTitles([card("Skoda", "Enyaq", "Enyaq"), card("Kia", "EV6", "EV6 (Gen 1)")])).toEqual([
      { title: "Skoda Enyaq", withGeneration: false },
      { title: "Kia EV6", withGeneration: false },
    ]);
  });

  it("tells two generations of one model apart: Kia Niro EV gen 1 and gen 2, Hyundai Kona Electric OS and SX2", () => {
    const t = popularTitles([
      card("Kia", "Niro EV", "Niro EV (Gen 2, SG2)"),
      card("Kia", "Niro EV", "e-Niro (Gen 1, DE)"),
      card("Hyundai", "Kona Electric", "Kona Electric (SX2)"),
      card("Hyundai", "Kona Electric", "Kona Electric (OS)"),
    ]);
    expect(t.map((x) => x.title)).toEqual(["Kia Niro EV (Gen 2, SG2)", "Kia e-Niro (Gen 1, DE)", "Hyundai Kona Electric (SX2)", "Hyundai Kona Electric (OS)"]);
    expect(new Set(t.map((x) => x.title)).size).toBe(4);
    expect(t.every((x) => x.withGeneration)).toBe(true);
  });

  it("falls back to the years when the generation name adds nothing", () => {
    const t = popularTitles([card("Mg", "Zs", "Zs", 2018, 2021), card("Mg", "Zs", "Zs", 2022, null)]);
    expect(t.map((x) => x.title)).toEqual(["Mg Zs (2018–2021)", "Mg Zs (2022–)"]);
  });
});

describe("minusSign (T-171)", () => {
  it("turns a leading hyphen into a minus sign and leaves other text alone", () => {
    expect(minusSign("-10")).toBe("\u221210");
    expect(minusSign("20")).toBe("20");
    expect(minusSign("10-20")).toBe("10-20");
  });
});

describe("scripts/popular-used.mjs", () => {
  it("the committed JSON matches data/editorial/popular_used.yaml (run node scripts/popular-used.mjs)", () => {
    const doc = yaml.load(readFileSync(IN_FILE, "utf8"), { schema: yaml.CORE_SCHEMA });
    expect(readFileSync(OUT_FILE, "utf8")).toBe(`${JSON.stringify(buildPopularUsed(doc), null, 2)}\n`);
  });

  it("passes the method numbers through for 'How we pick these' and refuses a method without them (T-169)", () => {
    const doc = { schema: "editorial-popular-used/v1", method: { landing_count: 1, ...METHOD }, generations: [{ order: 1, generation_id: "a", why: "x" }] };
    expect(buildPopularUsed(doc).method).toEqual({ registration_top: 40, owner_points: { shortlist: 20, consider: 10, ruled_out: -10 }, favourite_bonus: 5 });
    expect(() => buildPopularUsed({ ...doc, method: { landing_count: 1, ...METHOD, favourite_bonus: "5" } })).toThrow(/favourite_bonus/);
    expect(() => buildPopularUsed({ ...doc, method: { landing_count: 1 } })).toThrow(/registration_top/);
  });

  it("refuses rows without an id or a why line, duplicates and a missing landing_count", () => {
    const base = { schema: "editorial-popular-used/v1", method: { landing_count: 2 } };
    expect(() => buildPopularUsed({ ...base, generations: [{ order: 1, generation_id: "a" }] })).toThrow(/why/);
    expect(() => buildPopularUsed({ ...base, generations: [{ order: 1, why: "x" }] })).toThrow(/generation_id/);
    expect(() =>
      buildPopularUsed({ ...base, generations: [{ order: 1, generation_id: "a", why: "x" }, { order: 2, generation_id: "a", why: "y" }] }),
    ).toThrow(/twice/);
    expect(() => buildPopularUsed({ schema: base.schema, generations: [] })).toThrow(/landing_count/);
    expect(() => buildPopularUsed({ ...base, schema: "other" })).toThrow(/schema/);
  });

  it("orders by the file's order field, not by position", () => {
    const out = buildPopularUsed({
      schema: "editorial-popular-used/v1",
      method: { landing_count: 1, ...METHOD },
      generations: [{ order: 2, generation_id: "b", why: "two" }, { order: 1, generation_id: "a", why: "one" }],
    });
    expect(out.generations.map((g) => g.generation_id)).toEqual(["a", "b"]);
  });
});
