// /learn articles (content/learn, WS3) as parsed at build time by scripts/learn.mjs. Server only.
import type { Lang } from "@/config/countries";
import { parkedEnabled } from "@/config/features";
import generated from "@/config/learn.generated.json";

export type Inline =
  | { t: "text"; v: string }
  | { t: "code"; v: string }
  | { t: "strong" | "em"; c: Inline[] }
  | { t: "link"; href: string; c: Inline[] }
  | { t: "term"; id: string; v?: string };

export type Block =
  | { t: "h"; level: 1 | 2 | 3; c: Inline[] }
  | { t: "p"; c: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] }
  | { t: "table"; head: Inline[][]; rows: Inline[][][] };

export interface ArticleFile {
  title: string;
  review: "needed" | "done";
  updated: string | null;
  glossary: string[];
  terms: string[];
  sources: { title: string; url: string; retrieved: string | null }[];
  blocks: Block[];
}

export interface Article {
  slug: string;
  order: number;
  /** Non-launch guide (Decision 051, T-176): kept in repo, hidden unless EXTRA_LEARN=1 / PARKED=1. */
  parked?: boolean;
  title: Partial<Record<Lang, string>>;
  langs: Lang[];
  files: Partial<Record<Lang, ArticleFile>>;
}

const data = generated as unknown as { articles: Article[] };

export function articles(env?: Record<string, string | undefined>): Article[] {
  return parkedEnabled("extraLearn", env) ? data.articles : data.articles.filter((a) => !a.parked);
}

export function article(slug: string, env?: Record<string, string | undefined>): Article | undefined {
  return articles(env).find((a) => a.slug === slug);
}

/** The file for `lang`, else EN (`fallback: true`). */
export function articleFile(a: Article, lang: Lang): { file: ArticleFile; lang: Lang; fallback: boolean } | null {
  const own = a.files[lang];
  if (own) return { file: own, lang, fallback: false };
  const en = a.files.en;
  return en ? { file: en, lang: "en", fallback: lang !== "en" } : null;
}

export function articleTitle(a: Article, lang: Lang): string {
  return a.title[lang] ?? a.title.en ?? a.slug;
}
