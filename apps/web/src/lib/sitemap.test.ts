import { afterEach, describe, expect, it } from "vitest";
import { getCatalogue } from "./catalogue";
import { pagePaths } from "./sitemap";

describe("sitemap and parked features (Decision 051)", () => {
  afterEach(() => {
    delete process.env.PARKED;
  });
  it("leaves out parked pages, guides and glossary terms by default and lists the launch ones", () => {
    const paths = pagePaths(getCatalogue());
    expect(paths).not.toContain("/top");
    expect(paths).not.toContain("/charging");
    expect(paths).toEqual(
      expect.arrayContaining([
        "",
        "/about",
        "/learn",
        "/learn/charging-2026",
        "/learn/winter-range",
        "/learn/batteries-health",
      ]),
    );
    for (const hidden of [
      "/learn/plugs-and-bidirectional",
      "/learn/chemistries",
      "/learn/voltage-classes",
      "/learn/v2g",
      "/learn/v2h",
      "/learn/v2b",
      "/learn/v2l",
      "/learn/lease",
      "/learn/private-lease",
      "/learn/trip-fit",
      "/learn/known-issues",
      "/learn/registrations-nl",
    ]) {
      expect(paths).not.toContain(hidden);
    }
  });
  it("lists them when switched on", () => {
    process.env.PARKED = "1";
    const paths = pagePaths(getCatalogue());
    expect(paths).toEqual(
      expect.arrayContaining([
        "/top",
        "/charging",
        "/learn/plugs-and-bidirectional",
        "/learn/chemistries",
        "/learn/voltage-classes",
        "/learn/v2g",
        "/learn/lease",
        "/learn/trip-fit",
      ]),
    );
  });
});
