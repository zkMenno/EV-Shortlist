import { expect, test } from "@playwright/test";

test("T-175: variant page honours ?level= switch, used-price basis source/date, and popover licence + clickable URL", async ({ page }) => {
  await page.goto("/de/en/ev/skoda/enyaq/gen1/85?level=nerd");
  await expect(page.getByTestId("level-switch").getByRole("button", { pressed: true })).toHaveText("Nerd");
  await expect(page.getByTestId("num-nerd").first()).toBeVisible();
  await expect(page.getByTestId("used-by-year-source").first()).toBeVisible();
  await expect(page.getByTestId("used-by-year-nerd").first()).toBeVisible();

  // Open the first spec number popover: shows licence and clickable source link (A-38 N7).
  const firstNumBtn = page.locator("table td button[aria-describedby]").first();
  await firstNumBtn.click();
  await expect(page.getByTestId("num-licence").first()).toBeVisible();
  const srcLink = page.getByTestId("num-source-link").first();
  await expect(srcLink).toBeVisible();
  await expect(srcLink).toHaveAttribute("href", /^https?:\/\//);
  await page.keyboard.press("Escape");

  // Switch to Simple: hides Nerd inline and badges, updates ?level=simple.
  await page.getByTestId("level-switch").getByRole("button", { name: "Simple" }).click();
  await expect(page).toHaveURL(/level=simple/);
  await expect(page.getByTestId("num-nerd")).toHaveCount(0);
  await expect(page.getByTestId("num-badges")).toHaveCount(0);

  // Switch to Detailed: omits ?level= from URL, shows badges, hides Nerd inline.
  await page.getByTestId("level-switch").getByRole("button", { name: "Detailed" }).click();
  await expect(page).not.toHaveURL(/level=/);
  await expect(page.getByTestId("num-nerd")).toHaveCount(0);
  await expect(page.getByTestId("num-badges").first()).toBeVisible();
});

test("T-175: generation page honours ?level=nerd in spec diff", async ({ page }) => {
  await page.goto("/nl/en/ev/skoda/enyaq/gen1?level=nerd");
  await expect(page.getByTestId("level-switch").getByRole("button", { pressed: true })).toHaveText("Nerd");
  await expect(page.getByTestId("num-nerd").first()).toBeVisible();
});
