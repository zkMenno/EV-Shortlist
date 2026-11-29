// T-182 (Decision 093): UK used price bands built from another country's € list price, converted at
// the ECB annual rate, are labelled as estimates from the EU list price; bands on a cited GBP list
// price are not. Shapes as release 5 writes them (pipeline/ev_pipeline/derive/used_price.py).
import { describe, expect, it } from "vitest";
import en from "@/i18n/en.json";
import { BAND_FX, compactBands, fxBaseCountry, type ExploreRow } from "./explore-data";
import { usedSpan } from "./generation-cards";
import { priceHowText } from "./price-how";
import { variantFit } from "./shortlist";
import { parseVariantUsedPrices } from "./variant-prices";

const ECB = {
  name: "ECB euro foreign exchange reference rates, annual average, pound sterling (EXR.A.GBP.EUR.SP00.A)",
  url: "https://data.ecb.europa.eu/data/datasets/EXR/EXR.A.GBP.EUR.SP00.A",
  date: "2026-11-28",
  terms: "ECB statistics: reuse permitted with the source acknowledged",
};
const base = (y: number, median: number, extra: Record<string, unknown>) => ({
  build_year: y, p25: median - 3000, median, p75: median + 3000, samples: 0, method: "model", basis: "estimate", estimate: true,
  curve: "fitted", curve_fitted_on: ["BE", "NL"], date: "2026-11-17", age_years: 2026 - y, kept_share: 0.674, list_source_ids: ["manual"],
  source: { name: "Depreciation curve fitted on our own used price samples (T-113)", ref: "pipeline/ev_pipeline/derive/used_price_params.yaml#fitted", licence: "CC-BY-4.0" },
  currency: "GBP", ...extra,
});
// Converted: the German € list price, UK VAT, × ECB 2024 rate (release 5: 556 of 566 UK bands).
const converted = base(2024, 44400, { confidence: "low", list_price: 66000, list_basis: "from_de_vat_fx_adjusted", list_fx: { rate: 0.84662, year: 2024, per: "EUR", source: ECB } });
// Cited GBP list price for that year: no conversion, no label.
const cited = base(2022, 25100, { confidence: "medium", list_price: 46700, list_basis: "year" });
const doc = { variants: [{ variant_id: "v", bands: { UK: [converted, cited] } }] };

const t = ((k: string, v: Record<string, string | number> = {}) =>
  ((en as Record<string, string>)[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? `{${x}}`))) as never;

describe("UK bands from a converted € list price (T-182, Decision 093)", () => {
  const per = parseVariantUsedPrices(doc).get("v")!;
  const bands = compactBands(per)!;
  const row = { variant_id: "v", generation_id: "g", model_id: "m", year_start: 2020, year_end: 2025, used_bands: bands } as unknown as ExploreRow;

  it("parses list_fx and list_basis; the cited band has none", () => {
    const [c22, c24] = per.UK!;
    expect(c24!.list_fx).toEqual({ rate: 0.84662, year: 2024, source: { name: ECB.name, url: ECB.url, date: ECB.date } });
    expect(c24!.list_basis).toBe("from_de_vat_fx_adjusted");
    expect(c22!.list_fx).toBeNull();
    expect(c22!.list_basis).toBe("year");
    expect(fxBaseCountry("from_de_vat_fx_adjusted")).toBe("DE");
    expect(fxBaseCountry("from_nl_vat_adjusted")).toBeNull();
  });
  it("a malformed list_fx (no rate, or not per EUR) is dropped, never guessed", () => {
    const bad = parseVariantUsedPrices({ variants: [{ variant_id: "b", bands: { UK: [base(2024, 30000, { list_fx: { year: 2024, per: "EUR" } }), base(2023, 29000, { list_fx: { rate: 1.17, year: 2023, per: "GBP" } })] } }] }).get("b")!;
    expect(bad.UK!.map((b) => b.list_fx)).toEqual([null, null]);
  });
  it("the compact band carries the FX flag and the rate, its year, source, date and the € country", () => {
    const [b22, b24] = bands.UK!;
    expect(b24![4] & BAND_FX).toBe(BAND_FX);
    // The rate's link stays out of the browser catalogue (review S4: it isn't shown there).
    expect(b24![5]!.fx).toEqual({ r: 0.84662, y: 2024, s: ECB.name, d: ECB.date, cc: "DE" });
    expect(b22![4] & BAND_FX).toBe(0);
    expect(b22![5]!.fx).toBeUndefined();
  });
  it("the hero price is marked converted only on the converted band", () => {
    expect(variantFit(row, "UK", 50000, { from: 2024, to: 2024 })).toMatchObject({ basis: "estimate", amount: 44400, converted: true });
    const fit22 = variantFit(row, "UK", 50000, { from: 2022, to: 2022 })!;
    expect(fit22).toMatchObject({ basis: "estimate", amount: 25100 });
    expect(fit22.converted).toBeUndefined();
  });
  it("Nerd mode names the ECB rate, its year, the source and its date, and the € list price country", () => {
    const fit = variantFit(row, "UK", 50000, { from: 2024, to: 2024 })!;
    const s = priceHowText(fit, t, "en-GB", (n) => `£${n}`, { manual: "Maker price lists" }, "GBP")!;
    // Review S3: the converted figure says so right where it stands.
    expect(s).toContain("£66000 (converted from euros, see below)");
    expect(s).toContain("List price source: Maker price lists");
    expect(s).toContain("List price country: Germany (in euros, its VAT swapped for UK VAT)");
    expect(s).toContain("ECB 2024 annual average rate of £0.8466 per €.");
    expect(s).toContain(`Rate source: ${ECB.name}, retrieved 2026-11-28.`);
    const s22 = priceHowText(variantFit(row, "UK", 50000, { from: 2022, to: 2022 })!, t, "en-GB", (n) => `£${n}`, {}, "GBP")!;
    expect(s22).not.toContain("ECB");
    expect(s22).not.toContain("converted");
  });
  it("Explore cards: the span is converted when any band in scope is", () => {
    expect(usedSpan([row], "UK", { yearMin: 2024 })!.converted).toBe(true);
    expect(usedSpan([row], "UK", { yearMax: 2022 })!.converted).toBeUndefined();
  });
  it("English strings exist for the label, its tooltip and the Nerd line", () => {
    for (const k of ["price.converted", "price.converted.tip", "hero.card.fxHow", "usedYear.converted", "usedYear.fxSource", "usedYear.otherCountry"]) {
      expect((en as Record<string, string>)[k], k).toBeTruthy();
    }
    expect((en as Record<string, string>)["price.converted"]).toBe("Estimate from EU list price");
  });
});
