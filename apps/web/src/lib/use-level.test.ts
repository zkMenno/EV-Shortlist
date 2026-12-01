import { describe, expect, it } from "vitest";
import { levelSearch, resolveLevel } from "./use-level";

describe("resolveLevel", () => {
  it("URL wins, then the stored level, else detailed", () => {
    expect(resolveLevel("?level=nerd", "simple")).toBe("nerd");
    expect(resolveLevel("", "simple")).toBe("simple");
    expect(resolveLevel("?level=bogus", "junk")).toBe("detailed");
    expect(resolveLevel("", null)).toBe("detailed");
  });
});

describe("levelSearch", () => {
  it("sets ?level= for simple/nerd, omits it for default detailed, and keeps other params", () => {
    expect(levelSearch("", "nerd")).toBe("?level=nerd");
    expect(levelSearch("?diff=1", "simple")).toBe("?diff=1&level=simple");
    expect(levelSearch("?diff=1&level=nerd", "detailed")).toBe("?diff=1");
    expect(levelSearch("?level=nerd", "detailed")).toBe("");
  });
});
