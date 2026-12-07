"use client";
// Live-first 3-step EV Finder (T-191, Decisions 099 & 101): Nordic Automotive Editorial.
// Shows real cars immediately on first paint and re-ranks live as the visitor adjusts:
//   Step 1: Country & Budget (quick picks 10k–30k+ & slider up to 60k+ = no cap)
//   Step 2: Furthest trip without charging (slider + One way / Return + optional strict winter)
//   Step 3: Charging (Home wallbox vs Street / public)
// Regular horizontal filter bar (400V/800V, Body type, Boot, Heat pump, Sort), studio 16:10 cards,
// slide-over Sources & licences drawer, "Missing a car?" instant lookup & "Just outside your filters".
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { Body, Country, Currency } from "@ev/schema";
import { COUNTRIES, COUNTRY_SLUGS, type CountrySlug, type Lang } from "@/config/countries";
import { makeT, type Dict, type MsgKey, type T } from "@/i18n/t";
import { loadClientCatalogue } from "@/lib/client-catalogue";
import { compareStore, COMPARE_MAX } from "@/lib/compare-store";
import type { ExploreRow, SourceEntry } from "@/lib/explore-data";
import { publishAnswers, publishFilters } from "@/lib/filter-bus";
import { formatMoney, formatNumber, formatYears, localeFor } from "@/lib/format";
import {
  adjustBudgetForCondition,
  answersForTrip,
  budgetRangeFor,
  effectiveHero,
  heroFromSearchParams,
  heroToSearchParams,
  mergeHeroIntoUrl,
  type HeroSort,
  type HeroState,
} from "@/lib/hero-state";
import { buildListingUrl, type ListingSite } from "@/lib/listing-url";
import {
  diagnoseCar,
  needsWinterStop,
  rankHero,
  reasons,
  resolveProfile,
  tripNeedKm,
  tripRangeMin,
  type FilterOutReason,
  type HeroPick,
  type HeroResult,
  type PriceFit,
  type UsedBands,
} from "@/lib/shortlist";
import { BODIES, defaultFilters, type ExploreFilters } from "@/lib/state";
import { useLevel } from "@/lib/use-level";
import { useListStore } from "@/lib/use-list-store";
import { variantHref } from "@/app/[country]/[lang]/ev/_lib/routes";
import type { PhotoRef } from "./CarPhoto";
import { SourcesDrawer } from "./SourcesDrawer";

export interface HeroProps {
  country: CountrySlug;
  code: Country;
  currency: Currency;
  lang: Lang;
  dict: Dict;
  base: string;
  initial: HeroState;
  initialResult: HeroResult | null;
  hasScores: boolean;
  release: number;
  sources: Record<string, SourceEntry>;
  dataUrl: string;
  total: number;
  usedBands: UsedBands;
  nowYear: number;
  listingSites: ListingSite[];
  photos?: Record<string, PhotoRef>;
}

const BOOT_STEPS = [350, 450, 550] as const;

function pct(val: number | null | undefined, max: number): number {
  if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) return 0;
  return Math.min(100, Math.max(4, Math.round((val / max) * 100)));
}

function currencySymbol(c: Currency): string {
  return c === "GBP" ? "£" : "€";
}

function verdictText(pick: HeroPick, t: T, isNew: boolean): string {
  const rs = reasons(pick.result, 2);
  if (!rs.length) return t(isNew ? "finder.verdict.fallbackNew" : "finder.verdict.fallback");
  const parts = rs.map((r) => {
    const key = `hero.reason.${r.id}` as MsgKey;
    const label = t(key);
    return label === key ? r.id.replace(/-/g, " ") : label;
  });
  return parts.join(" · ");
}

function priceRangeLabel(price: PriceFit | null, currency: Currency, locale: string, t: T, isNew = false): string {
  if (!price) return t(isNew ? "finder.price.newNone" : "card.used.none");
  if (price.low !== null && price.high !== null && price.low !== price.high) {
    return `${formatMoney(price.low, currency, locale)} – ${formatMoney(price.high, currency, locale)}`;
  }
  return formatMoney(price.amount, currency, locale);
}

function voltageBadge(id: string | null | undefined): string | null {
  if (!id || id === "not-disclosed") return null;
  if (id === "800v") return "800V";
  if (id === "400v") return "400V";
  return id.toUpperCase();
}

export function Hero(props: HeroProps) {
  const t = useMemo(() => makeT(props.dict), [props.dict]);
  const locale = localeFor(props.lang);
  const sym = currencySymbol(props.currency);
  const level = useLevel();
  const [hero, setHero] = useState<HeroState>(props.initial);
  const [rows, setRows] = useState<ExploreRow[] | null>(null);
  const [drawerPick, setDrawerPick] = useState<{ row: ExploreRow; price: PriceFit | null; result?: HeroPick["result"] } | null>(null);
  const [lookupQuery, setLookupQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const dirty = useRef(false);
  const lastUrl = useRef(heroToSearchParams(props.initial).toString());
  const compared = useListStore(compareStore);
  const budgetId = useId();
  const tripId = useId();
  const countryId = useId();
  const bodyId = useId();
  const bootId = useId();
  const sortId = useId();
  const lookupId = useId();

  // Load full compact client catalogue right away so live adjustments and "Missing a car?" work instantly.
  useEffect(() => {
    let live = true;
    loadClientCatalogue(props.dataUrl)
      .then((c) => {
        if (live && c) setRows(c.rows);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [props.dataUrl]);

  // Sync URL on interactive changes (keep initial landing URL clean until the visitor adjusts a control).
  useEffect(() => {
    if (!dirty.current) return;
    const next = heroToSearchParams(hero).toString();
    if (next !== lastUrl.current) {
      lastUrl.current = next;
      const merged = mergeHeroIntoUrl(window.location.href, hero);
      window.history.replaceState(null, "", merged);
    }
    publishAnswers(hero.answers);
    publishFilters({ filters: hero.filters, from: "hero" });
  }, [hero]);

  // Handle browser Back/Forward.
  useEffect(() => {
    const onPop = () => {
      const parsed = heroFromSearchParams(new URLSearchParams(window.location.search));
      lastUrl.current = heroToSearchParams(parsed).toString();
      setHero(parsed);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const eff = useMemo(() => effectiveHero(hero, props.currency), [hero, props.currency]);
  const profile = useMemo(() => resolveProfile(eff.answers), [eff.answers]);
  const needKm = tripNeedKm(eff.answers);
  const rangePresetField = eff.answers.strictWinter ? "real_range_winter_km" : "real_range_km";
  const minRangeKm = needKm && !hero.presetsOff.includes(rangePresetField) ? tripRangeMin(needKm, false) : null;
  const closeDrawer = useCallback(() => setDrawerPick(null), []);

  const query = useMemo(
    () => ({
      country: props.code,
      cond: hero.cond,
      budget: eff.budget,
      filters: hero.filters,
      presetsOff: hero.presetsOff,
      usedBands: props.usedBands,
      nowYear: props.nowYear,
      sort: hero.sort ?? "match",
    }),
    [props.code, hero.cond, eff.budget, hero.filters, hero.presetsOff, props.usedBands, props.nowYear, hero.sort],
  );

  const result = useMemo<HeroResult | null>(() => {
    if (!profile) return null;
    if (!rows) return props.initialResult;
    return rankHero(rows, profile, query, { hasScores: props.hasScores });
  }, [profile, rows, props.initialResult, query, props.hasScores]);

  const sortedPicks = result?.picks ?? [];

  // Updater that marks state dirty and ensures effective answers are materialized in state.
  const updateHero = (fn: (prev: HeroState, currentEff: { answers: HeroState["answers"]; budget: number | null }) => HeroState) => {
    dirty.current = true;
    setHero((prev) => fn(prev, effectiveHero(prev, props.currency)));
  };

  const isNew = hero.cond === "new";
  const budgetRange = budgetRangeFor(hero.cond);

  const setBudget = (val: number | null) => {
    updateHero((prev, cur) => ({ ...prev, answers: cur.answers, budget: val }));
  };

  const setCondition = (nextCond: "used" | "new") => {
    updateHero((prev, cur) => ({
      ...prev,
      answers: cur.answers,
      cond: nextCond,
      budget: adjustBudgetForCondition(cur.budget, nextCond, props.currency),
    }));
  };

  const setTrip = (km: number, back: boolean) => {
    updateHero((prev, cur) => ({
      ...prev,
      budget: cur.budget,
      answers: { ...cur.answers, ...answersForTrip({ km, back, second: false }, cur.answers) },
    }));
  };

  const setStrictWinter = (strictWinter: boolean) => {
    updateHero((prev, cur) => ({
      ...prev,
      budget: cur.budget,
      answers: { ...cur.answers, strictWinter },
    }));
  };

  const setCharge = (charge: "home" | "public_only") => {
    updateHero((prev, cur) => ({
      ...prev,
      budget: cur.budget,
      answers: { ...cur.answers, charge },
    }));
  };

  const setFilter = (patch: Partial<ExploreFilters>) => {
    updateHero((prev, cur) => ({
      ...prev,
      answers: cur.answers,
      budget: cur.budget,
      filters: { ...prev.filters, ...patch },
    }));
  };

  const setSort = (sort: HeroSort) => {
    updateHero((prev, cur) => ({
      ...prev,
      answers: cur.answers,
      budget: cur.budget,
      sort,
    }));
  };

  const switchCountry = (nextCountry: CountrySlug) => {
    const qs = heroToSearchParams({ ...hero, answers: eff.answers, budget: eff.budget }).toString();
    window.location.assign(`/${nextCountry}/${props.lang}${qs ? `?${qs}` : ""}`);
  };

  // "Missing a car?" instant lookup matches
  const lookupResults = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (q.length < 2 || !rows || !profile || !result) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const seen = new Set<string>();
    const hits: ExploreRow[] = [];
    for (const r of rows) {
      const hay = `${r.make_name} ${r.model_name} ${r.variant_name} ${r.generation_name}`.toLowerCase();
      if (tokens.every((tok) => hay.includes(tok))) {
        const key = `${r.model_id}:${r.variant_id}`;
        if (!seen.has(key)) {
          seen.add(key);
          hits.push(r);
          if (hits.length >= 5) break;
        }
      }
    }
    return hits.map((row) => diagnoseCar(row, profile, query, result));
  }, [lookupQuery, rows, profile, query, result]);

  const adjustFiltersForReasons = (reasonsList: FilterOutReason[]) => {
    updateHero((prev, cur) => {
      let nextCond = prev.cond;
      let nextBudget = cur.budget;
      let nextAnswers = { ...cur.answers };
      let nextFilters = { ...prev.filters };
      let nextPresetsOff = [...prev.presetsOff];
      for (const r of reasonsList) {
        if (r.kind === "notNew") {
          nextCond = "used";
          nextBudget = adjustBudgetForCondition(nextBudget, "used", props.currency);
        } else if (r.kind === "budget") {
          const bumped = Math.ceil(r.price / 1000) * 1000;
          nextBudget = bumped >= budgetRangeFor(nextCond).max ? null : bumped;
        } else if (r.kind === "range") {
          if (r.strictWinter) {
            nextAnswers.strictWinter = false;
          } else if (r.have !== null && r.have > 0) {
            const safeTrip = Math.max(50, Math.floor((r.have * 0.9) / 10) * 10);
            nextAnswers = { ...nextAnswers, ...answersForTrip({ km: nextAnswers.back ? Math.floor(safeTrip / 2) : safeTrip, back: nextAnswers.back, second: false }, nextAnswers) };
          } else {
            nextPresetsOff = [...new Set([...nextPresetsOff, "real_range_km" as const])];
          }
        } else if (r.kind === "voltage") {
          nextFilters = { ...nextFilters, voltageClasses: [] };
        } else if (r.kind === "body") {
          nextFilters = { ...nextFilters, bodies: [] };
        } else if (r.kind === "boot") {
          nextFilters = { ...nextFilters, bootMin: null };
        } else if (r.kind === "heatPump") {
          nextFilters = { ...nextFilters, heatPump: false };
        } else if (r.kind === "preset") {
          nextPresetsOff = [...new Set([...nextPresetsOff, r.field])];
        }
      }
      return { ...prev, cond: nextCond, answers: nextAnswers, budget: nextBudget, filters: nextFilters, presetsOff: nextPresetsOff };
    });
  };

  const renderReasonText = (r: FilterOutReason): string => {
    switch (r.kind) {
      case "notNew":
        return t("finder.missing.reason.notNew");
      case "budget":
        return t(isNew ? "finder.missing.reason.budgetNew" : "finder.missing.reason.budget", {
          price: formatMoney(r.price, props.currency, locale),
          budget: formatMoney(r.budget, props.currency, locale),
        });
      case "range":
        return t(r.strictWinter ? "finder.missing.reason.rangeStrict" : "finder.missing.reason.range", {
          need: formatNumber(r.need, locale, 0),
          have: r.have !== null ? formatNumber(r.have, locale, 0) : "—",
        });
      case "voltage":
        return t("finder.missing.reason.voltage", {
          want: r.want.map((v) => v.toUpperCase()).join("/"),
          have: r.have ? r.have.toUpperCase() : "unknown",
        });
      case "body":
        return t("finder.missing.reason.body", { want: r.want.join(", "), have: r.have ?? "unknown" });
      case "boot":
        return t("finder.missing.reason.boot", { need: formatNumber(r.need, locale, 0), have: r.have !== null ? formatNumber(r.have, locale, 0) : "—" });
      case "heatPump":
        return t("finder.missing.reason.heatPump");
      case "preset":
        return t("finder.missing.reason.preset", { field: r.field });
      case "gate":
        return t("finder.missing.reason.gate");
      case "belowTop":
        return t("finder.missing.reason.belowTop");
    }
  };

  const activeVoltage = hero.filters.voltageClasses.length === 1 ? hero.filters.voltageClasses[0] : "all";
  const topSite = props.listingSites[0];
  const sliderBudgetVal =
    eff.budget === null ? budgetRange.max : Math.min(budgetRange.max, Math.max(budgetRange.min, eff.budget));
  const tripVal = eff.answers.km ?? 250;
  const hasExtraFilters =
    hero.filters.voltageClasses.length > 0 ||
    hero.filters.bodies.length > 0 ||
    hero.filters.bootMin !== null ||
    hero.filters.heatPump;

  const copyShareUrl = () => {
    const merged = mergeHeroIntoUrl(window.location.href, { ...hero, answers: eff.answers, budget: eff.budget });
    const full = new URL(merged, window.location.origin).toString();
    navigator.clipboard?.writeText(full).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="evs-hero" data-testid="hero">
      {/* Editorial header — zero cartoon illustrations, zero wallpaper */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--action)]">
          {t("finder.eyebrow")}
        </p>
        <h1 className="mt-1.5 max-w-3xl text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          {t("finder.heading")}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--ink-2)]">
          {t(isNew ? "finder.sub.new" : "finder.sub", { country: COUNTRIES[props.country].name })}
        </p>
      </div>

      {/* Live 3-step Finder controls (NO 400V/800V here — 400V/800V lives in the Filter bar below) */}
      <div
        className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sticker)] sm:p-6"
        data-testid="finder-steps"
      >
        <div className="grid gap-6 lg:grid-cols-3 lg:divide-x lg:divide-[var(--line)]">
          {/* Step 1: Country, Used/New & Budget */}
          <div className="min-w-0 space-y-3" data-testid="finder-step-budget">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={budgetId} className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]">
                {t("finder.step1")}
              </label>
              <span className="text-base font-bold tabular-nums text-[var(--action)]" data-testid="budget-readout">
                {eff.budget === null ? t("finder.budget.noCap") : t("finder.budget.upTo", { amount: formatMoney(eff.budget, props.currency, locale) })}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor={countryId} className="sr-only">{t("header.country")}</label>
              <select
                id={countryId}
                value={props.country}
                onChange={(e) => switchCountry(e.target.value as CountrySlug)}
                className="min-h-11 max-w-full flex-1 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--ink)]"
                data-testid="finder-country"
              >
                {COUNTRY_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {COUNTRIES[slug].name}
                  </option>
                ))}
              </select>
              <div className="evs-seg evs-seg--two shrink-0" role="group" aria-label={t("hero.cond.label")} data-testid="cond-toggle">
                <button
                  type="button"
                  aria-pressed={!isNew}
                  onClick={() => setCondition("used")}
                  data-testid="cond-used"
                >
                  {t("hero.cond.used")}
                </button>
                <button
                  type="button"
                  aria-pressed={isNew}
                  onClick={() => setCondition("new")}
                  data-testid="cond-new"
                >
                  {t("hero.cond.new")}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("finder.budget.slider")}>
              {budgetRange.quick.map((amt) => {
                const active = eff.budget === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBudget(amt)}
                    className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold tabular-nums transition-colors ${
                      active
                        ? "border-[var(--action)] bg-[var(--action)] text-[var(--on-action)]"
                        : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
                    }`}
                    data-testid={`budget-pill-${amt}`}
                  >
                    {sym}{amt / 1000}k
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={eff.budget === null}
                onClick={() => setBudget(null)}
                className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold tabular-nums transition-colors ${
                  eff.budget === null
                    ? "border-[var(--action)] bg-[var(--action)] text-[var(--on-action)]"
                    : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
                }`}
                data-testid="budget-pill-nocap"
              >
                {sym}{budgetRange.noCapLabelK}k+
              </button>
            </div>

            <div className="pt-1">
              <input
                id={budgetId}
                type="range"
                min={budgetRange.min}
                max={budgetRange.max}
                step={1000}
                value={sliderBudgetVal}
                aria-label={t("finder.budget.slider")}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setBudget(v >= budgetRange.max ? null : v);
                }}
                className="evs-range"
                data-testid="budget-slider"
              />
              <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--ink-3)]" data-testid="budget-slider-labels">
                <span>{sym}{budgetRange.min / 1000}k</span>
                <span>{sym}{budgetRange.mid / 1000}k</span>
                <span>{sym}{budgetRange.max / 1000}k+ ({t("finder.budget.noCap")})</span>
              </div>
            </div>
          </div>

          {/* Step 2: Furthest trip without charging */}
          <div className="min-w-0 space-y-3 lg:pl-6" data-testid="finder-step-trip">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={tripId} className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]">
                {t("finder.step2")}
              </label>
              <span className="text-base font-bold tabular-nums text-[var(--action)]" data-testid="trip-readout">
                {eff.answers.km === null
                  ? t("finder.trip.any")
                  : `${formatNumber(tripVal, locale, 0)} km${eff.answers.back ? ` × 2` : ""}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="evs-seg evs-seg--two w-full sm:w-auto" role="group" aria-label={t("finder.step2")}>
                <button
                  type="button"
                  aria-pressed={!eff.answers.back}
                  onClick={() => setTrip(tripVal, false)}
                  data-testid="trip-one-way"
                >
                  {t("finder.trip.oneWay")}
                </button>
                <button
                  type="button"
                  aria-pressed={eff.answers.back}
                  onClick={() => setTrip(tripVal, true)}
                  data-testid="trip-return"
                >
                  {t("finder.trip.return")}
                </button>
              </div>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-2)]">
                <input
                  type="checkbox"
                  checked={Boolean(eff.answers.strictWinter)}
                  onChange={(e) => setStrictWinter(e.target.checked)}
                  className="h-4 w-4 accent-[var(--action)]"
                  data-testid="strict-winter-toggle"
                />
                <span>{t("finder.trip.strictWinter")}</span>
              </label>
            </div>

            <div className="pt-1">
              <input
                id={tripId}
                type="range"
                min={50}
                max={600}
                step={10}
                value={Math.min(600, Math.max(50, tripVal))}
                aria-label={t("finder.trip.slider")}
                onChange={(e) => setTrip(Number(e.target.value), eff.answers.back)}
                className="evs-range"
                data-testid="trip-slider"
              />
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] tabular-nums text-[var(--ink-3)]">
                <span>50 km</span>
                {minRangeKm ? (
                  <span className="truncate font-medium text-[var(--ink-2)]" data-testid="trip-floor-readout">
                    {t(eff.answers.strictWinter ? "finder.trip.needWinter" : "finder.trip.need", { need: formatNumber(minRangeKm, locale, 0) })}
                  </span>
                ) : null}
                <span>600 km</span>
              </div>
            </div>
          </div>

          {/* Step 3: Charging */}
          <div className="min-w-0 space-y-3 lg:pl-6" data-testid="finder-step-charge">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]">
              {t("finder.step3")}
            </p>
            <div className="evs-seg evs-seg--two w-full" role="group" aria-label={t("finder.step3")}>
              <button
                type="button"
                aria-pressed={eff.answers.charge !== "public_only"}
                onClick={() => setCharge("home")}
                data-testid="charge-home"
              >
                {t("finder.charge.home")}
              </button>
              <button
                type="button"
                aria-pressed={eff.answers.charge === "public_only"}
                onClick={() => setCharge("public_only")}
                data-testid="charge-street"
              >
                {t("finder.charge.street")}
              </button>
            </div>
            <div className="pt-1">
              <label htmlFor={lookupId} className="block text-xs font-semibold text-[var(--ink-2)]">
                {t("finder.missing.label")}
              </label>
              <input
                id={lookupId}
                type="search"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder={t("finder.missing.placeholder")}
                className="mt-1 min-h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)]"
                data-testid="missing-car-input"
              />
            </div>
          </div>
        </div>

        {/* "Missing a car?" instant lookup results */}
        {lookupQuery.trim().length >= 2 ? (
          <div
            className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4"
            data-testid="missing-car-results"
          >
            {lookupResults.length === 0 ? (
              <p className="text-sm text-[var(--ink-2)]">{t("finder.missing.none")}</p>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {lookupResults.map((diag) => {
                  const full = `${diag.row.make_name} ${diag.row.model_name} ${diag.row.variant_name}`;
                  return (
                    <li key={diag.row.variant_id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <Link
                          href={variantHref(props.base, diag.row)}
                          className="font-semibold text-[var(--ink)] hover:text-[var(--action)] hover:underline"
                        >
                          {full}
                        </Link>
                        {diag.status === "in-shortlist" ? (
                          <p className="mt-0.5 text-xs font-semibold text-[var(--success)]">
                            {t("finder.missing.inList", { rank: diag.rank ?? "—" })}
                          </p>
                        ) : (
                          <ul className="mt-0.5 space-y-0.5 text-xs text-[var(--ink-2)]">
                            {diag.reasons.map((r, i) => (
                              <li key={i}>{renderReasonText(r)}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {diag.status === "filtered-out" && diag.reasons.some((r) => r.kind !== "gate" && r.kind !== "belowTop") ? (
                          <button
                            type="button"
                            onClick={() => {
                              adjustFiltersForReasons(diag.reasons);
                              setLookupQuery("");
                            }}
                            className="min-h-11 rounded-lg bg-[var(--action)] px-3 py-1.5 text-xs font-semibold text-[var(--on-action)] hover:bg-[var(--action-hover)]"
                            data-testid="missing-car-adjust"
                          >
                            {t("finder.missing.adjust")}
                          </button>
                        ) : (
                          <Link
                            href={variantHref(props.base, diag.row)}
                            className="min-h-11 inline-flex items-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                          >
                            {t("finder.missing.viewCar")}
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      {/* Regular Horizontal Filter Bar — 400V/800V lives ONLY here (and in /cars Explore), persisted as &voltage=400v|800v */}
      <div
        className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
        aria-label={t("finder.filter.bar")}
        data-testid="finder-filter-bar"
      >
        {/* 400V / 800V segmented pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--ink-3)]">{t("filters.voltage.short")}</span>
          <div className="evs-seg" role="group" aria-label={t("finder.filter.voltage")}>
            {(["all", "400v", "800v"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={activeVoltage === v}
                onClick={() => setFilter({ voltageClasses: v === "all" ? [] : [v] })}
                data-testid={`filter-voltage-${v}`}
              >
                {v === "all" ? t("finder.filter.voltageAll") : v.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Body type */}
        <div className="flex items-center gap-1.5">
          <label htmlFor={bodyId} className="sr-only">{t("finder.filter.body")}</label>
          <select
            id={bodyId}
            value={hero.filters.bodies[0] ?? ""}
            onChange={(e) => setFilter({ bodies: e.target.value ? [e.target.value as Body] : [] })}
            className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink)]"
            data-testid="filter-body"
          >
            <option value="">{t("finder.filter.bodyAll")}</option>
            {BODIES.map((b) => (
              <option key={b} value={b}>
                {t(`body.${b}` as MsgKey)}
              </option>
            ))}
          </select>
        </div>

        {/* Boot */}
        <div className="flex items-center gap-1.5">
          <label htmlFor={bootId} className="sr-only">{t("finder.filter.boot")}</label>
          <select
            id={bootId}
            value={hero.filters.bootMin === null ? "" : String(hero.filters.bootMin)}
            onChange={(e) => setFilter({ bootMin: e.target.value ? Number(e.target.value) : null })}
            className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink)]"
            data-testid="filter-boot"
          >
            <option value="">{t("finder.filter.bootAny")}</option>
            {BOOT_STEPS.map((l) => (
              <option key={l} value={l}>
                {t("finder.bar.boot")} ≥ {l} L
              </option>
            ))}
          </select>
        </div>

        {/* Heat pump toggle */}
        <button
          type="button"
          aria-pressed={hero.filters.heatPump}
          onClick={() => setFilter({ heatPump: !hero.filters.heatPump })}
          className={`min-h-11 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            hero.filters.heatPump
              ? "border-[var(--action)] bg-[var(--action)] text-[var(--on-action)]"
              : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
          }`}
          data-testid="filter-heat-pump"
        >
          {t("filters.heatPump")}
        </button>

        {/* Sort */}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label htmlFor={sortId} className="text-xs font-semibold text-[var(--ink-3)]">
            {t("finder.filter.sort")}
          </label>
          <select
            id={sortId}
            value={hero.sort ?? "match"}
            onChange={(e) => setSort(e.target.value as HeroSort)}
            className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink)]"
            data-testid="finder-sort"
          >
            <option value="match">{t("finder.sort.match")}</option>
            <option value="price">{t("finder.sort.price")}</option>
            <option value="winter">{t("finder.sort.winter")}</option>
            <option value="dc">{t("finder.sort.dc")}</option>
          </select>
          <button
            type="button"
            onClick={copyShareUrl}
            className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            data-testid="finder-share"
          >
            {copied ? t("compare.copied") : t("compare.share")}
          </button>
        </div>
      </div>

      {/* Results count bar */}
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        {result?.status === "no-scores" ? (
          <p className="text-sm text-[var(--ink-2)]" data-testid="hero-no-scores">
            {t("hero.noScores")}
          </p>
        ) : (
          <p className="text-sm font-semibold text-[var(--ink)] tabular-nums" data-testid="hero-count">
            {result && result.pricedTotal > sortedPicks.length
              ? t("finder.countShowing", { shown: sortedPicks.length, total: result.pricedTotal })
              : t("finder.count", { n: result?.pricedTotal ?? sortedPicks.length })}
          </p>
        )}
        <Link
          href={`${props.base}/cars`}
          className="text-sm font-semibold text-[var(--link)] hover:underline"
          data-testid="finder-browse-all"
        >
          {t("nav.allCars")} ({props.total}) →
        </Link>
      </div>

      {/* Studio 3-second scannable car cards — zero yellow top-5 box, zero metadata clutter above car name */}
      {sortedPicks.length > 0 ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2" data-testid="hero-results">
          {sortedPicks.map((pick) => {
            const { row, price, rank } = pick;
            const photo = props.photos?.[row.generation_id];
            const fullName = `${row.make_name} ${row.model_name} ${row.variant_name}`;
            const inCompare = compared.some((it) => it.id === row.variant_id);
            const compareDisabled = !inCompare && compared.length >= COMPARE_MAX;
            const vBadge = voltageBadge(row.voltage_class_id);
            const winterStop = needsWinterStop(row, needKm);
            const listingUrl = topSite ? buildListingUrl(topSite, row.make_name, row.model_name) : null;

            return (
              <article
                key={row.variant_id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-sticker)] transition-shadow hover:shadow-[var(--shadow-lift)]"
                data-testid="hero-card"
                data-variant-id={row.variant_id}
              >
                {/* Full-bleed 16:10 photo stage */}
                <Link href={variantHref(props.base, row)} className="relative block aspect-[16/10] w-full overflow-hidden bg-[var(--surface-sunk)]">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.src}
                      srcSet={photo.srcSet}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      alt={fullName}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--ink-3)]">
                      <svg viewBox="0 0 64 32" aria-hidden="true" className="evs-photo__icon">
                        <path d="M6 22h52M10 22l5-9c1-2 3-3 5-3h20c2 0 4 1 5.5 2.5L52 18l5 1c1 0 2 1 2 2v1M16 22a4 4 0 0 0 8 0M40 22a4 4 0 0 0 8 0" />
                      </svg>
                      <span className="text-xs">{t("photo.none")}</span>
                    </div>
                  )}
                  {rank !== null ? (
                    <span className="absolute left-3 top-3 inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--ink)]/85 px-2 text-xs font-bold tabular-nums text-[var(--surface)] backdrop-blur-sm">
                      #{rank}
                    </span>
                  ) : null}
                  {vBadge ? (
                    <span
                      className={`absolute right-3 top-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums backdrop-blur-sm ${
                        vBadge === "800V"
                          ? "bg-[var(--action)] text-[var(--on-action)]"
                          : "bg-[var(--surface)]/90 text-[var(--ink)] border border-[var(--line)]"
                      }`}
                      data-testid="card-voltage-badge"
                    >
                      {vBadge}
                    </span>
                  ) : null}
                </Link>

                {/* Card body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                        <Link href={variantHref(props.base, row)} className="hover:text-[var(--action)] hover:underline">
                          {row.make_name} {row.model_name}
                        </Link>
                      </h2>
                      <p className="text-sm text-[var(--ink-2)]">
                        {row.variant_name} · <span className="tabular-nums">{formatYears(row.year_start, row.year_end, t("years.now"))}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold tabular-nums text-[var(--ink)]" data-testid="card-price">
                        {priceRangeLabel(price, props.currency, locale, t, isNew)}
                      </p>
                      {price ? (
                        price.kind === "new" ? (
                          <p className="text-xs text-[var(--ink-3)]" data-testid="card-price-meta">
                            {t("finder.price.newList")}
                          </p>
                        ) : (
                          <p className="text-xs text-[var(--ink-3)] tabular-nums" data-testid="card-price-meta">
                            {formatYears(price.yearFrom, price.yearTo, t("years.now"))}{price.estimate && !price.converted ? ` · ${t("num.estimate")}` : ""}
                          </p>
                        )
                      ) : null}
                      {price?.kind !== "new" && price?.converted ? (
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--ink-2)]" data-testid="hero-price-converted">
                          {t("price.converted")}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Honest Decision 101 winter-stop pill */}
                  {winterStop && typeof row.real_range_km === "number" ? (
                    <p
                      className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--sunflower-tint)] px-3 py-1 text-xs font-semibold text-[var(--warning)]"
                      data-testid="winter-stop-pill"
                    >
                      {t("finder.winterStop", { mild: formatNumber(row.real_range_km, locale, 0) })}
                    </p>
                  ) : null}

                  {/* 3 proportional horizontal metric bars */}
                  <div className="mt-4 space-y-2.5 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="font-medium text-[var(--ink-2)]">{t("finder.bar.winter")}</span>
                        <span className="font-bold tabular-nums text-[var(--ink)]">
                          {typeof row.real_range_winter_km === "number" ? `${formatNumber(row.real_range_winter_km, locale, 0)} km` : "—"}
                        </span>
                      </div>
                      <div className="evs-bar mt-1" aria-hidden="true">
                        <div className="evs-bar__fill evs-bar__fill--emerald" style={{ width: `${pct(row.real_range_winter_km, 500)}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between">
                        <span className="font-medium text-[var(--ink-2)]">{t("finder.bar.dc")}</span>
                        <span className="font-bold tabular-nums text-[var(--ink)]">
                          {typeof row.dc_km_per_20min === "number" ? `+${formatNumber(row.dc_km_per_20min, locale, 0)} km` : "—"}
                        </span>
                      </div>
                      <div className="evs-bar mt-1" aria-hidden="true">
                        <div className="evs-bar__fill" style={{ width: `${pct(row.dc_km_per_20min, 350)}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between">
                        <span className="font-medium text-[var(--ink-2)]">{t("finder.bar.boot")}</span>
                        <span className="font-bold tabular-nums text-[var(--ink)]">
                          {typeof row.boot_l === "number" ? `${formatNumber(row.boot_l, locale, 0)} L` : "—"}
                        </span>
                      </div>
                      <div className="evs-bar mt-1" aria-hidden="true">
                        <div className="evs-bar__fill evs-bar__fill--ink" style={{ width: `${pct(row.boot_l, 650)}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* 1 plain-English verdict sentence */}
                  <p className="mb-4 mt-4 text-sm text-[var(--ink-2)]">
                    {verdictText(pick, t, isNew)}
                  </p>

                  {/* Nerd mode inline score summary (when ?level=nerd) */}
                  {level === "nerd" ? (
                    <p className="mb-3 text-xs tabular-nums text-[var(--ink-3)]" data-testid="hero-nerd">
                      {t("finder.nerd.summary", {
                        score: formatNumber(pick.result.score, locale, 1),
                        band: pick.result.band,
                        release: props.release,
                      })}
                    </p>
                  ) : null}

                  {/* Clean action footer */}
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
                    <button
                      type="button"
                      className="evs-cmp"
                      aria-pressed={inCompare}
                      aria-disabled={compareDisabled}
                      aria-label={inCompare ? t("compare.removeLabel", { name: fullName }) : `${t("compare.add")}: ${fullName}`}
                      onClick={() => {
                        if (compareDisabled) return;
                        if (inCompare) compareStore.remove(row.variant_id);
                        else compareStore.add({ id: row.variant_id, label: fullName });
                      }}
                      data-testid="hero-compare-btn"
                    >
                      {inCompare ? "✓" : "+"} {t("nav.compare")}
                    </button>
                    {listingUrl ? (
                      <a
                        href={listingUrl}
                        target="_blank"
                        rel="noopener nofollow"
                        className="evs-btn-out text-sm"
                        data-testid="card-see-listings"
                      >
                        {t("finder.seeListings")} ↗
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setDrawerPick({ row, price, result: pick.result })}
                      className="ml-auto min-h-11 px-2 text-xs font-semibold text-[var(--link)] hover:underline"
                      data-testid="sources-drawer-btn"
                    >
                      {t("finder.sources")}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Zero dead ends empty state */
        <div
          className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-center"
          data-testid="finder-empty"
        >
          <h2 className="text-lg font-bold text-[var(--ink)]">{t("finder.empty.title")}</h2>
          <p className="mt-1 text-sm text-[var(--ink-2)]">{t("finder.empty.body")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {eff.answers.strictWinter ? (
              <button
                type="button"
                onClick={() => setStrictWinter(false)}
                className="min-h-11 rounded-lg bg-[var(--action)] px-4 py-2 text-sm font-semibold text-[var(--on-action)] hover:bg-[var(--action-hover)]"
              >
                {t("finder.justOutside.widenRange")}
              </button>
            ) : null}
            {eff.budget !== null ? (
              <button
                type="button"
                onClick={() => {
                  const step = isNew ? 10000 : 5000;
                  setBudget(eff.budget! + step >= budgetRange.max ? null : eff.budget! + step);
                }}
                className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {t("finder.justOutside.widenBudget", { amount: formatMoney(eff.budget + (isNew ? 10000 : 5000), props.currency, locale) })}
              </button>
            ) : null}
            {hasExtraFilters ? (
              <button
                type="button"
                onClick={() => setFilter(defaultFilters())}
                className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {t("finder.justOutside.clearFilters")}
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* "Just outside your filters" — zero dead ends with one-click filter adjust */}
      {result && result.closest.length > 0 ? (
        <section
          className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6"
          aria-labelledby="just-outside-heading"
          data-testid="hero-closest"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="just-outside-heading" className="text-lg font-bold text-[var(--ink)]">
                {t("finder.justOutside.title")}
              </h2>
              <p className="text-sm text-[var(--ink-2)]">{t("finder.justOutside.sub")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {eff.answers.strictWinter ? (
                <button
                  type="button"
                  onClick={() => setStrictWinter(false)}
                  className="min-h-11 rounded-lg bg-[var(--action)] px-3 py-1.5 text-xs font-semibold text-[var(--on-action)] hover:bg-[var(--action-hover)]"
                >
                  {t("finder.justOutside.widenRange")}
                </button>
              ) : null}
              {hasExtraFilters ? (
                <button
                  type="button"
                  onClick={() => setFilter(defaultFilters())}
                  className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  {t("finder.justOutside.clearFilters")}
                </button>
              ) : null}
            </div>
          </div>
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {result.closest.map((c) => {
              const name = `${c.row.make_name} ${c.row.model_name} ${c.row.variant_name}`;
              const canAdjust = c.misses.length > 0 && c.result.band !== "ruled-out";
              const missReasons: FilterOutReason[] = c.misses.map((m) =>
                (m.field === "real_range_km" || m.field === "real_range_winter_km") && m.dir === "min"
                  ? { kind: "range", have: m.have, need: m.need, strictWinter: m.field === "real_range_winter_km" }
                  : { kind: "preset", field: m.field, have: m.have, need: m.need, dir: m.dir },
              );
              const missList = c.misses
                .map((m) => `${m.field.replace(/_/g, " ")} (${m.have ?? "—"} vs ${m.need})`)
                .join(", ");
              return (
                <li key={c.row.variant_id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <Link href={variantHref(props.base, c.row)} className="font-semibold text-[var(--ink)] hover:text-[var(--action)] hover:underline">
                      {name}
                    </Link>
                    <p className="text-xs text-[var(--ink-2)] tabular-nums">
                      {priceRangeLabel(c.price, props.currency, locale, t, isNew)}
                      {typeof c.row.real_range_winter_km === "number"
                        ? ` · ${t("finder.closest.winter", { km: formatNumber(c.row.real_range_winter_km, locale, 0) })}`
                        : ""}
                      {c.misses.length ? ` · ${t("finder.closest.misses", { list: missList })}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {canAdjust ? (
                      <button
                        type="button"
                        onClick={() => adjustFiltersForReasons(missReasons)}
                        className="min-h-11 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                        data-testid="closest-widen-btn"
                      >
                        {t("finder.missing.adjust")}
                      </button>
                    ) : (
                      <Link
                        href={variantHref(props.base, c.row)}
                        className="min-h-11 inline-flex items-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                      >
                        {t("finder.missing.viewCar")}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Slide-over provenance & licences drawer */}
      <SourcesDrawer
        pick={drawerPick}
        photo={drawerPick ? props.photos?.[drawerPick.row.generation_id] : null}
        currency={props.currency}
        locale={locale}
        level={level}
        release={props.release}
        sources={props.sources}
        t={t}
        onClose={closeDrawer}
      />
    </section>
  );
}
