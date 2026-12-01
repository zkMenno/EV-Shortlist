import type { FieldProvenance } from "@ev/schema";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getT } from "@/i18n";
import { safeSourceUrl } from "@/lib/explore-data";
import { numLabels } from "./num-labels";
import { Num } from "./Num";

const labels = numLabels(getT("en"));
const prov: FieldProvenance = { source_ids: ["rdw", "openev"], confidence: "high", agreeing_sources: 2 };
const sources = {
  rdw: { name: "RDW Open Data", licence: "CC0-1.0", url: "https://opendata.rdw.nl/d/8ys7-d773" },
  openev: { name: "Open EV Data", licence: "CDLA-Permissive-2.0", url: "https://github.com/open-ev-data/open-ev-data-dataset" },
};

describe("safeSourceUrl", () => {
  it("allows http(s) URLs and rejects unsafe or empty values", () => {
    expect(safeSourceUrl("https://opendata.rdw.nl/d/8ys7-d773")).toBe("https://opendata.rdw.nl/d/8ys7-d773");
    expect(safeSourceUrl("http://example.com/spec")).toBe("http://example.com/spec");
    expect(safeSourceUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeSourceUrl("/relative/path")).toBeUndefined();
    expect(safeSourceUrl("")).toBeUndefined();
    expect(safeSourceUrl(null)).toBeUndefined();
  });
});

describe("Num provenance licence and links (T-175, A-38 N7)", () => {
  it("shows unique source licences in the popover and in Nerd mode inline", () => {
    const html = renderToStaticMarkup(
      <Num value={420} unit="km" provenance={prov} sources={sources} locale="en-GB" labels={labels} level="nerd" asOf="2026-11-30" />,
    );
    expect(html).toContain('data-testid="num-licence"');
    expect(html).toContain("CC0-1.0, CDLA-Permissive-2.0");
    expect(html).toContain('data-testid="num-nerd"');
    expect(html).toContain("RDW Open Data, Open EV Data · high · 2026-11-30 · CC0-1.0, CDLA-Permissive-2.0");
  });

  it("adds no hidden anchor tags while the popover is closed (preserves Tab stops)", () => {
    const html = renderToStaticMarkup(
      <Num value={420} unit="km" provenance={prov} sources={sources} locale="en-GB" labels={labels} />,
    );
    expect(html).not.toContain('data-testid="num-source-link"');
    expect(html).toContain("RDW Open Data, Open EV Data");
  });

  it("still works with plain string sources (backwards compatible)", () => {
    const html = renderToStaticMarkup(
      <Num value={420} unit="km" provenance={{ source_ids: ["rdw"], confidence: "high" }} sources={{ rdw: "RDW Open Data" }} locale="en-GB" labels={labels} />,
    );
    expect(html).toContain("RDW Open Data");
    expect(html).not.toContain('data-testid="num-licence"');
  });
});
