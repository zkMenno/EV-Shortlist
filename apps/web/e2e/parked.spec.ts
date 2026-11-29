import { expect, test } from "@playwright/test";

// Decision 051: parked features stay in the code but are off unless built with PARKED=1.
test.skip(process.env.E2E_PARKED === "1", "this build has parked features on");

test("parked features are hidden: rankings, charging page and links, known issues, registrations", async ({ page, request }) => {
  expect((await request.get("/nl/en/top")).status()).toBe(404);
  expect((await request.get("/nl/en/top/fastest-dc")).status()).toBe(404);
  expect((await request.get("/de/en/charging")).status()).toBe(404);
  await page.goto("/nl/en");
  await expect(page.getByTestId("charging-links")).toHaveCount(0);
  await page.goto("/nl/en/ev/renault/zoe/ph1");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByTestId("known-issues")).toHaveCount(0);
  await expect(page.getByTestId("charging-links")).toHaveCount(0);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/\/[a-z]{2}\/[a-z]{2}\/(top|charging)(<|\/)/);
});

// A-36: bidirectional charging is parked; hero cards never name V2L / V2H / V2G (the "not known yet"
// line listed "power out (V2L), powering a home (V2H/V2G)" on release 2).
test("hero cards never name parked bidirectional features", async ({ page }) => {
  for (const qs of ["role=only&trips=monthly&charge=home&budget=35000", "role=second&charge=home&budget=15000"]) {
    await page.goto(`/nl/en?${qs}&level=detailed`);
    await expect(page.getByTestId("hero-card").first()).toBeVisible();
    for (const text of await page.getByTestId("hero-card").allInnerTexts()) expect(text).not.toMatch(/V2[LHG]/);
  }
});

// A-37 S1 / T-174 (Decision 051): lease toggle and favourites hearts are parked and off at launch.
test("lease mode is hidden and ?pay=lease falls back to buy on /cars, car pages and Compare", async ({ page }) => {
  const routes = [
    "/nl/en/cars?pay=lease",
    "/nl/en/cars?view=table&pay=lease",
    "/nl/en/ev/renault/zoe/ph1?pay=lease",
    "/nl/en/ev/renault/zoe/ph1/r240?pay=lease",
    "/nl/en/compare?ids=renault-zoe-ph1-r240,renault-zoe-ph2-r135&pay=lease",
  ];
  for (const url of routes) {
    await page.goto(url);
    const mode = page.getByTestId("pay-mode");
    await expect(mode, url).toBeVisible();
    await expect(mode.getByRole("group").getByRole("button"), url).toHaveText(["Buy outright", "Loan per month"]);
    await expect(mode.getByRole("button", { name: "Buy outright" }), url).toHaveAttribute("aria-pressed", "true");
    await expect(mode.getByRole("button", { name: /Lease/i }), url).toHaveCount(0);
    await expect(page.getByTestId("lease-notice"), url).toHaveCount(0);
  }
});

test("favourites hearts are hidden on catalogue cards, table rows and variant pages", async ({ page }) => {
  for (const url of ["/nl/en/cars", "/nl/en/cars?view=table", "/nl/en/ev/renault/zoe/ph1/r240"]) {
    await page.goto(url);
    await expect(page.getByTestId("compare-toggle").first(), url).toBeVisible();
    await expect(page.getByRole("button", { name: /favourites/i }), url).toHaveCount(0);
  }
});

// A-37 S3 / T-176 (Decision 051): /learn lists only the 3 launch guides and hides parked glossary entries.
test("/learn hides non-launch guides and parked glossary entries from index, related links and sitemap", async ({ page, request }) => {
  const hiddenGuides = ["plugs-and-bidirectional", "chemistries", "voltage-classes"];
  const hiddenTerms = ["v2g", "v2h", "v2b", "v2l", "lease", "private-lease", "trip-fit", "known-issues", "registrations-nl"];

  await page.goto("/nl/en/learn");
  const articleLinks = page.getByTestId("learn-articles").getByRole("link");
  await expect(articleLinks).toHaveCount(3);
  await expect(articleLinks).toHaveText([
    "Charging in 2026: what's changed",
    "Winter range explained",
    "Batteries and used battery health",
  ]);

  const termHrefs = await page
    .getByTestId("learn-terms")
    .getByRole("link")
    .evaluateAll((els) => els.map((a) => a.getAttribute("href") ?? ""));
  for (const id of [...hiddenGuides, ...hiddenTerms]) {
    expect(termHrefs, `/learn index links to ${id}`).not.toContain(`/nl/en/learn/${id}`);
    expect((await request.get(`/nl/en/learn/${id}`)).status(), `/learn/${id} status`).toBe(404);
  }

  // Related links on launch glossary pages must not link to parked entries (e.g. loan -> lease, new-price -> registrations-nl).
  for (const [pageTerm, forbidden] of [
    ["loan", "/nl/en/learn/lease"],
    ["new-price", "/nl/en/learn/registrations-nl"],
  ] as const) {
    await page.goto(`/nl/en/learn/${pageTerm}`);
    await expect(page.locator(`a[href="${forbidden}"]`), `${pageTerm} -> ${forbidden}`).toHaveCount(0);
  }

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const id of [...hiddenGuides, ...hiddenTerms]) {
    expect(sitemap, `sitemap contains /learn/${id}`).not.toContain(`/learn/${id}</loc>`);
  }
});
