// Nerd-mode price provenance for the hero cards and car pages (Decision 064, T-115, T-175). Pure, client-safe.
import type { T } from "@/i18n/t";
import { sourceName, type SourceEntry } from "./explore-data";
import { formatNumber } from "./format";
import type { PriceFit } from "./shortlist";

/** "NL" → "Netherlands" / "Nederland" in the page's language; the code itself if Intl can't say. */
function regionName(cc: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(cc.toUpperCase()) ?? cc;
  } catch {
    return cc;
  }
}

/** "£0.8466" per €: four decimals, in the band's currency when known (T-182; also the variant page and Explore cards). */
export function fxRate(r: number, currency: string | undefined, locale: string): string {
  try {
    if (currency) return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(r);
  } catch {
    /* unknown currency code: plain number below */
  }
  return formatNumber(r, locale, 4);
}

/** Human-readable description of a depreciation curve id + countries it was fitted on. */
export function curveDescription(curve: string | null | undefined, fittedOn: readonly string[] | undefined, t: T, locale: string): string {
  const unknown = t("hero.card.notKnown");
  const on = (fittedOn ?? []).map((cc) => regionName(cc, locale)).join(", ");
  const [kind, segment] = (curve ?? "").split(":");
  if (kind === "fitted") {
    return t(segment ? "hero.card.curveFittedSegment" : "hero.card.curveFitted", { countries: on || unknown, segment: segment ?? "" });
  }
  if (kind === "published") return t("hero.card.curvePublished");
  return unknown;
}

/**
 * Nerd mode (Decision 064): how the price was made and where it comes from, built from the release
 * row's own fields (basis, scope, curve, curve_fitted_on, source, date), never a fixed citation.
 */
export function priceHowText(p: PriceFit, t: T, locale: string, money: (n: number) => string, sources: Record<string, SourceEntry>, currency?: string): string | null {
  const unknown = t("hero.card.notKnown");
  const h = p.how ?? {};
  const date = h.date ?? unknown;
  if (p.basis === "estimate") {
    const curve = curveDescription(h.curve, h.on, t, locale);
    const how = t("hero.card.estimateHow", {
      // T-182 review S3: a converted list price says so right next to the figure.
      list: h.list ? (h.fx ? `${money(h.list)} ${t("hero.card.listConverted")}` : money(h.list)) : unknown,
      kept: h.kept ? `${formatNumber(h.kept * 100, locale, 0)} %` : unknown,
      curve,
      source: h.src ?? unknown,
      date,
      sources: (h.ls ?? []).map((id) => sourceName(sources, id)).join(", ") || unknown,
    });
    // T-182 (Decision 093): a list price converted from another country's € list price names the
    // ECB rate, its year, the rate's source and date, all from the band's own `list_fx`.
    if (!h.fx) return how;
    return `${how} ${t("hero.card.fxHow", {
      country: h.fx.cc ? regionName(h.fx.cc, locale) : unknown,
      year: h.fx.y,
      rate: fxRate(h.fx.r, currency, locale),
      source: h.fx.s ?? unknown,
      date: h.fx.d ?? unknown,
    })}`;
  }
  if (p.basis === "band") {
    const source = h.src ?? ((p.sourceIds ?? []).map((id) => sourceName(sources, id)).join(", ") || unknown);
    const n = h.n ?? p.samples;
    return t(p.scope === "generation" ? "hero.card.bandHowGeneration" : "hero.card.bandHow", { n: n ? formatNumber(n, locale, 0) : unknown, source, date });
  }
  return null;
}
