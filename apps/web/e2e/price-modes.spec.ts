import { expect, test } from "@playwright/test";
import { HAS_SCORES, NO_SCORES_REASON } from "./release";

// T-043 / Decision 017 / T-177: price modes, the loan calculator and the lease placeholder.

test("Explore (NL): loan mode is in the URL and remembered; uses sourced DNB rate and allows overrides", async ({ page }) => {
  await page.goto("/nl/en/cars?view=table&level=nerd");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  const mode = page.getByTestId("pay-mode");
  await mode.getByRole("button", { name: "Loan per month" }).click();
  await expect(page).toHaveURL(/[?&]pay=loan/);
  const box = page.getByTestId("loan-box");
  await expect(box).toBeVisible();
  // CCD2 warning, and "estimate, not an offer".
  await expect(page.getByTestId("loan-warning")).toContainText("Borrowing money costs money.");
  await expect(page.getByTestId("loan-warning")).toContainText("not an offer");
  // Sourced NL rate from DNB Table 5.2.7.1: prefilled, monthly figures shown immediately.
  await expect(page.getByTestId("loan-apr")).toHaveValue("5.44");
  await expect(box).toContainText("typical national rate");
  await expect(page.getByTestId("explore-table")).toContainText("/month");
  await expect(box).toContainText("assumption, change it");
  await expect(page.getByTestId("loan-assumptions")).toContainText("48 months");
  await expect(page.getByTestId("loan-nerd")).toContainText("5_2_7_1_BVR");

  // Override the rate: user rate persists in localStorage and survives reload.
  await page.getByTestId("loan-apr").fill("7");
  await page.getByTestId("loan-apr").press("Enter");
  await expect(page.getByTestId("explore-table")).toContainText("/month");

  // Reload: mode (URL) and rate (localStorage) come back; without ?pay the remembered mode wins.
  await page.reload();
  await expect(page.getByTestId("loan-apr")).toHaveValue("7");
  await page.goto("/nl/en/cars?view=table");
  await expect(page.getByTestId("pay-mode").getByRole("button", { pressed: true })).toHaveText("Loan per month");
  await expect(page).toHaveURL(/[?&]pay=loan/);
});

test("Hero (NL): budget step and ranked cards show ≈ €X a month with CCD2 warning (T-177)", async ({ page }) => {
  test.skip(!HAS_SCORES, NO_SCORES_REASON);
  await page.goto("/nl/en?q=budget&role=main&trips=monthly&charge=home&area=town&budget=30000");
  const monthly = page.getByTestId("hero-monthly");
  await expect(monthly).toContainText(/≈ €[\d,]+ a month/);
  await expect(monthly).toContainText("5.44 %");
  await expect(monthly).toContainText("Borrowing money costs money.");
  await expect(monthly).not.toContainText("official typical loan rate");

  await page.goto("/nl/en?role=main&trips=monthly&charge=home&area=town&budget=30000");
  const shortlistCards = page.getByTestId("hero-shortlist").getByTestId("hero-card");
  const count = await shortlistCards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(shortlistCards.nth(i)).toContainText(/≈ €[\d,]+ a month/);
  }
});

test("Variant page (DE): sourced APR, monthly amount, total over the term; Nerd shows formula + source", async ({ page }) => {
  await page.goto("/de/en/cars?view=table");
  await expect(page.getByTestId("result-count")).not.toContainText("…");
  const href = await page.getByTestId("explore-row").first().getByRole("rowheader").getByRole("link").getAttribute("href");
  await page.goto(`${href}?pay=loan&level=nerd`);
  const panel = page.getByTestId("price-panel");
  await expect(panel.getByTestId("loan-box")).toBeVisible();
  await expect(page.getByTestId("loan-apr")).toHaveValue("8.91");
  await expect(panel).toContainText("typical national rate");
  const monthly = panel.getByTestId("loan-monthly");
  if (await monthly.count()) {
    await expect(monthly).toContainText("€");
    await expect(panel.getByTestId("loan-total")).toContainText("€");
  } else {
    await expect(panel).toContainText("No price for this car");
  }
  await expect(page.getByTestId("loan-nerd")).toContainText("(1 + APR)^(1/12)");
  await expect(page.getByTestId("loan-nerd")).toContainText("MIR.M.DE");
  await expect(page.getByTestId("loan-warning")).toContainText("Borrowing money costs money.");
});

test("Lease mode: a labelled placeholder, no figures; none at all in the UK", async ({ page }) => {
  test.skip(process.env.E2E_PARKED !== "1", "lease mode is parked (Decision 051, T-174); off-state covered in parked.spec.ts");
  await page.goto("/nl/en/cars?view=table&pay=lease");
  await expect(page.getByTestId("lease-notice")).toBeVisible();
  await expect(page.getByTestId("lease-link-placeholder")).toHaveText("Lease offers for this car");
  await expect(page.getByTestId("explore-table")).not.toContainText("€");
  await page.goto("/uk/en/cars?view=table&pay=lease");
  await expect(page.getByTestId("lease-notice")).toHaveText(/not available in the UK/);
  await expect(page.getByTestId("lease-link-placeholder")).toHaveCount(0);
});

test("Compare: one loan box, a monthly estimate per car", async ({ page }) => {
  await page.goto("/fr/en/compare?ids=nissan-leaf-ze1-40kwh,renault-zoe-ph2-r135&pay=loan");
  await expect(page.getByTestId("loan-box")).toHaveCount(1);
  await expect(page.getByTestId("loan-per-car").getByRole("listitem")).toHaveCount(2);
});
