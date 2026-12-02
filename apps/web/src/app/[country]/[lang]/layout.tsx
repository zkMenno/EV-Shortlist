// Root layout for every public page (Decision 015): /{country}/{lang}/…. The language comes from
// the URL, never from request headers, so pages below can be statically generated and
// <html lang> is right per route. Only served pairs exist (a country's own languages + EN).
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { parkedEnabled } from "@/config/features";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CompareTray } from "@/components/CompareTray";
import { LanguageBanner } from "@/components/LanguageBanner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CountrySwitcher, LanguageSwitcher } from "@/components/Switchers";
import { COUNTRIES, COUNTRY_SLUGS, isCountrySlug, isServed, servedPairs } from "@/config/countries";
import { siteName } from "@/config/site";
import { getClientDict, getDict, makeT } from "@/i18n";
import { getCatalogue } from "@/lib/catalogue";
import { siteBase, siteUrl } from "@/lib/site-paths";
import "../../globals.css";
import { fontVars } from "../../fonts";

export const dynamicParams = false;

export function generateStaticParams() {
  return servedPairs();
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: siteName, template: `%s · ${siteName}` },
  description:
    "Independent finder for new and used electric cars: real-world range, charging and prices.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

type Props = { children: ReactNode; params: Promise<{ country: string; lang: string }> };

export default async function SiteLayout({ children, params }: Props) {
  const { country, lang } = await params;
  if (!isCountrySlug(country) || !isServed(country, lang)) notFound();
  const cfg = COUNTRIES[country];
  const dict = getClientDict(lang);
  const t = makeT(dict);
  const cat = getCatalogue();
  const base = siteBase(country, lang);

  return (
    // suppressHydrationWarning: /theme-init.js may set data-theme on <html> before React hydrates.
    <html lang={lang} className={fontVars} suppressHydrationWarning>
      <head>
        {/* Same-origin, blocking on purpose: applies the remembered theme before first paint. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
      </head>
      <body className="min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
        >
          {t("nav.skip")}
        </a>
        {/* Decision 082: one served language (English only at launch) = no banner, no picker. */}
        {cfg.served.length > 1 ? (
          <LanguageBanner
            country={country}
            lang={lang}
            served={cfg.served}
            dict={dict}
            offers={Object.fromEntries(cfg.served.map((l) => [l, getDict(l)["banner.lang.offer"]]))}
          />
        ) : null}
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur print:hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href={base} className="inline-flex items-center gap-2 text-lg font-bold tracking-[-0.03em] text-[var(--ink)]">
              <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--action)]" />
              {siteName}
            </Link>
            <nav aria-label={t("nav.main")} className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              <Link href={base} className="min-h-11 inline-flex items-center font-medium text-[var(--ink)] hover:text-[var(--action)]">
                {t("nav.explore")}
              </Link>
              <Link href={`${base}/cars`} className="min-h-11 inline-flex items-center font-medium text-[var(--ink)] hover:text-[var(--action)]">
                {t("nav.allCars")}
              </Link>
              <Link href={`${base}/compare`} className="min-h-11 inline-flex items-center font-medium text-[var(--ink)] hover:text-[var(--action)]">
                {t("nav.compare")}
              </Link>
              {parkedEnabled("rankings") ? (
                <Link href={`${base}/top`} className="min-h-11 inline-flex items-center font-medium text-[var(--ink-2)] hover:text-[var(--ink)]">
                  {t("nav.rankings")}
                </Link>
              ) : null}
              <Link href={`${base}/learn`} className="min-h-11 inline-flex items-center font-medium text-[var(--ink-2)] hover:text-[var(--ink)]">
                {t("nav.learn")}
              </Link>
            </nav>
            <div className="ml-auto flex flex-wrap items-center gap-2.5">
              <CountrySwitcher
                country={country}
                label={t("header.country")}
                countries={COUNTRY_SLUGS.map((c) => ({ slug: c, name: COUNTRIES[c].name }))}
              />
              {cfg.served.length > 1 ? (
                <LanguageSwitcher lang={lang} label={t("header.language")} langs={cfg.served} />
              ) : null}
              <ThemeToggle label={t("theme.night")} help={t("theme.help")} />
            </div>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-7xl px-4 pb-32 pt-6">
          {children}
        </main>
        <footer className="mx-auto max-w-7xl px-4 pb-32 text-xs text-slate-700">
          <p>{t("footer.units", { currency: cfg.currency })}</p>
          <p>
            {cat.origin() === "fixture"
              ? t("footer.fixture")
              : t("footer.release", { n: cat.release() })}
          </p>
          <p className="mt-1">
            <Link
              href={`${base}/about`}
              className="text-blue-800 underline underline-offset-2 hover:text-blue-950"
              data-testid="footer-about"
            >
              {t("footer.about")}
            </Link>
            {" · "}
            <Link href={`${base}/data`} className="text-blue-800 underline underline-offset-2 hover:text-blue-950" data-testid="footer-data">
              {t("footer.data")}
            </Link>
          </p>
        </footer>
        <CompareTray base={base} dict={dict} />
      </body>
    </html>
  );
}
