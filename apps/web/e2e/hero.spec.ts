import { expect, test } from "@playwright/test";
import { SERVED_ROUTES } from "./langs";
import { HAS_SCORES, HAS_USED_PRICES, NO_SCORES_REASON } from "./release";
import ownerNotes from "../src/config/owner-notes.generated.json" with { type: "json" };

/** Total qualifying models from hero-count ("N models fit…" or "P of N cars that fit your driving…"). */
async function fitCount(page: import("@playwright/test").Page): Promise<number> {
  const count = page.getByTestId("hero-count");
  await expect(count).toHaveText(/(\d+ of \d+ cars? that fit|\d+ models? fits?|1 car fits)/);
  const text = await count.innerText();
  const ofMatch = /\d+ of (\d+) cars?/.exec(text);
  if (ofMatch) return Number(ofMatch[1]);
  return Number(/(\d+)/.exec(text)![1]);
}

// T-080: the landing-page hero ranks the published release for each profile.
const PROFILES: [string, string][] = [
  ["road-tripper", "role=only&trips=monthly&charge=home"],
  ["daily driver", "role=main&trips=never&charge=home"],
  ["runabout", "role=second&charge=home"],
  ["kerbside charger", "role=only&trips=often&charge=public_only&area=city"],
];

for (const [name, qs] of PROFILES) {
  test(`hero: ${name} gets a top 10 with the first 5 as the shortlist`, async ({ page }) => {
    test.skip(!HAS_SCORES, NO_SCORES_REASON);
    await page.goto(`/nl/en?${qs}`);
    // A top 10, or every model that fits when fewer do: T-138 leaves out cars with an unknown must-have,
    // and release 4 has fewer than 10 road-trippers with range, DC and boot all known.
    const fit = await fitCount(page);
    expect(fit, "some models fit this profile").toBeGreaterThan(0);
    await expect(page.getByTestId("hero-card")).toHaveCount(Math.min(10, fit));
    const total = Math.min(10, fit);
    // Decision 064: the shortlist holds priced cars only (up to 5); unpriced cars follow under "more".
    const short = page.getByTestId("hero-shortlist").getByTestId("hero-card");
    const n = await short.count();
    // The shortlist is as long as the priced cars allow: min(5, priced cards in the top 10), since
    // priced cars come first. With used prices in the release, no profile without a budget is empty.
    const bases = await page.getByTestId("hero-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-price-basis")));
    expect(n).toBe(Math.min(5, bases.filter((b) => b !== "none").length));
    if (HAS_USED_PRICES) expect(n, "a release with used prices has priced cars for this profile").toBeGreaterThan(0);
    for (const basis of await short.evaluateAll((els) => els.map((e) => e.getAttribute("data-price-basis")))) expect(basis).not.toBe("none");
    // After the shortlist: more priced cars ("hero-more"), then unpriced cars without a place number.
    const more = await page.getByTestId("hero-more").getByTestId("hero-card").count();
    const noPrice = page.getByTestId("hero-no-price").getByTestId("hero-card");
    expect(more + (await noPrice.count())).toBe(total - n);
    for (const c of await noPrice.evaluateAll((els) => els.map((e) => [e.getAttribute("data-price-basis"), e.getAttribute("data-rank")]))) expect(c).toEqual(["none", null]);
    await expect(page.getByTestId("hero-why").first()).not.toBeEmpty();
  });
}

// T-132 + T-183: two questions per stop, one per screen; the step is in the URL and Back goes to the previous question.
test("hero: one question at a time, from country to the top 10", async ({ page }) => {
  await page.goto("/nl/en");
  const hero = page.getByTestId("hero");
  await expect(hero).toHaveAttribute("data-step", "country");
  await expect(page.getByTestId("hero-road").locator('[aria-current="step"]')).toContainText("Where");
  await expect(page.getByRole("radio", { name: "Netherlands" })).toBeChecked();
  await expect(page.getByRole("group", { name: "Where are you buying?" })).toBeVisible();
  await expect(page.getByTestId("hero-stepline")).toHaveText("Step 1 of 3 · question 1 of 2");
  await page.getByText("Netherlands", { exact: true }).click();
  await expect(hero).toHaveAttribute("data-step", "area");
  await expect(page).toHaveURL(/q=area/);
  // The heading of the new question takes focus (screen readers hear it, keyboard starts there).
  await expect(page.getByRole("heading", { name: "Where do you live?" })).toBeFocused();
  await expect(page.getByTestId("hero-trail")).toContainText("Netherlands");
  await page.getByText("Town or suburb").click();
  await expect(hero).toHaveAttribute("data-step", "use");
  await expect(page).toHaveURL(/area=town/);
  await expect(page.getByTestId("hero-stepline")).toHaveText("Step 2 of 3 · question 1 of 2");
  // Browser back = previous question, answer kept.
  await page.goBack();
  await expect(hero).toHaveAttribute("data-step", "area");
  await expect(page.getByRole("radio", { name: "Town or suburb" })).toBeChecked();
  await page.goForward();
  await expect(hero).toHaveAttribute("data-step", "use");
  // T-185: the furthest place without charging; there and back doubles it (300 km → road trips).
  await expect(page.getByTestId("hero-trip-next")).toHaveAttribute("aria-disabled", "true");
  // Review N2: the switch alone writes no profile.
  await page.getByTestId("hero-q-back").getByText("There and back", { exact: true }).click();
  await expect(page).not.toHaveURL(/trips=/);
  await page.getByTestId("hero-trip-150").click();
  await page.getByTestId("hero-q-back").getByText("There and back", { exact: true }).click();
  await expect(page.getByTestId("hero-trip-need")).toContainText("300 km on one charge");
  await expect(page.getByTestId("hero-trip-need")).toContainText("420 km of real range");
  await page.getByTestId("hero-trip-next").click();
  await expect(hero).toHaveAttribute("data-step", "charge");
  await expect(page).toHaveURL(/role=main/);
  await expect(page).toHaveURL(/trips=few_a_year/);
  await expect(page).toHaveURL(/km=150/);
  await expect(page).toHaveURL(/back=1/);
  await expect(page.getByTestId("hero-trail-use")).toContainText("150 km there and back");
  await page.getByText("At home", { exact: true }).click();
  await expect(hero).toHaveAttribute("data-step", "budget");
  // After the driving questions the trail shows the profile name, not the single answers.
  await expect(page.getByTestId("hero-trail-profile")).toContainText("Road-tripper");
  await expect(page.getByTestId("hero-trail").getByRole("button")).toHaveCount(2);
  await page.getByTestId("hero-budget-30000").click();
  await expect(page.getByTestId("hero-budget-30000")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("hero-monthly")).toContainText(/≈ .+ a month|official typical loan rate/);
  await page.getByTestId("hero-q-cond").getByText("Used", { exact: true }).click();
  await expect(page.getByTestId("hero-cond-used")).toBeChecked();
  // T-183: "Show my top 10" is on the first screen (it was below the fold).
  await expect(page.getByTestId("hero-show")).toBeInViewport();
  await page.getByTestId("hero-show").click();
  await expect(hero).toHaveAttribute("data-step", "results");
  await expect(page).not.toHaveURL(/[?&]q=/);
  await expect(page).toHaveURL(/budget=30000/);
  await expect(page.getByTestId("hero-summary")).toContainText("Netherlands · used · up to €30,000");
  await expect(page.getByTestId(HAS_SCORES ? "hero-card" : "hero-no-scores").first()).toBeVisible();
  // Edit goes back to the budget question with every answer kept.
  await page.getByTestId("hero-edit").click();
  await expect(hero).toHaveAttribute("data-step", "budget");
  await page.getByTestId("hero-trail-country").click();
  await expect(hero).toHaveAttribute("data-step", "country");
});

test("hero: a second car is one tick; a short trip is daily driving; old q=role links open the use question", async ({ page }) => {
  await page.goto("/nl/en?q=role");
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "use");
  await page.getByTestId("hero-trip-km").fill("60");
  await page.getByTestId("hero-trip-next").click();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "charge");
  await expect(page).toHaveURL(/trips=never/);
  await page.getByTestId("hero-back").click();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "use");
  await page.getByTestId("hero-second").check();
  await page.getByTestId("hero-trip-next").click();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "charge");
  await expect(page).toHaveURL(/role=second/);
  await expect(page.getByTestId("hero-stepline")).toHaveText("Step 2 of 3 · question 2 of 2");
  await page.getByTestId("hero-back").click();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "use");
});

test("hero: arrow keys only move the selection; Enter answers and moves on", async ({ page }) => {
  await page.goto("/nl/en?q=charge&role=main&trips=never&area=town");
  await page.getByRole("radio", { name: /At home/ }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio", { name: /At work/ })).toBeChecked();
  await page.waitForTimeout(400);
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "charge");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "budget");
  await expect(page).toHaveURL(/charge=work/);
});

test("hero: picking another country opens that country at the next question", async ({ page }) => {
  await page.goto("/nl/en?q=country&role=main");
  await page.getByText("Belgium", { exact: true }).click();
  await expect(page).toHaveURL(/\/be\/en\?.*q=area/);
  await expect(page).toHaveURL(/role=main/);
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "area");
});

for (const q of ["country", "area", "use", "charge", "budget"]) {
  test(`hero: the ${q} question fits a 360 px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/nl/en?q=${q}&role=only&trips=often&charge=home&area=city&budget=25000`);
    await expect(page.getByTestId("hero")).toHaveAttribute("data-step", q);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    // Every answer tile is a big target (AnswerTile: ≥ 56 px, 64 px in one column).
    for (const box of await page.locator(".evs-opt").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(56);
    // No answer is cut or split mid-word ("Netherla-nds" at 360 px in the first build).
    for (const [text, over] of await page.locator(".evs-opt b").evaluateAll((els) => els.map((e) => [e.textContent, e.scrollWidth - e.clientWidth] as const))) expect(over, String(text)).toBeLessThanOrEqual(0);
  });
}

test("hero: without release scores it says 'ranking not available yet' and ranks nothing (Decision 065)", async ({ page }) => {
  test.skip(HAS_SCORES, "the release under test has shortlist_scores.json");
  await page.goto("/nl/en?role=only&trips=monthly&charge=home&budget=15000");
  await expect(page.getByTestId("hero-no-scores")).toContainText("Ranking not available yet");
  await expect(page.getByTestId("hero-card")).toHaveCount(0);
  await page.goto("/nl/en?role=second");
  await expect(page.getByTestId("hero-no-scores")).toContainText("Ranglijst nog niet beschikbaar");
});

test("hero: changing the budget re-ranks without a reload", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?role=only&trips=monthly&cond=new");
  // T-138: fewer than 10 new road-trippers may have every must-have figure known.
  await expect(page.getByTestId("hero-card")).toHaveCount(Math.min(10, await fitCount(page)));
  await expect(page.getByTestId("hero-card").first()).toBeVisible();
  const marker = await page.evaluate(() => {
    (window as unknown as { __noReload: boolean }).__noReload = true;
    return true;
  });
  expect(marker).toBe(true);
  const before = await page.getByTestId("hero-count").innerText();
  // T-132: the budget is its own question; Edit opens it, "Show my top 10" comes back.
  await page.getByTestId("hero-edit").click();
  await page.getByTestId("hero-budget-40000").click();
  await page.getByTestId("hero-show").click();
  await expect(page.getByTestId("hero-count")).not.toHaveText(before);
  await expect(page).toHaveURL(/budget=40000/);
  expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
  // New cars with a known price stay within budget.
  for (const p of await page.getByTestId("hero-price").allInnerTexts()) {
    const m = /New: €([\d,]+)/.exec(p);
    if (m) expect(Number(m[1]!.replace(/,/g, ""))).toBeLessThanOrEqual(40000);
  }
});

test("hero: removing a profile filter and adding to compare", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?role=only&trips=monthly");
  const chips = page.getByTestId("hero-presets").getByRole("button");
  const n = await chips.count();
  await chips.first().click();
  await expect(page.getByTestId("hero-presets").getByRole("button")).toHaveCount(n - 1);
  await expect(page).toHaveURL(/pxoff=/);
  await page.getByTestId("hero-compare").first().click();
  await expect(page.getByTestId("hero-compare").first()).toHaveAttribute("aria-pressed", "true");
});

test("hero: works at 360 px without sideways scrolling, NL in English (Decision 082)", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/nl/en?role=second&budget=20000");
  await expect(page.getByTestId("hero-card")).toHaveCount(10);
  await expect(page.getByTestId("hero-shortlist")).toContainText("Your shortlist");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("hero: Nerd shows how the score is built", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?role=only&trips=monthly&level=nerd");
  await expect(page.getByTestId("hero-nerd").first()).toContainText("Score");
  // The scores are the release's own (Decision 065), and Nerd mode says so.
  await expect(page.getByTestId("hero-nerd-source").first()).toContainText("shortlist_scores.json");
});

test("hero: Nerd value column shows the car's own fast-charge figure in km (T-097)", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?role=only&trips=monthly&level=nerd");
  const card = page.getByTestId("hero-card").first();
  const cell = card.getByTestId("hero-nerd-value-dc-speed");
  await expect(cell).toContainText("km");
  const nerd = (await cell.textContent()) ?? "";
  // Same figure as the card's own "fast charging (N km in 20 min)" line, not the ×3 km/h score unit.
  const why = (await card.getByTestId("hero-why").textContent()) ?? "";
  const own = why.match(/([\d,.]+) km in 20 min/)?.[1];
  expect(own, `card why line: ${why}`).toBeTruthy();
  expect(nerd).toBe(`${own} km in 20 min`);
});

test("hero: links the launch /learn guides that exist", async ({ page }) => {
  await page.goto("/nl/en?role=main&trips=never");
  const learn = page.getByTestId("hero-learn");
  await expect(learn.getByRole("link", { name: "Winter range explained" })).toHaveAttribute("href", "/nl/en/learn/winter-range");
  await expect(learn.getByRole("link")).toHaveCount(3);
  // T-082 published the battery guide as batteries-health.
  await expect(learn.getByRole("link").nth(2)).toHaveAttribute("href", "/nl/en/learn/batteries-health");
});

test("hero: the keep-8 checkbox is named by its label only (the ⓘ sits outside it)", async ({ page }) => {
  await page.goto("/nl/en?role=main&trips=never");
  // T-132: the box moved into Refine (no scores for it yet, so it doesn't take a question slot).
  await page.getByTestId("hero-refine").locator("summary").click();
  await expect(page.getByRole("checkbox", { name: "I want to keep it 8 years or more", exact: true })).toHaveCount(1);
});

// Every served route, every card: German compounds and units are wider than Dutch (T-097 review
// found 18 px). Routes come from the countries config (Decision 082: /{country}/en for all seven
// now; the other languages join again by themselves when config serves them). The test fails if a
// route redirects.
for (const route of SERVED_ROUTES) test(`hero: ${route} Nerd score table fits a 360 px phone (verify-web found 7 px overflow)`, async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`/${route}?role=only&trips=monthly&level=nerd`);
  expect(new URL(page.url()).pathname, "route was redirected, so this language isn't really tested").toBe(`/${route}`);
  await expect(page.getByTestId("hero-nerd").first()).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  // Numbers stay whole ("1.161,6", never "1.161," / "6") and the table isn't cut off in its card.
  // A value's unit may wrap ("387 km" / "in 20 min", T-097), so this measures each number, not each cell.
  const table = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('[data-testid="hero-nerd"] table')].map((t) => t.parentElement!);
    const cells = boxes.flatMap((box) => [...box.querySelectorAll("td")]).filter((td) => /\d/.test(td.textContent ?? ""));
    let split = 0;
    for (const td of cells) {
      const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        for (const m of (n.textContent ?? "").matchAll(/\d[\d.,\u202f\u00a0]*/g)) {
          const r = document.createRange();
          r.setStart(n, m.index!);
          r.setEnd(n, m.index! + m[0].length);
          if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) split++;
        }
      }
    }
    return { clipped: Math.max(...boxes.map((b) => b.scrollWidth - b.clientWidth)), numberCells: cells.length, split };
  });
  expect(table.numberCells).toBeGreaterThan(0);
  expect(table.split).toBe(0);
  expect(table.clipped).toBeLessThanOrEqual(0);
  // Font-independent: CI's system font rendered DE 16 px wider than a dev machine (T-097 review).
  // Text 12 % wider must still fit, with every number whole.
  await page.addStyleTag({ content: '[data-testid="hero-nerd"] table { letter-spacing: 0.12em }' });
  const wide = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('[data-testid="hero-nerd"] table')].map((t) => t.parentElement!);
    const nums = [...document.querySelectorAll('[data-testid^="hero-nerd-value-"] span')];
    return {
      clipped: Math.max(...boxes.map((b) => b.scrollWidth - b.clientWidth)),
      split: nums.filter((s) => new Set([...s.getClientRects()].map((x) => Math.round(x.top))).size > 1).length,
      nums: nums.length,
    };
  });
  expect(wide.nums).toBeGreaterThan(0);
  expect(wide.split).toBe(0);
  expect(wide.clipped).toBeLessThanOrEqual(0);
});

// T-115 (Decision 064, A-35 B2): the budget changes the result. Needs a release with used prices and
// shortlist scores (release 2); skipped on release 1.
const ROAD = "/nl/en?role=only&trips=monthly&charge=home";
// The road-tripper's own presets (350+ km real range, 200+ km in 20 min, 380+ l boot) leave no priced
// NL car at €15k in today's data, so the €15k shortlist is checked with them removed (pxoff) and the
// preset run must then explain its empty shortlist instead of silently showing nothing.
const PRESETS_OFF = "pxoff=boot_l,dc_km_per_20min,real_range_km";
test("hero: road-tripper NL at €15k and €35k gives different top 10s; the top 5 stay within budget", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  const top = async (qs: string) => {
    await page.goto(`${ROAD}&${qs}`);
    // T-138: with its presets on, the €15k road-tripper may have no card at all (an unknown must-have
    // counts as not met), so wait for the results, not for a card.
    await expect(page.getByTestId("hero-results")).toBeVisible();
    const all = await page.getByTestId("hero-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")));
    const short = await page
      .getByTestId("hero-shortlist")
      .getByTestId("hero-card")
      .evaluateAll((els) => els.map((e) => ({ price: Number(e.getAttribute("data-price")), basis: e.getAttribute("data-price-basis") })));
    // Decision 064 / A-35 B2: no unpriced card carries a place number, so none is in places 1-5.
    const cards = await page.getByTestId("hero-card").evaluateAll((els) => els.map((e) => ({ rank: e.getAttribute("data-rank"), basis: e.getAttribute("data-price-basis") })));
    for (const c of cards) expect(c.rank === null, `rank ${c.rank} with basis ${c.basis}`).toBe(c.basis === "none");
    const ranked = cards.filter((c) => c.rank !== null);
    expect(ranked.map((c) => Number(c.rank))).toEqual(ranked.map((_, i) => i + 1));
    const unpricedCards = cards.filter((c) => c.basis === "none").length;
    // Fewer than 5 priced cars: the unpriced section says plainly that no more priced cars fit.
    if (unpricedCards && ranked.length < 5) await expect(page.getByTestId("hero-no-price").getByRole("heading", { level: 3 })).toHaveText(/No more cars with a known price fit/);
    return { all, short, ranked: ranked.length, noPriced: (await page.getByTestId("hero-no-priced").count()) + (await page.getByTestId("hero-empty").count()) };
  };
  const low = await top("budget=15000");
  const lowOff = await top(`budget=15000&${PRESETS_OFF}`);
  const high = await top("budget=35000");
  expect(low.all).not.toEqual(high.all);
  expect(lowOff.all).not.toEqual(high.all);
  // Not an empty pass: the release has priced road-tripper cars within both budgets.
  expect(lowOff.short.length, "€15k shortlist (presets off) is empty").toBeGreaterThan(0);
  expect(high.short.length, "€35k shortlist is empty").toBeGreaterThan(0);
  // An empty shortlist always says why (no priced car fits, or nothing fits at all).
  expect(low.noPriced).toBe(low.short.length === 0 ? 1 : 0);
  for (const [r, b] of [[low, 15000], [lowOff, 15000], [high, 35000]] as const) {
    for (const c of r.short) {
      expect(c.basis).not.toBe("none");
      expect(c.price).toBeLessThanOrEqual(b);
    }
  }
  // An unpriced card at €15k may not stand for a generation (else model) whose known prices are all
  // over €15k (T-115 review: unpriced Q6 / ID.7 / Taycan versions leaked into the €15k list).
  for (const qs of ["budget=15000", `budget=15000&${PRESETS_OFF}`]) {
    await page.goto(`${ROAD}&${qs}`);
    const dataUrl = /\/data\/catalogue-\w+\.json/.exec(await page.content())![0];
    type Row = { variant_id: string; generation_id: string; model_id: string; on_sale_new?: boolean; price_new?: Record<string, { amount: number }>; used_bands?: Record<string, [number, number | null, number][]> };
    const rows = ((await (await page.request.get(dataUrl)).json()) as { rows: Row[] }).rows;
    const prices = (r: Row) => [...(r.used_bands?.NL ?? []).map((b) => b[2]), ...(r.on_sale_new && r.price_new?.NL ? [r.price_new.NL.amount] : [])];
    const unpriced = await page.locator('[data-testid="hero-card"][data-price-basis="none"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")));
    expect(unpriced.length, "the release has unpriced cars, so this check runs").toBeGreaterThan(0);
    for (const id of unpriced) {
      const me = rows.find((r) => r.variant_id === id)!;
      const gen = rows.filter((r) => r.generation_id === me.generation_id).flatMap(prices);
      const known = gen.length ? gen : rows.filter((r) => r.model_id === me.model_id).flatMap(prices);
      if (known.length) expect(Math.min(...known), `${id}: every sibling price is over €15k`).toBeLessThanOrEqual(15000);
    }
  }
});

// Nerd mode names how each price was made from the release row's own fields (Decision 064).
test("hero: Nerd price text comes from the used price row (curve, countries, source, date), not a fixed citation", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  await page.goto(`${ROAD}&budget=35000&level=nerd`);
  const est = page.locator('[data-testid="hero-card"][data-price-basis="estimate"]').first();
  await expect(est).toBeVisible();
  const how = est.getByTestId("hero-price-how");
  await expect(how).toContainText(/depreciation curve/);
  await expect(how).toContainText(/\(\d{4}-\d{2}-\d{2}\)/);
  await expect(how).not.toContainText("R-40");
  const band = page.locator('[data-testid="hero-card"][data-price-basis="band"]').first();
  await expect(band.getByTestId("hero-price-how")).toContainText(/counted listings/);
});

// Depth + parallax (UX, Menno 2026-11-17): layers drift with scroll; reduced motion keeps the flat scene.
test("landing: highway band layers slide sideways as you scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/nl/nl");
  const band = page.getByTestId("band-highway");
  await band.scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-live", "1");
  const fg = band.locator(".evs-scene--day [data-depth]").last();
  await expect(fg).toHaveAttribute("style", /translate3d/);
  const before = await fg.evaluate((e) => e.style.transform);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => fg.evaluate((e) => e.style.transform)).not.toBe(before);
  expect(await band.locator(".evs-scene--day [data-depth]").count()).toBe(9);
});

test("landing: reduced motion shows the flat scenes and no moving layers", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto("/nl/nl");
  await expect(page.getByTestId("hero-scene")).toHaveAttribute("data-live", "0");
  await expect(page.locator("[data-depth]")).toHaveCount(0);
  await expect(page.getByTestId("hero-scene").locator(".evs-scene--day img")).toBeVisible();
  await ctx.close();
});

// T-132 part 2: results layout (frames t132-d2 desktop, t132-m4 phone).
test("hero results (desktop): answers sidebar with change buttons, aligned shortlist columns, show-all link keeps the answers", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.setViewportSize({ width: 1280, height: 900 });
  // T-138: release 4 has no NL road-tripper at €25k with every must-have known, so €40k.
  await page.goto("/nl/en?role=main&trips=monthly&budget=40000");
  const rows = page.getByTestId("hero-shortlist").getByTestId("hero-card");
  await expect(rows.first()).toBeVisible();
  // Sidebar beside the list, not above it.
  const side = await page.getByTestId("hero-side").boundingBox();
  const list = await page.getByTestId("hero-shortlist").boundingBox();
  expect(side!.x + side!.width).toBeLessThanOrEqual(list!.x);
  const answers = page.getByTestId("hero-answers");
  await expect(answers).toBeVisible();
  await expect(answers).toContainText("Everything, road trips too");
  await expect(answers).toContainText("€40,000");
  // Every row's winter figure starts in the same column.
  const xs = await rows.getByTestId("hero-winter").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().right)));
  expect(new Set(xs).size, `winter column right edges ${xs}`).toBe(1);
  // "Show all cars" opens the catalogue with these answers and the suggested sort.
  // One "Show all cars" box on the results: the hero's (with the answers), not the landing's plain one.
  await expect(page.getByTestId("show-all-cars")).toBeHidden();
  const all = page.getByTestId("hero-all-cars-link");
  await expect(all).toHaveAttribute("href", /\/nl\/en\/cars\?.*role=main.*sort=-suggested/);
  // A change button goes straight to that question.
  await page.getByTestId("hero-answer-use").click();
  await expect(page).toHaveURL(/q=use/);
  await expect(page.getByTestId("hero-q-use")).toBeVisible();
  // Back on a question, the landing's box shows again.
  await expect(page.getByTestId("show-all-cars")).toBeVisible();
});

test("hero results (phone): compact rows with price, winter range and why; no sidebar list", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.setViewportSize({ width: 360, height: 800 });
  // T-138: release 4 has no NL road-tripper at €25k with every must-have known, so €40k.
  await page.goto("/nl/en?role=main&trips=monthly&budget=40000");
  const first = page.getByTestId("hero-shortlist").getByTestId("hero-card").first();
  await expect(first).toBeVisible();
  await expect(first.getByTestId("hero-why")).toContainText("Why:");
  await expect(first.getByTestId("hero-winter")).toContainText(/km|—/);
  await expect(page.getByTestId("hero-answers")).toBeHidden();
  await expect(page.getByTestId("hero-all-cars")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("budget field shows thousands separators (T-132 review N3)", async ({ page }) => {
  await page.goto("/nl/en?role=main&trips=monthly&q=budget");
  await page.getByTestId("hero-budget-30000").click();
  await expect(page.getByTestId("hero-budget")).toHaveValue("30,000");
  // T-185 review M2: a typed budget is not capped at the trip field's 1000.
  await page.getByTestId("hero-budget").fill("25000");
  await expect(page.getByTestId("hero-budget")).toHaveValue("25000");
  await expect(page).toHaveURL(/budget=25000/);
});

// T-152 / T-186 (G-76): at a small budget across all 7 launch countries (including UK), unpriced
// cars whose known prices (else their segment's, converted via ECB fx in non-EUR countries) are
// more than twice the budget are no fill-ins; at most 3 unpriced cars follow the priced ones.
test("hero: €/£15k road-tripper, daily and kerbside show at most 3 unpriced fill-ins, none of them E/F/J-large luxury cars, in all 7 countries (T-152, T-186, G-76)", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  test.setTimeout(180_000);
  const runs = [
    "role=only&trips=monthly&charge=home&budget=15000",
    "role=main&trips=never&charge=home&budget=15000",
    "role=only&trips=often&charge=public_only&area=city&budget=15000",
  ];
  for (const cc of ["nl", "be", "de", "fr", "es", "it", "uk"]) {
    for (const qs of runs) {
      await page.goto(`/${cc}/en?${qs}`);
      await expect(page.getByTestId("hero-results")).toBeVisible();
      const unpriced = await page.locator('[data-testid="hero-card"][data-price-basis="none"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")));
      expect(unpriced.length, `${cc} ${qs}`).toBeLessThanOrEqual(3);
      for (const id of unpriced) {
        expect(id, `${cc} ${qs}: ${id}`).not.toMatch(/^(lucid-air|zeekr-001|zeekr-7x|audi-e-tron-gt|audi-a6-e-tron|tesla-model-s|lotus-emeya|lotus-eletre)-/);
      }
      if ((cc === "nl" || cc === "uk") && qs !== runs[1]) {
        const leftOut = page.getByTestId("hero-left-out");
        await expect(leftOut, `${cc} ${qs}`).toBeVisible();
        if (cc === "nl") {
          await leftOut.getByTestId("hero-raise-budget").click();
          await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "budget");
        }
      }
    }
  }
});

// T-138 / T-186 (A-36 B1, A-37 M1, REVIEW R4 second half, G-76): profile fit on the published
// release across all 7 launch countries including UK. An unknown must-have counts as not met, so
// every numbered card has a known value on every preset field of its profile; release 4's Dacia
// Spring facelift (no range, DC or boot figure) is never a pick.
const FIT_COUNTRIES = ["nl", "be", "de", "fr", "es", "it", "uk"] as const;
const FIT_RUNS: [string, string, string[]][] = [
  ["road-tripper", "role=only&trips=monthly&charge=home", ["dc_km_per_20min", "real_range_km", "boot_l"]],
  ["road-tripper (main car)", "role=main&trips=monthly&charge=home", ["dc_km_per_20min", "real_range_km", "boot_l"]],
  ["road-tripper + kerbside", "role=only&trips=often&charge=public_only&area=city", ["dc_km_per_20min", "real_range_km", "boot_l", "ac_kw"]],
];
test("hero: every numbered road-tripper and kerbside card has its must-have figures; the no-data Spring facelift is never a pick (T-138, G-76)", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  test.setTimeout(240_000);
  type Row = { variant_id: string } & Record<string, unknown>;
  let rows: Row[] | null = null;
  let checked = 0;
  for (const cc of FIT_COUNTRIES) {
    for (const [name, qs, fields] of FIT_RUNS) {
      for (const budget of [15000, 25000, 35000]) {
        await page.goto(`/${cc}/en?${qs}&budget=${budget}`);
        await expect(page.getByTestId("hero-results")).toBeVisible();
        if (!rows) {
          const dataUrl = /\/data\/catalogue-\w+\.json/.exec(await page.content())![0];
          rows = ((await (await page.request.get(dataUrl)).json()) as { rows: Row[] }).rows;
        }
        const cards = await page.getByTestId("hero-card").evaluateAll((els) => els.map((e) => ({ id: e.getAttribute("data-variant")!, rank: e.getAttribute("data-rank") })));
        for (const c of cards) {
          const where = `${cc} ${name} €${budget}: ${c.id}`;
          expect(c.id, where).not.toBe("dacia-spring-gen1-facelift-65");
          if (c.rank === null) continue;
          const row = rows.find((r) => r.variant_id === c.id)!;
          // T-183: a generation Menno vetted (his sheet) may miss one figure; anything else has them all.
          const missing = fields.filter((f) => typeof row[f] !== "number");
          const vetted = (ownerNotes.eras as Record<string, string>)[row.generation_id as string];
          const allowed = vetted && vetted !== "ruled_out" ? 1 : 0;
          expect(missing.length, `${where} has no ${missing.join(", ")}`).toBeLessThanOrEqual(allowed);
          checked++;
        }
        // Cars left out for an unknown must-have are counted, never hidden silently.
        const note = page.getByTestId("hero-left-out-unknown");
        if (await note.count()) await expect(note).toContainText(/we don't know (their|its) /);
      }
    }
  }
  expect(checked, "not an empty pass: some numbered cards were checked").toBeGreaterThan(0);
});

// T-180 / T-186 (Decision 094, G-76): when fewer than 5 priced cars pass the must-haves, the
// nearest misses fill up to 5 priced cards in their own "Closest at your budget" group, after the
// passing cards, each saying what it misses. Unpriced fill-ins never satisfy the >= 5 priced bar.
const CLOSEST_RUNS: [string, string][] = [
  ["road-tripper", "role=only&trips=monthly&charge=home"],
  ["kerbside", "role=only&trips=often&charge=public_only&area=city"],
];
test("hero: road-tripper and kerbside at 15k and 35k show at least 5 priced cards, passing or marked closest, in every country (T-180, T-186, G-76)", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  test.setTimeout(240_000);
  for (const cc of ["nl", "be", "de", "fr", "es", "it", "uk"]) {
    for (const [name, qs] of CLOSEST_RUNS) {
      for (const budget of [15000, 35000]) {
        const where = `${cc} ${name} ${budget}`;
        await page.goto(`/${cc}/en?${qs}&budget=${budget}`);
        await expect(page.getByTestId("hero-results")).toBeVisible();
        const pricedPassing =
          (await page.locator('[data-testid="hero-shortlist"] [data-testid="hero-card"]:not([data-price-basis="none"])').count()) +
          (await page.locator('[data-testid="hero-more"] [data-testid="hero-card"]:not([data-price-basis="none"])').count());
        const closest = page.getByTestId("hero-closest-card");
        const n = await closest.count();
        expect(pricedPassing + n, `${where}: ${pricedPassing} priced passing + ${n} closest`).toBeGreaterThanOrEqual(5);
        if (pricedPassing >= 5) expect(n, where).toBe(0);
        if (!n) continue;
        // Its own group, after every passing card, with a heading; each card says what it misses.
        const group = page.getByTestId("hero-closest");
        await expect(group.getByRole("heading", { name: "Closest at your budget" })).toBeVisible();
        expect(n, where).toBe(Math.max(0, 5 - pricedPassing));
        const after = await page.evaluate(() => {
          const g = document.querySelector('[data-testid="hero-closest"]')!;
          return [...document.querySelectorAll('[data-testid="hero-card"]')].every((c) => c.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING);
        });
        expect(after, `${where}: closest group follows the passing cards`).toBe(true);
        for (const m of await closest.getByTestId("hero-closest-misses").allInnerTexts()) {
          expect(m, where).toMatch(/^Misses: .*(you asked|not known yet)/);
        }
        // A car the profile's own rules rule out says so and why (T-180 review S1).
        const gated = closest.and(page.locator("[data-ruled-out]"));
        for (const g of await gated.getByTestId("hero-closest-gate").allInnerTexts()) {
          expect(g, where).toMatch(/^Ruled out by our rules for this profile: \S/);
          // The road-trip floor is checked on the winter range (shortlist_params field_overrides), so it
          // must never claim "real range" next to a real range above 250 km (#266 review round 2, M1).
          expect(g, where).not.toMatch(/250 km real range/);
        }
        expect(await gated.getByTestId("hero-closest-gate").count(), where).toBe(await gated.count());
        for (const p of await closest.evaluateAll((els) => els.map((e) => Number(e.getAttribute("data-price"))))) {
          expect(p, `${where}: a closest car fits the budget`).toBeLessThanOrEqual(budget);
        }
      }
    }
  }
});

test("hero: the closest group fits a 360 px phone with ~6 % wider letters, in Nerd mode too, and is reachable by keyboard (T-180, G-44)", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  await page.setViewportSize({ width: 360, height: 800 });
  for (const level of ["", "&level=nerd"]) {
    await page.goto(`/nl/en?role=only&trips=monthly&charge=home&budget=15000${level}`);
    await expect(page.getByTestId("hero-closest")).toBeVisible();
    await page.addStyleTag({ content: "* { letter-spacing: 0.06em !important; }" });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `no sideways scroll${level}`).toBeLessThanOrEqual(0);
    for (const card of await page.getByTestId("hero-closest-card").all()) {
      const box = (await card.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(360);
    }
  }
  // Each closest card's name link and compare button are Tab stops, like the other rows.
  const link = page.getByTestId("hero-closest-card").first().getByRole("link").first();
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("hero-closest-card").first().getByTestId("hero-compare")).toBeFocused();
});

// T-185 review: skip from a second car is daily driving (M1); the trip chip shows and can be removed (N3).
test("hero: trip skip from a second car, and the trip chip on results", async ({ page }) => {
  await page.goto("/nl/en?q=use&area=town&role=second");
  await expect(page.getByTestId("hero-second")).toBeChecked();
  await page.getByTestId("hero-trip-skip").click();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-step", "charge");
  await expect(page).toHaveURL(/role=main/);
  await expect(page).toHaveURL(/trips=never/);
  await expect(page).not.toHaveURL(/km=/);

  await page.goto("/nl/en?role=main&trips=few_a_year&km=150&back=1&charge=home&area=town&budget=30000");
  const chip = page.getByRole("button", { name: /Does 300 km on one charge in winter/ });
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(page).toHaveURL(/pxoff=real_range_km/);
});

test("hero: a second car with a distance says both (review S3)", async ({ page }) => {
  await page.goto("/nl/en?role=second&km=150&back=1&charge=home&area=town&budget=30000");
  await expect(page.getByTestId("hero-trail-use").or(page.getByText("A second car · 150 km there and back")).first()).toContainText("A second car · 150 km there and back");
});

// T-179 (A-37 S6, S7): rows 6–10 show reason + See listings, count line matches budget, fits 360 px + wider letters.
test("hero: rows 6-10 show reason + See listings, count explains budget, fits 360 px + 0.06em (T-179, G-44)", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (Decisions 064/065)");
  // Runabout at €25k has 10 picks (shortlist 1–5 + "Also worth a look" 6–10).
  await page.goto("/nl/en?role=second&charge=home&area=city&budget=25000");
  const moreCards = page.getByTestId("hero-more").getByTestId("hero-card");
  const moreN = await moreCards.count();
  expect(moreN, "Also worth a look has rows 6–10").toBeGreaterThan(0);
  // Every card in the results (shortlist + Also worth a look + no-price) has a reason and See listings link.
  const allCards = page.getByTestId("hero-card");
  const totalCards = await allCards.count();
  await expect(page.getByTestId("hero-more").getByTestId("hero-why")).toHaveCount(moreN);
  await expect(page.getByTestId("hero-more").getByTestId("hero-listings")).toHaveCount(moreN);
  for (let i = 0; i < moreN; i++) {
    await expect(moreCards.nth(i).getByTestId("hero-why")).not.toBeEmpty();
    await expect(moreCards.nth(i).getByTestId("hero-listings")).toHaveAttribute("href", /^https:\/\//);
  }
  await expect(page.getByTestId("hero-why")).toHaveCount(totalCards);
  await expect(page.getByTestId("hero-listings")).toHaveCount(totalCards);

  // Budget count line: says how many cars fit driving AND are within the budget (A-37 S7).
  const count = page.getByTestId("hero-count");
  await expect(count).toHaveText(/\d+ of \d+ cars that fit your driving are within €25,000\./);
  const [, pricedStr, totalStr] = /(\d+) of (\d+) cars/.exec(await count.innerText())!;
  expect(Number(pricedStr)).toBeLessThanOrEqual(Number(totalStr));

  // FR €30k road-tripper (the A-37 S7 repro): priced count in hero-count matches the heading when < 10.
  await page.goto("/fr/en?role=only&trips=monthly&charge=home&budget=30000");
  await expect(count).toHaveText(/\d+ of \d+ cars that fit your driving are within €30,000\./);
  const [, frPriced, frTotal] = /(\d+) of (\d+) cars/.exec(await count.innerText())!;
  const frPricedNum = Number(frPriced);
  expect(frPricedNum).toBeLessThanOrEqual(Number(frTotal));
  if (frPricedNum > 0 && frPricedNum < 10) {
    await expect(page.getByTestId("hero-results").getByRole("heading", { level: 2 })).toHaveText(`Your top ${frPricedNum}`);
  }

  // 360 px + 0.06em wider letters (G-44) in both light and dark themes on rows 6–10.
  await page.setViewportSize({ width: 360, height: 800 });
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/nl/en?role=second&charge=home&area=city&budget=25000");
    await expect(page.getByTestId("hero-more").getByTestId("hero-why").first()).toBeVisible();
    await page.addStyleTag({ content: "* { letter-spacing: 0.06em !important; }" });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `no sideways scroll at 360px + 0.06em (${theme})`).toBeLessThanOrEqual(0);
    for (const card of await page.getByTestId("hero-more").getByTestId("hero-card").all()) {
      const box = (await card.boundingBox())!;
      expect(box.x + box.width, `more row fits 360px (${theme})`).toBeLessThanOrEqual(360);
    }
  }
});

