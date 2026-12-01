// T-188 regressions: country AnswerTiles keyboard selection, use-popover Escape/focus-return/Tab-out,
// Hero refine "more filters" link (/cars, not #explore), Explore filter sheet Escape-with-popover +
// Shift+Tab wrap, and VariantActions aria-disabled when compare tray is full.
import { expect, test } from "@playwright/test";

test("Hero country AnswerTiles: Arrow key moves selection, Enter navigates to chosen country", async ({ page }) => {
  await page.goto("/nl/en");
  await expect(page.getByTestId("hero-q-country")).toBeVisible();
  const nl = page.getByTestId("hero-country-nl");
  await expect(nl).toBeChecked();
  await nl.focus();
  await page.keyboard.press("ArrowRight");
  // Selection moves without navigating yet.
  await expect(page).toHaveURL(/\/nl\/en(\?|$)/);
  const checkedVal = await page.locator('input[name="hero-country"]:checked').getAttribute("value");
  expect(checkedVal).not.toBe("nl");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/${checkedVal}/en\\?`));
});

test("Hero refine 'more filters' link points to /{country}/{lang}/cars, not dead #explore", async ({ page }) => {
  await page.goto("/nl/en?role=only&trips=monthly&charge=home&area=town&budget=30000");
  const details = page.getByTestId("hero-refine").first();
  await details.locator("summary").click();
  const more = details.getByTestId("hero-refine-more");
  await expect(more).toBeVisible();
  const href = await more.getAttribute("href");
  expect(href).toMatch(/^\/nl\/en\/cars(\?|$)/);
  await more.click();
  await expect(page).toHaveURL(/\/nl\/en\/cars/);
});

test("use-popover: Escape from inside popover returns focus without reopening; Tab out closes it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/nl/en/cars?level=detailed");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  // Pick a Term ⓘ button whose popover contains a "Learn more" link.
  const trigger = page.locator("button[aria-describedby][aria-expanded]").first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const popId = await trigger.getAttribute("aria-describedby");
  const pop = page.locator(`[id="${popId}"]`);
  await expect(pop).toBeVisible();
  const link = pop.locator("a[href]").first();
  await expect(link).toBeVisible();

  // Tab into the popover link, then press Escape: popover closes and focus returns to trigger (staying closed).
  await link.focus();
  await expect(pop).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(pop).toBeHidden();
  await expect(trigger).toBeFocused();

  // Re-open with click, focus the link, then Tab out of the popover: popover closes.
  await trigger.click();
  await expect(pop).toBeVisible();
  await link.focus();
  await page.keyboard.press("Tab");
  await expect(pop).toBeHidden();
});

test("Explore phone filter sheet: Escape closes open tip first, second Escape closes sheet; Shift+Tab wraps", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/nl/en/cars");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  await page.getByTestId("filters-open").click();
  const sheet = page.locator('[role="dialog"]');
  await expect(sheet).toBeVisible();

  // Shift+Tab from the initially focused close button wraps to the last visible control inside the sheet.
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByTestId("filters-show")).toBeFocused();

  // Open a ⓘ tip inside the filter sheet; first Escape closes only the tip, second Escape closes the sheet.
  const tipBtn = sheet.locator("button[aria-describedby][aria-expanded]").first();
  await tipBtn.focus();
  const pop = page.locator(`[id="${await tipBtn.getAttribute("aria-describedby")}"]`);
  await expect(pop).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(pop).toBeHidden();
  await expect(sheet).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
});

test("VariantActions compare toggle: full tray uses aria-disabled + aria-describedby and stays keyboard-focusable", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "ev-finder:compare:v1",
      JSON.stringify([
        { id: "car-1", label: "Car 1" },
        { id: "car-2", label: "Car 2" },
        { id: "car-3", label: "Car 3" },
        { id: "car-4", label: "Car 4" },
      ]),
    );
  });
  await page.goto("/nl/en/ev/renault/zoe/ph1/r240");
  const btn = page.getByTestId("compare-toggle");
  await expect(btn).toBeVisible();
  await expect(btn).toHaveAttribute("aria-disabled", "true");
  expect(await btn.evaluate((el) => el.hasAttribute("disabled"))).toBe(false);
  const descId = await btn.getAttribute("aria-describedby");
  expect(descId).toBeTruthy();
  await expect(page.locator(`[id="${descId}"]`)).toContainText(/4/);
  await btn.focus();
  await expect(btn).toBeFocused();
  // Activating a full aria-disabled button via keyboard or click does not add a 5th car.
  await page.keyboard.press("Enter");
  await btn.click({ force: true });
  const count = await page.evaluate(() => JSON.parse(localStorage.getItem("ev-finder:compare:v1") || "[]").length);
  expect(count).toBe(4);

  // G-44: 360 px + wider text fits in light & dark with no horizontal overflow.
  await page.setViewportSize({ width: 360, height: 800 });
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.addStyleTag({ content: "*{letter-spacing:0.06em !important}" });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, `variant page (${theme}) overflow at 360px +0.06em`).toBeLessThanOrEqual(0);
  }
});
