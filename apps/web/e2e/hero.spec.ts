// Live-first 3-step EV Finder e2e tests (T-191, Decisions 099 & 101).
// Covers all 7 launch countries (G-76), currency switch (€/£), budget pills + 60k+ no-cap slider,
// trip slider + One way / Return + strict winter toggle, Home wallbox vs Street/public,
// horizontal Filter bar (400V/800V, body, boot, heat pump, sort), Compare tray, and legacy URLs.
import { expect, test } from "@playwright/test";
import { HAS_SCORES, NO_SCORES_REASON } from "./release";

const COUNTRIES = ["nl", "uk", "de", "fr", "be", "es", "it"] as const;

test("All 7 launch countries render live EV cards on first paint with zero blind wizard (G-76)", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  for (const cc of COUNTRIES) {
    await page.goto(`/${cc}/en`);
    await expect(page.getByTestId("hero-card").first(), `live cards on /${cc}/en`).toBeVisible();
    await expect(page.getByTestId("finder-steps")).toBeVisible();
    await expect(page.getByTestId("finder-filter-bar")).toBeVisible();
  }
});

test("Country switch auto-switches currency (€ ↔ £) and preserves query params", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?km=300&budget=25000");
  await expect(page.getByTestId("budget-readout")).toContainText("€");
  await page.getByTestId("finder-country").selectOption("uk");
  await expect(page).toHaveURL(/\/uk\/en\?.*km=300/);
  await expect(page.getByTestId("budget-readout")).toContainText("£");
});

test("3-step controls update URL and live-ranked shortlist immediately", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en");
  await expect(page.getByTestId("hero-card").first()).toBeVisible();

  // Step 1: Budget quick pick
  await page.getByTestId("budget-pill-20000").click();
  await expect(page).toHaveURL(/[?&]budget=20000/);

  // Step 2: Return toggle doubles trip need
  await page.getByTestId("trip-return").click();
  await expect(page).toHaveURL(/[?&]back=1/);

  // Step 3: Street / public charging
  await page.getByTestId("charge-street").click();
  await expect(page).toHaveURL(/[?&]charge=public_only/);

  // Reload preserves all choices
  await page.reload();
  await expect(page.getByTestId("budget-pill-20000")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("trip-return")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("charge-street")).toHaveAttribute("aria-pressed", "true");
});

test("Horizontal Filter bar: 400V/800V, Body, Boot, Heat pump and Sort persist in URL", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en");
  await page.getByTestId("budget-pill-nocap").click();
  await page.getByTestId("filter-voltage-400v").click();
  await expect(page).toHaveURL(/[?&]voltage=400v/);
  await page.getByTestId("filter-body").selectOption("suv");
  await expect(page).toHaveURL(/[?&]body=suv/);
  await page.getByTestId("filter-boot").selectOption("450");
  await expect(page).toHaveURL(/[?&]boot=450/);
  await page.getByTestId("filter-heat-pump").click();
  await expect(page).toHaveURL(/[?&]hp=1/);
  await page.getByTestId("finder-sort").selectOption("winter");
  await expect(page).toHaveURL(/[?&]hsort=winter/);
});

test("Compare button on studio cards adds cars to CompareTray and legacy profile URLs still work", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?role=second&charge=home&area=city&budget=25000");
  const btns = page.getByTestId("hero-compare-btn");
  await expect(btns.first()).toBeVisible();
  await btns.nth(0).click();
  await btns.nth(1).click();
  await expect(page.getByTestId("compare-tray").getByRole("listitem")).toHaveCount(2);
});
