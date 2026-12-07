"use client";
// Slide-over provenance & licences drawer (T-191, Decision 099): keeps car cards scannable while
// preserving 100% traceability (source, retrieval date, confidence, licence, photo credit & Nerd score).
import { useEffect, useRef } from "react";
import type { Currency } from "@ev/schema";
import type { T } from "@/i18n/t";
import type { ExploreRow, SourceEntry } from "@/lib/explore-data";
import { formatMoney, formatNumber, formatYears } from "@/lib/format";
import { licenceUrl } from "@/lib/licence-url";
import { nerdValue } from "@/lib/nerd-value";
import { priceHowText } from "@/lib/price-how";
import type { HeroPick, PriceFit } from "@/lib/shortlist";
import type { Level } from "@/lib/state";
import type { PhotoRef } from "./CarPhoto";
import { trapTab } from "./focus-trap";
import { Num } from "./Num";
import { numLabels } from "./num-labels";

export interface SourcesDrawerProps {
  pick: { row: ExploreRow; price: PriceFit | null; result?: HeroPick["result"] } | null;
  photo?: PhotoRef | null;
  currency: Currency;
  locale: string;
  level: Level;
  release: number;
  sources: Record<string, SourceEntry>;
  t: T;
  onClose: () => void;
}

export function SourcesDrawer({ pick, photo, currency, locale, level, release, sources, t, onClose }: SourcesDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!pick) return;
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!e.defaultPrevented) onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) trapTab(e, dialogRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [pick]);

  if (!pick) return null;
  const { row, price, result } = pick;
  const labels = numLabels(t);
  const name = `${row.make_name} ${row.model_name} ${row.variant_name}`;
  const deed = licenceUrl(photo?.licence);

  return (
    <div
      className="evs-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
      data-testid="sources-drawer"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sources-drawer-title"
        className="evs-drawer"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">
              {t("finder.sources.title")}
            </p>
            <h2 id="sources-drawer-title" className="mt-1 text-xl font-bold text-[var(--ink)]">
              {name}
            </h2>
            <p className="text-sm text-[var(--ink-2)] tabular-nums">
              {row.generation_name} · {formatYears(row.year_start, row.year_end, t("years.now"))} · Release {release}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("finder.sources.close")}
            className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-lg font-bold text-[var(--ink)] hover:bg-[var(--surface-sunk)]"
            data-testid="sources-drawer-close"
          >
            ×
          </button>
        </div>

        <section className="mt-5">
          <h3 className="text-sm font-semibold text-[var(--ink)]">{t("finder.sources.metrics")}</h3>
          <dl className="mt-3 divide-y divide-[var(--line)] text-sm">
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("finder.bar.winter")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.real_range_winter_km} unit="km" digits={0} provenance={row.provenance.real_range_winter_km} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("detail.rangeBar.mild")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.real_range_km} unit="km" digits={0} provenance={row.provenance.real_range_km} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("detail.rangeBar.wltp")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.wltp_range_km} unit="km" digits={0} provenance={row.provenance.wltp_range_km} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("finder.bar.dc")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.dc_km_per_20min} unit="km" digits={0} provenance={row.provenance.dc_km_per_20min} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("finder.bar.boot")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.boot_l} unit="L" digits={0} provenance={row.provenance.boot_l} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2.5">
              <dt className="text-[var(--ink-2)]">{t("detail.kpi.battery")}</dt>
              <dd className="text-right font-medium tabular-nums">
                <Num value={row.battery_kwh_net} unit="kWh" digits={1} provenance={row.provenance.battery_kwh_net} sources={sources} locale={locale} labels={labels} level="nerd" />
              </dd>
            </div>
          </dl>
        </section>

        {price ? (
          <section className="mt-5 border-t border-[var(--line)] pt-4">
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              {price.kind === "new" ? t("finder.sources.priceNew") : t("finder.sources.price")}
            </h3>
            <p className="mt-1.5 text-sm font-semibold tabular-nums text-[var(--ink)]">
              {price.low !== null && price.high !== null
                ? `${formatMoney(price.low, currency, locale)} – ${formatMoney(price.high, currency, locale)}`
                : formatMoney(price.amount, currency, locale)}
              {" · "}
              {price.kind === "new" ? t("hero.cond.new") : formatYears(price.yearFrom, price.yearTo, t("years.now"))}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-2)]">
              {price.kind === "new"
                ? t("finder.sources.newListNote")
                : (priceHowText(price, t, locale, (n) => formatMoney(n, currency, locale), sources, currency) ??
                    (price.estimate ? t("num.estimate") : t("filters.used")))}
            </p>
          </section>
        ) : null}

        {photo ? (
          <section className="mt-5 border-t border-[var(--line)] pt-4" data-testid="drawer-photo-credit">
            <h3 className="text-sm font-semibold text-[var(--ink)]">{t("finder.sources.photo")}</h3>
            <p className="mt-1.5 text-xs text-[var(--ink-2)]">{photo.credit}</p>
            <p className="mt-1 flex flex-wrap gap-3 text-xs">
              <a href={photo.pageUrl} target="_blank" rel="noopener nofollow" className="text-[var(--link)] underline underline-offset-2">
                {t("photo.page")}
              </a>
              {deed ? (
                <a href={deed} target="_blank" rel="noopener nofollow" className="text-[var(--link)] underline underline-offset-2">
                  {t("photo.licence")}
                </a>
              ) : null}
            </p>
          </section>
        ) : null}

        {result && level === "nerd" ? (
          <section className="mt-5 border-t border-[var(--line)] pt-4" data-testid="drawer-nerd-score">
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              {t("finder.sources.nerd")} · {formatNumber(result.score, locale, 1)}/100 ({result.band})
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--ink-2)]">
              {result.factors.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-2">
                  <span>{f.id}</span>
                  <span className="tabular-nums font-medium text-[var(--ink)]">
                    {nerdValue({ field: f.field, raw: f.raw }, t, locale)} · w={f.weight}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
