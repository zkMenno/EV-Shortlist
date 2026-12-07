// T-191 (Decisions 099 & 101): Nordic Automotive Editorial redesign, live 3-step Finder,
// 400V/800V filter in horizontal filter bar + /cars Explore, France + 300 km + €25k Mégane EV60
// regression, studio cards + Sources drawer, Missing-a-car lookup, decision-first car detail pages,
// and G-44 360/1280 px light + dark + 0.06em wide-letter overflow + axe WCAG 2.2 AA checks.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { HAS_SCORES, NO_SCORES_REASON } from "./release";

test("Visual system & 3-destination nav: zero cartoons, alabaster light / obsidian dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/nl/en");
  // Zero cartoon illustrations
  await expect(page.getByTestId("hero-scene")).toHaveCount(0);
  await expect(page.getByTestId("band-highway")).toHaveCount(0);
  await expect(page.getByTestId("band-canal")).toHaveCount(0);
  // Warm alabaster light ground (#f5f4f0)
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).toBe("rgb(245, 244, 240)");
  // Clean 3-destination nav (+ Learn)
  const nav = page.getByRole("navigation", { name: /Main|Hoofdmenu/ });
  await expect(nav.getByRole("link", { name: "Find my EV" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "All EVs" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Compare", exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Learn" })).toBeVisible();
});

test("Live-first 3-step Finder: real cars on load, 400V/800V ONLY in horizontal Filter bar (not in 3-step hero)", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en");
  // Real cars render immediately on load — zero blind wizard
  await expect(page.getByTestId("hero-card").first()).toBeVisible();
  // 400V/800V is NOT inside the 3-step hero panel
  await expect(page.getByTestId("finder-steps").getByTestId("filter-voltage-800v")).toHaveCount(0);
  // 400V/800V IS in the horizontal Filter bar and persists as &voltage=800v
  const bar = page.getByTestId("finder-filter-bar");
  await expect(bar.getByTestId("filter-voltage-800v")).toBeVisible();
  // Raise budget to no cap so 800V cars appear, then filter 800V
  await page.getByTestId("budget-pill-nocap").click();
  await bar.getByTestId("filter-voltage-800v").click();
  await expect(page).toHaveURL(/[?&]voltage=800v/);
  await expect(page.getByTestId("hero-card").first()).toBeVisible();
  // Every displayed card with a voltage badge shows 800V
  const badges = await page.getByTestId("card-voltage-badge").allTextContents();
  expect(badges.length).toBeGreaterThan(0);
  for (const b of badges) expect(b.trim()).toBe("800V");
});

test("Decision 101 regression: France + 300 km + €25k includes Renault Mégane E-Tech EV60 with winter-stop pill", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/fr/en?km=300&budget=25000");
  await expect(page.getByTestId("trip-floor-readout")).toContainText("340 km");
  const megane = page.locator('[data-testid="hero-card"][data-variant-id="renault-megane-e-tech-gen1-ev60"]');
  await expect(megane).toBeVisible();
  await expect(megane.getByTestId("winter-stop-pill")).toContainText("1 short stop in winter");

  // Open slide-over Sources & licences drawer; Escape on an inner <Num> popover closes only the popover, then Escape closes drawer
  await megane.getByTestId("sources-drawer-btn").click();
  const drawer = page.getByTestId("sources-drawer");
  await expect(drawer).toBeVisible();
  const numBtn = drawer.locator('button[aria-expanded]').first();
  if ((await numBtn.count()) > 0) {
    await numBtn.click();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);

  // Toggle "Even in freezing winter" (&winter=1): checks actual winter range >= 340 km, excludes Mégane EV60, and "Missing a car?" explains why + restores it
  await page.getByTestId("strict-winter-toggle").check();
  await expect(page).toHaveURL(/[?&]winter=1/);
  await expect(page.getByTestId("trip-floor-readout")).toContainText("340 km winter");
  await expect(megane).toHaveCount(0);

  await page.getByTestId("missing-car-input").fill("Megane EV60");
  await expect(page.getByTestId("missing-car-results")).toContainText("340 km winter");
  await page.getByTestId("missing-car-adjust").first().click();
  await expect(megane).toBeVisible();
});

test("/cars Explore exposes 400V/800V directly in primary sidebar and persists &voltage=800v", async ({ page }) => {
  await page.goto("/nl/en/cars");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  const vGroup = page.getByTestId("fg-voltage");
  await expect(vGroup).toBeVisible();
  await vGroup.getByText("800 V system").click();
  await expect(page).toHaveURL(/[?&]voltage=800v/);
});

test("Decision-first Car Detail page: studio hero banner, 4 KPI tiles, range bar, Good for / Watch out for, Nerd switch", async ({ page }) => {
  await page.goto("/nl/en/ev/renault/megane-e-tech/gen1/ev60");
  await expect(page.getByTestId("car-decision-hero")).toBeVisible();
  await expect(page.getByTestId("car-kpi-tiles")).toBeVisible();
  await expect(page.getByTestId("car-range-bar")).toBeVisible();
  await expect(page.getByTestId("car-good-watch")).toBeVisible();
  // T-175 Nerd switch remains intact
  await page.getByTestId("level-switch").getByRole("button", { name: "Nerd" }).click();
  await expect(page).toHaveURL(/[?&]level=nerd/);
});

for (const width of [360, 1280] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`G-44 wide letters (+0.06em) & axe WCAG 2.2 AA: ${width}px ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/fr/en?km=300&budget=25000");
      await expect(page.getByTestId(HAS_SCORES ? "hero-card" : "hero-no-scores").first()).toBeVisible();
      // Apply G-44 +0.06em wide-letter stress test
      await page.addStyleTag({ content: "body, button, input, select { letter-spacing: 0.06em !important; }" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}px ${theme} with +0.06em`).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const blocking = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
      expect(blocking, `axe violations at ${width}px ${theme}`).toEqual([]);
    });
  }
}
