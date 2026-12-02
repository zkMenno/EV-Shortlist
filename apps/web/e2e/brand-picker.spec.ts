import { expect, test } from "@playwright/test";

// T-141 / T-191: Brand filtering on /cars Explore persists in the URL (&make=tesla) and
// removable filter pills keep keyboard focus clean.

test("Explore (/cars) brand filter updates URL and removable pill clears it cleanly", async ({ page }) => {
  await page.goto("/nl/en/cars?make=tesla");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  await expect(page).toHaveURL(/make=tesla/);
  const pill = page.getByTestId("filter-pill").filter({ hasText: "Tesla" });
  await expect(pill).toBeVisible();
  await pill.click();
  await expect(page).not.toHaveURL(/make=/);
});
