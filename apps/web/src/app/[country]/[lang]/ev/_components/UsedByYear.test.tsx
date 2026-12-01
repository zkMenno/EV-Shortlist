import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { VariantBand } from "@/lib/variant-prices";
import { pageCtx } from "../_lib/context";
import { UsedByYear } from "./UsedByYear";

const ctx = pageCtx("de", "en");

const baseBand: VariantBand = {
  build_year: 2023,
  p25: 32000,
  median: 36000,
  p75: 40000,
  currency: "EUR",
  samples: 0,
  method: "model",
  estimate: true,
  confidence: "medium",
  basis: "estimate",
  scope: null,
  curve: "fitted",
  curve_fitted_on: ["BE", "NL"],
  source: {
    name: "Depreciation curve fitted on our own used price samples (T-113)",
    url: null,
    ref: "pipeline/ev_pipeline/derive/used_price_params.yaml#fitted",
    licence: "CC-BY-4.0",
  },
  date: "2026-11-17",
  list_price: 55000,
  list_source_ids: ["openev"],
  kept_share: 0.65,
  list_basis: "year",
  list_fx: null,
};

describe("UsedByYear basis source, date and licence (T-175)", () => {
  it("names curve, curve source, date, licence and list price source for estimate rows (deduplicated)", () => {
    const html = renderToStaticMarkup(
      <UsedByYear ctx={ctx} bands={[baseBand, { ...baseBand, build_year: 2022, median: 31000, p25: 27000, p75: 35000 }]} currency="EUR" />,
    );
    const matches = html.match(/data-testid="used-by-year-source"/g) ?? [];
    expect(matches).toHaveLength(1);
    expect(html).toContain("Depreciation curve fitted on our own used price samples (T-113)");
    expect(html).toContain("2026-11-17");
    expect(html).toContain("CC-BY-4.0");
    expect(html).toContain("List price source:");
    expect(html).toContain("Open EV Data");
  });

  it("names sample source (as a clickable link), date and licence for counted bands", () => {
    const counted: VariantBand = {
      ...baseBand,
      samples: 32,
      method: "samples",
      estimate: false,
      basis: "band",
      scope: "generation",
      curve: null,
      curve_fitted_on: [],
      source: {
        name: "Marktplaats search results (public result pages only, Decision 060)",
        url: "https://www.marktplaats.nl/l/auto-s/q/audi+q4+e-tron/",
        ref: null,
        licence: "none (site terms of service)",
      },
      date: "2026-11-15",
      list_price: null,
      list_source_ids: [],
      kept_share: null,
      list_basis: null,
    };
    const html = renderToStaticMarkup(<UsedByYear ctx={ctx} bands={[counted]} currency="EUR" />);
    expect(html).toContain('data-testid="used-by-year-source"');
    expect(html).toContain("counted listings across this generation (2026-11-15)");
    expect(html).toContain('href="https://www.marktplaats.nl/l/auto-s/q/audi+q4+e-tron/"');
    expect(html).toContain("none (site terms of service)");
  });
});
