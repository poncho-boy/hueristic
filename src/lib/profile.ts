import { isSeason, type Season } from "./season";

/**
 * Everything the user has told us about themselves.
 *
 * An object from the first commit rather than a bare season (D-08), because it
 * will grow: a Kibbe image ID, self-declared hair/eye/skin colouring, and the
 * per-feature consent flags that gate anything leaving the device (D-07).
 * Widening `evaluate(garment, season)` later would touch every call site.
 *
 * Everything in here is self-declared. Nothing is ever inferred from an image
 * (D-06).
 */

export const PROFILE_VERSION = 1;

export interface Profile {
  version: typeof PROFILE_VERSION;
  /** Null until the user picks one. */
  season: Season | null;
}

export const EMPTY_PROFILE: Profile = Object.freeze({
  version: PROFILE_VERSION,
  season: null,
});

export function createProfile(season: Season): Profile {
  return { version: PROFILE_VERSION, season };
}

export function hasSeason(
  profile: Profile,
): profile is Profile & { season: Season } {
  return profile.season !== null;
}

/**
 * Turns unknown persisted data into a Profile, or null if it cannot be trusted.
 *
 * Returns null rather than throwing or repairing: a profile we cannot read is
 * indistinguishable from no profile, and re-asking is one tap. Silently
 * repairing risks evaluating a garment against a season the user never chose,
 * which is worse than asking again.
 */
export function parseProfile(value: unknown): Profile | null {
  if (typeof value !== "object" || value === null) return null;

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== PROFILE_VERSION) return null;

  if (candidate.season === null) return { ...EMPTY_PROFILE };
  if (!isSeason(candidate.season)) return null;

  return { version: PROFILE_VERSION, season: candidate.season };
}
