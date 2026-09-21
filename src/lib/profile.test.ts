import { describe, expect, it } from "vitest";

import {
  createProfile,
  EMPTY_PROFILE,
  hasSeason,
  parseProfile,
  PROFILE_VERSION,
} from "./profile";
import { SEASON_DEFINITIONS, SEASONS, isSeason, seasonLabel } from "./season";

describe("season data", () => {
  it("defines all four seasons", () => {
    expect(SEASONS).toEqual(["spring", "summer", "autumn", "winter"]);
  });

  it("has a definition for every season, keyed consistently", () => {
    for (const season of SEASONS) {
      const definition = SEASON_DEFINITIONS[season];
      expect(definition.id).toBe(season);
      expect(definition.label).not.toHaveLength(0);
      expect(definition.description).not.toHaveLength(0);
    }
  });

  it("gives each season a distinct combination of axes", () => {
    const combinations = SEASONS.map((season) => {
      const { hue, value, chroma } = SEASON_DEFINITIONS[season].axes;
      return `${hue}-${value}-${chroma}`;
    });

    expect(new Set(combinations).size).toBe(SEASONS.length);
  });

  it("recognises valid seasons and rejects anything else", () => {
    expect(isSeason("autumn")).toBe(true);
    expect(isSeason("Autumn")).toBe(false);
    expect(isSeason("soft summer")).toBe(false);
    expect(isSeason(null)).toBe(false);
    expect(isSeason(3)).toBe(false);
  });

  it("labels seasons in title case", () => {
    expect(seasonLabel("spring")).toBe("Spring");
  });
});

describe("profile", () => {
  it("starts with no season chosen", () => {
    expect(EMPTY_PROFILE.season).toBeNull();
    expect(hasSeason(EMPTY_PROFILE)).toBe(false);
  });

  it("records the season it was created with", () => {
    const profile = createProfile("winter");

    expect(profile.season).toBe("winter");
    expect(hasSeason(profile)).toBe(true);
  });

  it("is an object rather than a bare season, so it can grow (D-08)", () => {
    expect(createProfile("spring")).toHaveProperty("version", PROFILE_VERSION);
  });
});

describe("parsing persisted profiles", () => {
  it("round-trips a profile through JSON", () => {
    const profile = createProfile("summer");

    expect(parseProfile(JSON.parse(JSON.stringify(profile)))).toEqual(profile);
  });

  it("accepts a profile with no season chosen yet", () => {
    expect(parseProfile({ version: PROFILE_VERSION, season: null })).toEqual(
      EMPTY_PROFILE,
    );
  });

  it("ignores unknown extra keys rather than preserving them", () => {
    const parsed = parseProfile({
      version: PROFILE_VERSION,
      season: "autumn",
      kibbeId: "dramatic",
    });

    expect(parsed).toEqual(createProfile("autumn"));
  });

  it.each([
    ["not an object", "autumn"],
    ["null", null],
    ["a missing version", { season: "autumn" }],
    ["a future version", { version: PROFILE_VERSION + 1, season: "autumn" }],
    ["an unknown season", { version: PROFILE_VERSION, season: "mid-autumn" }],
    ["a missing season key", { version: PROFILE_VERSION }],
  ])("returns null for %s", (_label, value) => {
    expect(parseProfile(value)).toBeNull();
  });

  it("never repairs a bad season into a good one", () => {
    // Guessing here would mean scoring a garment against a season the user
    // never chose. Re-asking costs one tap; a wrong verdict costs trust.
    expect(parseProfile({ version: PROFILE_VERSION, season: "Winter" })).toBeNull();
  });
});
