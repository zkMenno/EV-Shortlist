// T-182 (Decision 093): UK used prices built from another country's € list price, converted at the
// ECB annual rate, say "Estimate from EU list price" (label + tooltip); Nerd mode names the rate, its
// year, its source and date, and the € list price's source. Bands on a cited GBP list price say nothing.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { HAS_SCORES, HAS_USED_PRICES } from "./release";

const HERO = "/uk/en?role=main&trips=never&charge=home&budget=35000";

test("UK hero: converted bands carry the estimate label with a tooltip; Nerd shows the ECB rate and sources", async ({ page }) => {
  test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs a release with shortlist_scores.json and used_prices.json (release 5+)");
  await page.goto(HERO);
  const label = page.getByTestId("hero-price-converted").first();
  await expect(label).toContainText("Estimate from EU list price");
  await label.getByRole("button").click();
  await expect(page.getByText("We have no cited UK list price for this car yet").locator("visible=true")).toHaveCount(1);
  await page.goto(`${HERO}&level=nerd`);
  const how = page.locator('[data-testid="hero-card"]').filter({ has: page.getByTestId("hero-price-converted") }).first().getByTestId("hero-price-how");
  await expect(how).toContainText(/List price source: .+\. List price country: .+ \(in euros, its VAT swapped for UK VAT\), converted at the ECB \d{4} annual average rate of £0\.\d{4} per € \(source: ECB .+, retrieved \d{4}-\d{2}-\d{2}\)/);
  // € pages never show it.
  await page.goto("/nl/en?role=main&trips=never&charge=home&budget=35000");
  await expect(page.getByTestId("hero-card").first()).toBeVisible();
  await expect(page.getByTestId("hero-price-converted")).toHaveCount(0);
});

test("UK variant pages: converted build years say so with the rate; a cited GBP list price shows no label", async ({ page }) => {
  test.skip(!HAS_USED_PRICES, "needs used_prices.json");
  await page.goto("/uk/en/ev/skoda/elroq/gen1/85");
  await expect(page.getByTestId("used-by-year-converted").first()).toContainText(/estimate from a € list price \(.+\) at £0\.\d{4} per € \(\d{4}\)/);
  await expect(page.getByTestId("used-by-year-fx-source")).toContainText("European Central Bank");
  // Release 5: the Enyaq 85's UK bands rest on cited GBP list prices (list_basis year / nearest_year).
  await page.goto("/uk/en/ev/skoda/enyaq/gen1/85");
  await expect(page.getByTestId("used-by-year")).toBeVisible();
  await expect(page.getByTestId("used-by-year-converted")).toHaveCount(0);
  await expect(page.getByTestId("used-by-year-fx-source")).toHaveCount(0);
});

test("UK Explore cards: converted bands say 'Estimate from EU list price'", async ({ page }) => {
  test.skip(!HAS_USED_PRICES, "needs used_prices.json");
  await page.goto("/uk/en/cars");
  await expect(page.locator('[data-testid="explore-card"]', { hasText: "Estimate from EU list price" }).first()).toBeVisible();
});

for (const width of [360, 1280]) {
  for (const theme of ["light", "dark"] as const) {
    test(`UK estimate label: axe clean, no sideways scroll at ${width} px (${theme}, wider letters at 360)`, async ({ page }) => {
      test.skip(!HAS_SCORES || !HAS_USED_PRICES, "needs release scores and used prices");
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      for (const path of [`${HERO}&level=nerd`, "/uk/en/ev/skoda/elroq/gen1/85"]) {
        await page.goto(path);
        if (width === 360) await page.addStyleTag({ content: "* { letter-spacing: 0.06em !important; }" });
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, `${path}: no sideways scroll`).toBeLessThanOrEqual(0);
        const res = await new AxeBuilder({ page }).analyze();
        const blocking = res.violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => `${v.id}: ${v.nodes.length}`);
        expect(blocking, `${path} (${theme})`).toEqual([]);
      }
    });
  }
}
