import { describe, expect, it } from "vitest";
import { isGlossaryTermHidden, parkedEnabled, PARKED_FLAGS, PARKED_GLOSSARY_TERM_FLAGS, tripFitEnabled } from "./features";

describe("feature flags (Decision 051)", () => {
  it("parked features are off by default", () => {
    for (const f of Object.keys(PARKED_FLAGS) as (keyof typeof PARKED_FLAGS)[]) expect(parkedEnabled(f, {})).toBe(false);
    expect(tripFitEnabled({})).toBe(false);
  });
  it("one variable turns one on; PARKED=1 turns all on", () => {
    expect(parkedEnabled("rankings", { RANKINGS: "1" })).toBe(true);
    expect(parkedEnabled("knownIssues", { RANKINGS: "1" })).toBe(false);
    expect(parkedEnabled("chargingLinks", { PARKED: "1" })).toBe(true);
    expect(parkedEnabled("chargingLinks", { CHARGING_LINKS: "true" })).toBe(false);
    expect(parkedEnabled("lease", { LEASE: "1" })).toBe(true);
    expect(parkedEnabled("lease", { FAVOURITES: "1" })).toBe(false);
    expect(parkedEnabled("favourites", { FAVOURITES: "1" })).toBe(true);
    expect(parkedEnabled("favourites", { PARKED: "1" })).toBe(true);
    expect(parkedEnabled("extraLearn", { EXTRA_LEARN: "1" })).toBe(true);
  });
  it("parked glossary terms are hidden by default and revealed by their flag or PARKED=1 (T-176)", () => {
    for (const id of Object.keys(PARKED_GLOSSARY_TERM_FLAGS)) {
      expect(isGlossaryTermHidden(id, {}), id).toBe(true);
      expect(isGlossaryTermHidden(id, { PARKED: "1" }), id).toBe(false);
      expect(isGlossaryTermHidden(id, { EXTRA_LEARN: "1" }), id).toBe(false);
    }
    expect(isGlossaryTermHidden("lease", { LEASE: "1" })).toBe(false);
    expect(isGlossaryTermHidden("known-issues", { KNOWN_ISSUES: "1" })).toBe(false);
    expect(isGlossaryTermHidden("registrations-nl", { REGISTRATIONS: "1" })).toBe(false);
    expect(isGlossaryTermHidden("heat-pump", {})).toBe(false);
    expect(isGlossaryTermHidden("real-range", {})).toBe(false);
  });
});
