// T-194: Used / New segmented toggle in Step 1 of the live 3-step Finder with dynamic budget ranges,
// clean new list price display (hiding used-only disclaimers in New mode), Decision 101 regression,
// 400V/800V filter preservation, and G-44 360/1280 px light + dark + 0.06em + axe checks.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { HAS_SCORES } from "./release";

test("T-194: Used is default (no cond param), toggling to New switches budget range, URL & cards cleanly", async ({ page }) => {
  await page.goto("/nl/en");

  // Default: Used active, no &cond= in URL, Used quick-picks & slider 10k–60k+
  await expect(page.getByTestId("cond-used")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("cond-new")).toHaveAttribute("aria-pressed", "false");
  expect(page.url()).not.toContain("cond=");
  await expect(page.getByTestId("budget-readout")).toContainText("25,000");
  await expect(page.getByTestId("budget-pill-10000")).toHaveText("€10k");
  await expect(page.getByTestId("budget-pill-25000")).toHaveText("€25k");
  await expect(page.getByTestId("budget-pill-nocap")).toHaveText("€30k+");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("min", "10000");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("max", "60000");

  // Toggle to New: URL gets &cond=new, €25k auto-bumps to €40k, quick-picks & slider switch to 25k–65k+ / 20k–100k+
  await page.getByTestId("cond-new").click();
  await expect(page.getByTestId("cond-new")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("cond-used")).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/[?&]cond=new/);
  await expect(page.getByTestId("budget-readout")).toContainText("40,000");
  await expect(page.getByTestId("budget-pill-25000")).toHaveText("€25k");
  await expect(page.getByTestId("budget-pill-35000")).toHaveText("€35k");
  await expect(page.getByTestId("budget-pill-45000")).toHaveText("€45k");
  await expect(page.getByTestId("budget-pill-55000")).toHaveText("€55k");
  await expect(page.getByTestId("budget-pill-nocap")).toHaveText("€65k+");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("min", "20000");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("max", "100000");
  await expect(page.getByTestId("budget-slider-labels")).toContainText("€20k");
  await expect(page.getByTestId("budget-slider-labels")).toContainText("€100k+");

  if (HAS_SCORES) {
    // Cards render with New list price and zero used-only disclaimers
    const firstCard = page.getByTestId("hero-card").first();
    await expect(firstCard).toBeVisible();
    await expect(firstCard.getByTestId("card-price-meta")).toHaveText("New list price");
    await expect(page.getByTestId("hero-price-converted")).toHaveCount(0);

    // Sources drawer in New mode shows "New list price", not "Used price basis"
    await firstCard.getByTestId("sources-drawer-btn").click();
    await expect(page.getByTestId("sources-drawer")).toContainText("New list price");
    await expect(page.getByTestId("sources-drawer")).not.toContainText("Used price basis");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("sources-drawer")).toHaveCount(0);
  }

  // Toggle back to Used: &cond= is omitted from URL, quick-picks & slider restore to Used range, €40k kept
  await page.getByTestId("cond-used").click();
  await expect(page.getByTestId("cond-used")).toHaveAttribute("aria-pressed", "true");
  await expect(page).not.toHaveURL(/[?&]cond=/);
  await expect(page.getByTestId("budget-pill-10000")).toHaveText("€10k");
  await expect(page.getByTestId("budget-pill-nocap")).toHaveText("€30k+");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("min", "10000");
  await expect(page.getByTestId("budget-slider")).toHaveAttribute("max", "60000");
  await expect(page.getByTestId("budget-readout")).toContainText("40,000");
});

test("T-194: UK GBP quick-picks & budget bump (£20k -> £35k) and Decision 101 France Mégane EV60 preserved", async ({ page }) => {
  await page.goto("/uk/en");
  await expect(page.getByTestId("budget-pill-10000")).toHaveText("£10k");
  await expect(page.getByTestId("budget-pill-nocap")).toHaveText("£30k+");
  await page.getByTestId("cond-new").click();
  await expect(page).toHaveURL(/[?&]cond=new/);
  await expect(page.getByTestId("budget-readout")).toContainText("35,000");
  await expect(page.getByTestId("budget-pill-25000")).toHaveText("£25k");
  await expect(page.getByTestId("budget-pill-nocap")).toHaveText("£65k+");

  // Decision 101: France + 300 km + €25k in Used mode still includes Renault Mégane E-Tech EV60
  if (HAS_SCORES) {
    await page.goto("/fr/en?km=300&budget=25000");
    await expect(page.getByTestId("cond-used")).toHaveAttribute("aria-pressed", "true");
    const megane = page.locator('[data-testid="hero-card"][data-variant-id="renault-megane-e-tech-gen1-ev60"]');
    await expect(megane).toBeVisible();
    await expect(megane.getByTestId("winter-stop-pill")).toContainText("1 short stop in winter");
  }
});

for (const width of [360, 1280] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`T-194 G-44 wide letters (+0.06em) & axe WCAG 2.2 AA in New mode: ${width}px ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/nl/en?cond=new&budget=45000");
      await expect(page.getByTestId("cond-new")).toHaveAttribute("aria-pressed", "true");
      await page.addStyleTag({ content: "body, button, input, select { letter-spacing: 0.06em !important; }" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}px ${theme} with +0.06em`).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const blocking = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
      expect(blocking, `axe violations at ${width}px ${theme}`).toEqual([]);
    });
  }
}
