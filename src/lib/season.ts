/**
 * The four colour seasons, each defined by where it sits on the three axes.
 *
 * Four rather than twelve for now (D-02). The twelve-tone seasons are
 * subdivisions of these four, so this shape is the parent level of a hierarchy
 * rather than a flat list that would need replacing.
 *
 * Deliberately no palette colours here. Those need a single cited authority
 * (D-16) and land in Phase 4. Describing a season by its axes is general to
 * every system and commits us to nothing.
 */

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

/** Warm to cool. */
export type Hue = "warm" | "cool";
/** Light to deep. */
export type Value = "light" | "deep";
/** Bright to muted. Not the same as saturation; we work in a perceptual space. */
export type Chroma = "bright" | "muted";

export interface SeasonAxes {
  hue: Hue;
  value: Value;
  chroma: Chroma;
}

export interface SeasonDefinition {
  id: Season;
  /** Title case, for display. */
  label: string;
  axes: SeasonAxes;
  /** One line describing the season's colours, never the person wearing them (D-06). */
  description: string;
}

export const SEASON_DEFINITIONS: Record<Season, SeasonDefinition> = {
  spring: {
    id: "spring",
    label: "Spring",
    axes: { hue: "warm", value: "light", chroma: "bright" },
    description: "Warm and clear, on the lighter side. Coral, apricot, grass green.",
  },
  summer: {
    id: "summer",
    label: "Summer",
    axes: { hue: "cool", value: "light", chroma: "muted" },
    description: "Cool and softened, on the lighter side. Dove grey, rose, powder blue.",
  },
  autumn: {
    id: "autumn",
    label: "Autumn",
    axes: { hue: "warm", value: "deep", chroma: "muted" },
    description: "Warm and muted, on the deeper side. Rust, olive, mustard, teal.",
  },
  winter: {
    id: "winter",
    label: "Winter",
    axes: { hue: "cool", value: "deep", chroma: "bright" },
    description: "Cool and clear, on the deeper side. True red, ink, icy blue.",
  },
};

export function isSeason(value: unknown): value is Season {
  return (
    typeof value === "string" && (SEASONS as readonly string[]).includes(value)
  );
}

export function seasonLabel(season: Season): string {
  return SEASON_DEFINITIONS[season].label;
}
