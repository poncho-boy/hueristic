import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createProfile, EMPTY_PROFILE, PROFILE_VERSION } from "./profile";
import {
  readStoredProfile,
  resetProfileCacheForTests,
  saveProfile,
  STORAGE_KEY,
  useProfile,
} from "./profile-store";

beforeEach(() => {
  window.localStorage.clear();
  resetProfileCacheForTests();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("reading a stored profile", () => {
  it("returns an empty profile when nothing is stored", () => {
    expect(readStoredProfile()).toEqual(EMPTY_PROFILE);
  });

  it("reads back what was saved", () => {
    saveProfile(createProfile("autumn"));

    expect(readStoredProfile()).toEqual(createProfile("autumn"));
  });

  it("falls back to empty when the stored value is not JSON", () => {
    window.localStorage.setItem(STORAGE_KEY, "not json {{{");

    expect(readStoredProfile()).toEqual(EMPTY_PROFILE);
  });

  it("falls back to empty when the stored season is unknown", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: PROFILE_VERSION, season: "mid-autumn" }),
    );

    expect(readStoredProfile()).toEqual(EMPTY_PROFILE);
  });

  it("survives storage that throws on read", () => {
    // Safari in private mode and blocked site data both raise rather than
    // returning null. Losing the profile is fine; crashing is not.
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    expect(() => readStoredProfile()).not.toThrow();
    expect(readStoredProfile()).toEqual(EMPTY_PROFILE);
  });
});

describe("saving", () => {
  it("survives storage that throws on write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });

    expect(() => saveProfile(createProfile("winter"))).not.toThrow();
  });

  it("keeps the session usable when writing failed", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });

    const { result } = renderHook(() => useProfile());
    act(() => result.current.setSeason("winter"));

    // Nothing was persisted, but this session still knows the season, so the
    // user is not blocked — they simply will not be remembered next visit.
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(result.current.profile.season).toBe("winter");
  });
});

describe("useProfile", () => {
  it("reports no season on a first visit", () => {
    const { result } = renderHook(() => useProfile());

    expect(result.current.profile.season).toBeNull();
    expect(result.current.hydrated).toBe(true);
  });

  it("records a chosen season and persists it", () => {
    const { result } = renderHook(() => useProfile());

    act(() => result.current.setSeason("summer"));

    expect(result.current.profile.season).toBe("summer");
    expect(readStoredProfile().season).toBe("summer");
  });

  it("remembers the season across a remount, which is the whole point", () => {
    const first = renderHook(() => useProfile());
    act(() => first.result.current.setSeason("spring"));
    first.unmount();

    const second = renderHook(() => useProfile());

    expect(second.result.current.profile.season).toBe("spring");
  });

  it("clears the season without discarding the profile object", () => {
    const { result } = renderHook(() => useProfile());
    act(() => result.current.setSeason("spring"));

    act(() => result.current.clearSeason());

    expect(result.current.profile).toEqual(EMPTY_PROFILE);
  });

  it("picks up a change made in another tab", () => {
    const { result } = renderHook(() => useProfile());
    expect(result.current.profile.season).toBeNull();

    act(() => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(createProfile("winter")),
      );
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    });

    expect(result.current.profile.season).toBe("winter");
  });
});
