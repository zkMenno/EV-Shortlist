// "Popular used EVs" on the landing (T-131): the editorial list (data/editorial/popular_used.yaml,
// WS3; via scripts/popular-used.mjs) turned into generation cards from the release. Order and
// contents are data. A listed generation without any variant row in the release is skipped (never
// an empty card), and the next one moves up, so the landing still shows `landing_count` cards.
import type { Country } from "@ev/schema";
import data from "@/config/popular-used.generated.json";
import type { ExploreRow } from "./explore-data";
import { generationCards, type GenCard } from "./generation-cards";
import { generationTitle } from "./generation-title";

/** The points behind the list (shown under "How we pick these", T-169). */
export interface PopularUsedMethod {
  registration_top: number;
  owner_points: { shortlist: number; consider: number; ruled_out: number };
  favourite_bonus: number;
}

export interface PopularUsedList {
  landing_count: number;
  method: PopularUsedMethod;
  generations: { generation_id: string; why: string }[];
}

export const POPULAR_USED: PopularUsedList = data;

export interface PopularCard {
  card: GenCard;
  why: string;
}

export function popularUsedCards(rows: readonly ExploreRow[], country: Country, list: Pick<PopularUsedList, "landing_count" | "generations"> = POPULAR_USED): PopularCard[] {
  const byGen = new Map<string, ExploreRow[]>();
  for (const r of rows) {
    const g = byGen.get(r.generation_id);
    if (g) g.push(r);
    else byGen.set(r.generation_id, [r]);
  }
  const out: PopularCard[] = [];
  for (const g of list.generations) {
    if (out.length >= list.landing_count) break;
    const gen = byGen.get(g.generation_id);
    if (!gen?.length) continue;
    const card = generationCards(gen, country)[0];
    if (card) out.push({ card, why: g.why });
  }
  return out;
}

/**
 * Card headings for the landing (T-171): "Make Model", unless two cards would read the same
 * ("Kia Niro EV" gen 1 and gen 2); those get the full generation title ("Kia e-Niro (Gen 1, DE)").
 * `withGeneration` tells the card its heading already names the generation (no second mention).
 */
export function popularTitles(cards: readonly Pick<PopularCard, "card">[]): { title: string; withGeneration: boolean }[] {
  const plain = cards.map(({ card }) => `${card.lead.make_name} ${card.lead.model_name}`);
  const count = new Map<string, number>();
  for (const n of plain) count.set(n, (count.get(n) ?? 0) + 1);
  return cards.map(({ card }, i) => {
    const name = plain[i] ?? "";
    if ((count.get(name) ?? 0) < 2) return { title: name, withGeneration: false };
    const full = generationTitle(card.lead);
    // A generation name that adds nothing ("Niro EV") can't tell them apart: fall back to the years.
    return full === name ? { title: `${name} (${card.yearStart}–${card.yearEnd ?? ""})`, withGeneration: false } : { title: full, withGeneration: true };
  });
}

/** A negative number with a real minus sign (U+2212), not an ASCII hyphen ("−10", T-171). */
export function minusSign(text: string): string {
  return text.replace(/^-/, "\u2212");
}
