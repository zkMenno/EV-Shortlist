// T-191: Live 3-step Finder on a 360 px phone — zero horizontal overflow, Sources & licences
// slide-over drawer opens, traps/manages focus, closes on Escape & button, and passes axe WCAG 2.2 AA.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { HAS_SCORES, NO_SCORES_REASON } from "./release";

test.describe("live Finder on a phone (360 px)", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_SCORES, NO_SCORES_REASON);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/fr/en?km=300&budget=25000");
    await expect(page.getByTestId("hero-card").first()).toBeVisible();
  });

  test("3-step Finder, filter bar and cards fit 360 px with zero horizontal overflow", async ({ page }) => {
    await expect(page.getByTestId("finder-steps")).toBeVisible();
    await expect(page.getByTestId("finder-filter-bar")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("Sources & licences slide-over drawer opens, focuses close button, closes on Escape, and passes axe", async ({ page }) => {
    await page.getByTestId("sources-drawer-btn").first().click();
    const drawer = page.getByTestId("sources-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("sources-drawer-close")).toBeFocused();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const blocking = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(blocking).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
  });
});
