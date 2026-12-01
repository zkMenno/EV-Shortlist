// Used price by build year for one variant in one country (T-094, data T-081 used_prices.json).
// Server component. Model bands are estimates (list price × value kept at that age) and say so;
// low-confidence bands say why. Basis source, date and licence sit below (T-175); Nerd mode adds
// the per-row list price × kept share. Rows run newest first.
import type { Currency } from "@ev/schema";
import { Fragment } from "react";
import { LevelGate } from "@/components/LevelGate";
import { InfoTip } from "@/components/Term";
import { fxBaseCountry, safeSourceUrl, type SourceMeta } from "@/lib/explore-data";
import { formatMoney, formatNumber } from "@/lib/format";
import { curveDescription, fxRate } from "@/lib/price-how";
import type { VariantBand } from "@/lib/variant-prices";
import type { PageCtx } from "../_lib/context";

const NERD = ["nerd"] as const;

function SourceLink({ name, url }: { name: string; url?: string | null }) {
  const href = safeSourceUrl(url);
  if (!href) return <>{name}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-800 underline underline-offset-2">
      {name}
    </a>
  );
}

/** Deduplicated basis provenance entries for a variant's used-price panel (T-175). */
function basisSources(rows: VariantBand[]) {
  const estimates = new Map<string, { b: VariantBand; listIds: Set<string> }>();
  const bands = new Map<string, VariantBand>();
  for (const b of rows) {
    if (b.basis === "estimate") {
      const key = `${b.curve ?? ""}|${b.curve_fitted_on.join(",")}|${b.source?.name ?? ""}|${b.date ?? ""}|${b.source?.licence ?? ""}`;
      const cur = estimates.get(key) ?? { b, listIds: new Set<string>() };
      for (const id of b.list_source_ids) cur.listIds.add(id);
      estimates.set(key, cur);
    } else {
      const key = `${b.scope ?? ""}|${b.source?.name ?? ""}|${b.date ?? ""}|${b.source?.licence ?? ""}`;
      if (!bands.has(key)) bands.set(key, b);
    }
  }
  return { estimates: [...estimates.values()], bands: [...bands.values()] };
}

export function UsedByYear({ ctx, bands, currency }: { ctx: PageCtx; bands: VariantBand[]; currency: Currency }) {
  const { t } = ctx;
  const unknown = t("hero.card.notKnown");
  const money = (n: number) => formatMoney(n, currency, ctx.locale);
  const rows = [...bands].sort((a, b) => b.build_year - a.build_year);
  const anyEstimate = rows.some((b) => b.estimate);
  const anyLow = rows.some((b) => b.confidence === "low");
  const { estimates, bands: counted } = basisSources(rows);
  // T-182 (Decision 093): rows whose list price is another country's € list price, converted at the
  // ECB annual rate, carry the same label as the hero and cards, with the rate per row; the tooltip and
  // the rate's source sit once below.
  const fx = rows.find((b) => b.list_fx)?.list_fx ?? null;
  const region = (cc: string | null) => {
    try {
      return (cc && new Intl.DisplayNames([ctx.locale], { type: "region" }).of(cc)) || t("usedYear.otherCountry");
    } catch {
      return cc ?? t("usedYear.otherCountry");
    }
  };
  const resolveListSource = (id: string): SourceMeta => ctx.sources[id] ?? { name: id };

  return (
    <div data-testid="used-by-year">
      <ul className="grid gap-0.5 tabular-nums">
        {rows.map((b) => (
          <li key={b.build_year}>
            <span className="font-medium">{b.build_year}</span>:{" "}
            {b.p25 !== null && b.p75 !== null ? t("usedYear.range", { low: money(b.p25), high: money(b.p75) }) : t("usedYear.about", { amount: money(b.median) })}
            {b.list_fx ? (
              <span className="text-xs text-slate-700" data-testid="used-by-year-converted">
                {" "}
                · {t("usedYear.converted", { label: t("price.converted"), country: region(fxBaseCountry(b.list_basis)), rate: fxRate(b.list_fx.rate, currency, ctx.locale), year: b.list_fx.year })}
              </span>
            ) : b.confidence === "low" ? (
              <span className="text-slate-700"> *</span>
            ) : null}
            {b.samples > 0 ? <span className="text-xs text-slate-700"> · {t("usedYear.samples", { n: b.samples })}</span> : null}
            {b.basis === "estimate" && b.list_price !== null && b.kept_share !== null ? (
              <LevelGate show={NERD}>
                <span className="block text-[0.7rem] leading-4 text-slate-700" data-testid="used-by-year-nerd">
                  {t("usedYear.rowNerd", {
                    list: money(b.list_price),
                    kept: `${formatNumber(b.kept_share * 100, ctx.locale, 0)} %`,
                  })}
                </span>
              </LevelGate>
            ) : null}
          </li>
        ))}
      </ul>
      {anyEstimate ? <p className="mt-1 text-xs text-slate-700">{t("usedYear.estimate")}</p> : null}
      {anyLow && rows.some((b) => b.confidence === "low" && !b.list_fx) ? <p className="mt-0.5 text-xs text-slate-700">* {t("usedYear.low")}</p> : null}
      {estimates.map(({ b, listIds }, i) => {
        const meta = [b.date ?? unknown, b.source?.licence].filter(Boolean).join(", ");
        const listSources = [...listIds].map((id) => ({ id, ...resolveListSource(id) }));
        return (
          <p key={`est-${i}`} className="mt-1 text-xs text-slate-700" data-testid="used-by-year-source">
            {t("usedYear.basisEstimate", { curve: curveDescription(b.curve, b.curve_fitted_on, t, ctx.locale) })}
            <SourceLink name={b.source?.name ?? unknown} url={b.source?.url} /> ({meta}).{" "}
            {t("usedYear.listSources")}
            {listSources.length ? (
              listSources.map((s, j) => (
                <Fragment key={s.id}>
                  {j > 0 ? ", " : null}
                  <SourceLink name={s.name} url={s.url} />
                  {s.licence ? ` (${s.licence})` : ""}
                </Fragment>
              ))
            ) : (
              unknown
            )}
            .
          </p>
        );
      })}
      {counted.map((b, i) => (
        <p key={`band-${i}`} className="mt-1 text-xs text-slate-700" data-testid="used-by-year-source">
          {t(b.scope === "generation" ? "usedYear.basisBandGen" : "usedYear.basisBand", { date: b.date ?? unknown })}
          <SourceLink name={b.source?.name ?? unknown} url={b.source?.url} />
          {b.source?.licence ? ` (${b.source.licence})` : ""}.
        </p>
      ))}
      {fx ? (
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1 text-xs text-slate-700" data-testid="used-by-year-fx-source">
          <span className="inline-flex items-center gap-1">
            {t("price.converted")}
            <InfoTip label={t("price.converted")} text={{ about: t("term.about"), learnMore: t("term.learnMore") }}>
              {t("price.converted.tip")}
            </InfoTip>
          </span>
          <span>{t("usedYear.fxSource", { source: fx.source?.name ?? "—", date: fx.source?.date ?? "—" })}</span>
        </p>
      ) : null}
    </div>
  );
}
