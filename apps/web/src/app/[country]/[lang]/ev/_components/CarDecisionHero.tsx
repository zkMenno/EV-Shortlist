// Decision-first hero banner, 4 KPI tiles, Mild vs Winter (-10 °C) vs WLTP range bar, and
// "Good for / Watch out for" summary for generation and variant pages (T-191, Decision 099).
// Pure server component: adds 0 KB to the browser JS bundle. Full clickable <LevelNum> provenance
// lives right below in the spec table so KPI tiles stay scannable without duplicate popovers.
import type { PublishedVariant } from "@ev/schema";
import { CarFigure, photoText, type PhotoRef } from "@/components/CarPhoto";
import { DASH, formatNumber } from "@/lib/format";
import type { PageCtx } from "../_lib/context";

interface Props {
  ctx: PageCtx;
  row: PublishedVariant;
  photo: PhotoRef | null | undefined;
  alt: string;
  testId?: string;
}

function pct(val: number | null | undefined, max: number): number {
  if (typeof val !== "number" || !Number.isFinite(val) || val <= 0 || max <= 0) return 0;
  return Math.min(100, Math.max(4, Math.round((val / max) * 100)));
}

function fmt(val: number | null | undefined, unit: string, locale: string, digits = 0): string {
  if (typeof val !== "number" || !Number.isFinite(val)) return DASH;
  return `${formatNumber(val, locale, digits)} ${unit}`;
}

export function CarDecisionHero({ ctx, row, photo, alt, testId = "car-hero-photo" }: Props) {
  const { t, locale } = ctx;
  const winter = row.real_range_winter_km ?? null;
  const mild = row.real_range_km ?? null;
  const wltp = row.wltp_range_km ?? null;
  const maxRange = Math.max(winter ?? 0, mild ?? 0, wltp ?? 0, 1);

  const goodFor: string[] = [];
  const watchOut: string[] = [];

  if (typeof winter === "number" && winter >= 320) {
    goodFor.push(t("detail.good.longWinter", { km: formatNumber(winter, locale, 0) }));
  } else if (typeof winter === "number" && winter < 240) {
    watchOut.push(t("detail.watch.shortWinter", { km: formatNumber(winter, locale, 0) }));
  }

  if (typeof row.dc_km_per_20min === "number" && row.dc_km_per_20min >= 180) {
    goodFor.push(t("detail.good.fastDc", { km: formatNumber(row.dc_km_per_20min, locale, 0) }));
  } else if (typeof row.dc_km_per_20min === "number" && row.dc_km_per_20min < 110) {
    watchOut.push(t("detail.watch.slowDc", { km: formatNumber(row.dc_km_per_20min, locale, 0) }));
  }

  if (row.voltage_class_id === "800v") {
    goodFor.push(t("detail.good.arch800v"));
  }
  if (typeof row.boot_l === "number" && row.boot_l >= 450) {
    goodFor.push(t("detail.good.bigBoot", { l: formatNumber(row.boot_l, locale, 0) }));
  } else if (typeof row.boot_l === "number" && row.boot_l < 300) {
    watchOut.push(t("detail.watch.smallBoot", { l: formatNumber(row.boot_l, locale, 0) }));
  }

  if (row.heat_pump === "standard") {
    goodFor.push(t("detail.good.heatPump"));
  } else if (row.heat_pump === "none") {
    watchOut.push(t("detail.watch.noHeatPump"));
  }

  if (row.cooling_id === "air" || row.cooling_id === "passive") {
    watchOut.push(t("detail.watch.airCooled"));
  }

  const voltageBadge =
    row.voltage_class_id && row.voltage_class_id !== "not-disclosed" ? row.voltage_class_id.toUpperCase() : null;

  return (
    <div className="mt-5 space-y-6" data-testid="car-decision-hero">
      {/* Full-width studio hero photo banner */}
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-4">
        <CarFigure
          photo={photo}
          alt={alt}
          text={photoText(t, ctx.termText)}
          sizes="(min-width: 80rem) 76rem, 100vw"
          eager
          testId={testId}
        />
      </div>

      {/* 4 scannable KPI tiles */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="car-kpi-tiles">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <dt className="text-xs font-medium text-[var(--ink-3)]">{t("detail.kpi.winter")}</dt>
          <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {fmt(row.real_range_winter_km, "km", locale, 0)}
          </dd>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <dt className="text-xs font-medium text-[var(--ink-3)]">{t("detail.kpi.dc")}</dt>
          <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {typeof row.dc_km_per_20min === "number" ? `+${formatNumber(row.dc_km_per_20min, locale, 0)} km` : DASH}
          </dd>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <dt className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-3)]">
            <span>{t("detail.kpi.battery")}</span>
            {voltageBadge ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  voltageBadge === "800V"
                    ? "bg-[var(--action)] text-[var(--on-action)]"
                    : "border border-[var(--line)] bg-[var(--surface-sunk)] text-[var(--ink-2)]"
                }`}
                data-testid="detail-voltage-badge"
              >
                {voltageBadge}
              </span>
            ) : null}
          </dt>
          <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {fmt(row.battery_kwh_net, "kWh", locale, 1)}
          </dd>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <dt className="text-xs font-medium text-[var(--ink-3)]">{t("detail.kpi.boot")}</dt>
          <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {fmt(row.boot_l, "L", locale, 0)}
          </dd>
        </div>
      </dl>

      {/* Visual Mild vs Winter (-10 °C) vs WLTP range bar + Good for / Watch out for */}
      <div className="grid gap-4 lg:grid-cols-2">
        {(winter !== null || mild !== null || wltp !== null) ? (
          <section
            aria-labelledby="range-comparison-heading"
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
            data-testid="car-range-bar"
          >
            <h2 id="range-comparison-heading" className="text-base font-bold text-[var(--ink)]">
              {t("detail.rangeBar.title")}
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--ink-2)]">{t("detail.rangeBar.winter")}</span>
                  <span className="font-bold tabular-nums text-[var(--ink)]">{fmt(winter, "km", locale, 0)}</span>
                </div>
                <div className="evs-bar mt-1.5" aria-hidden="true">
                  <div className="evs-bar__fill evs-bar__fill--emerald" style={{ width: `${pct(winter, maxRange)}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--ink-2)]">{t("detail.rangeBar.mild")}</span>
                  <span className="font-bold tabular-nums text-[var(--ink)]">{fmt(mild, "km", locale, 0)}</span>
                </div>
                <div className="evs-bar mt-1.5" aria-hidden="true">
                  <div className="evs-bar__fill" style={{ width: `${pct(mild, maxRange)}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--ink-2)]">{t("detail.rangeBar.wltp")}</span>
                  <span className="font-bold tabular-nums text-[var(--ink)]">{fmt(wltp, "km", locale, 0)}</span>
                </div>
                <div className="evs-bar mt-1.5" aria-hidden="true">
                  <div className="evs-bar__fill evs-bar__fill--ink" style={{ width: `${pct(wltp, maxRange)}%` }} />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section
          aria-label={`${t("detail.goodFor")} / ${t("detail.watchOut")}`}
          className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:grid-cols-2"
          data-testid="car-good-watch"
        >
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--success)]">
              {t("detail.goodFor")}
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-[var(--ink)]">
              {goodFor.length > 0 ? (
                goodFor.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span aria-hidden="true" className="font-bold text-[var(--success)]">+</span>
                    <span>{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-[var(--ink-2)]">{t("finder.verdict.fallback")}</li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--warning)]">
              {t("detail.watchOut")}
            </h2>
            <ul className="mt-2.5 space-y-2 text-sm text-[var(--ink)]">
              {watchOut.length > 0 ? (
                watchOut.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span aria-hidden="true" className="font-bold text-[var(--warning)]">!</span>
                    <span>{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-[var(--ink-2)]">{DASH}</li>
              )}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
