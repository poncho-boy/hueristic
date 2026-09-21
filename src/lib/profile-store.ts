"use client";

import { useCallback, useSyncExternalStore } from "react";

import { createProfile, EMPTY_PROFILE, parseProfile, type Profile } from "./profile";
import type { Season } from "./season";

/**
 * Profile persistence. No accounts, ever (D-12) — the season lives in this
 * browser and nowhere else, which is also why there is nothing to sync.
 *
 * The version suffix is in the key as well as in the payload so that a future
 * incompatible shape can be stored alongside this one rather than having to
 * migrate or destroy it.
 */
export const STORAGE_KEY = "hueristic.profile.v1";

export interface ProfileState {
  profile: Profile;
  /**
   * False during server rendering and the first client paint, before storage
   * has been read. Distinguishing "not loaded yet" from "no season chosen"
   * stops the chip flashing the wrong label on every visit.
   */
  hydrated: boolean;
}

const SERVER_STATE: ProfileState = Object.freeze({
  profile: EMPTY_PROFILE,
  hydrated: false,
});

/**
 * Storage access can throw rather than merely return null: Safari in private
 * mode and browsers with site data blocked both raise on access. Losing the
 * profile is acceptable; crashing the app over it is not.
 */
function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable or full. The in-memory snapshot below still updates,
    // so the current session works and simply will not be remembered.
  }
}

export function readStoredProfile(): Profile {
  if (typeof window === "undefined") return EMPTY_PROFILE;

  const raw = safeGetItem(STORAGE_KEY);
  if (raw === null) return EMPTY_PROFILE;

  try {
    return parseProfile(JSON.parse(raw)) ?? EMPTY_PROFILE;
  } catch {
    // Corrupt JSON is treated the same as no profile: re-asking costs one tap.
    return EMPTY_PROFILE;
  }
}

const listeners = new Set<() => void>();

/**
 * The session's source of truth, seeded from storage on first read.
 *
 * Deliberately not derived from storage on every read. When persistence fails —
 * private browsing, blocked site data, a full quota — deriving from storage
 * would mean choosing a season appeared to do nothing at all, leaving the app
 * unusable rather than merely forgetful. Holding it in memory degrades the
 * failure to "we will not remember you next visit", which is the right cost.
 */
let memoryProfile: Profile | null = null;

// useSyncExternalStore compares snapshots by reference, so this must be cached
// rather than rebuilt per call or React will re-render without end.
let cachedState: ProfileState | null = null;

function emit(): void {
  cachedState = null;
  for (const listener of listeners) listener();
}

export function getSnapshot(): ProfileState {
  memoryProfile ??= readStoredProfile();
  cachedState ??= { profile: memoryProfile, hydrated: true };
  return cachedState;
}

export function getServerSnapshot(): ProfileState {
  return SERVER_STATE;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  // Fires only for changes made by other tabs, which is exactly the case the
  // in-memory cache would otherwise miss.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    memoryProfile = readStoredProfile();
    emit();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveProfile(profile: Profile): void {
  // Memory first, so the session reflects the choice even if persisting fails.
  memoryProfile = profile;
  safeSetItem(STORAGE_KEY, JSON.stringify(profile));
  emit();
}

/** Test seam: clears the module-level caches so each test starts clean. */
export function resetProfileCacheForTests(): void {
  memoryProfile = null;
  cachedState = null;
}

export interface UseProfileResult extends ProfileState {
  setSeason: (season: Season) => void;
  clearSeason: () => void;
}

export function useProfile(): UseProfileResult {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setSeason = useCallback((season: Season) => {
    saveProfile(createProfile(season));
  }, []);

  const clearSeason = useCallback(() => {
    saveProfile({ ...EMPTY_PROFILE });
  }, []);

  return { ...state, setSeason, clearSeason };
}
