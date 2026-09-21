"use client";

import { seasonLabel, type Season } from "@/lib/season";

interface ProfileChipProps {
  season: Season | null;
  /** False before storage has been read, so the chip can avoid flashing. */
  hydrated: boolean;
  onChange: () => void;
}

/**
 * The active season, always visible.
 *
 * A verdict shown under the wrong season is worse than no verdict, so the lens
 * being applied is never hidden behind a settings page. It sits out of the way
 * of the one action that matters, but it is always on screen.
 */
export function ProfileChip({ season, hydrated, onChange }: ProfileChipProps) {
  if (!hydrated) {
    // Reserves the same space so the header does not jump once storage is read.
    return (
      <div
        aria-hidden
        className="h-9 w-40 rounded-full border border-line bg-paper-raised"
      />
    );
  }

  if (season === null) {
    return (
      <p className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-ink-faint">
        No season chosen yet
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={onChange}
      aria-label={`Change your colour season. Currently ${seasonLabel(season)}.`}
      className="rounded-full border border-line-strong px-3 py-1.5 text-sm transition-colors hover:border-ink hover:bg-paper-raised"
    >
      <span className="font-medium">{seasonLabel(season)}</span>
      <span aria-hidden className="text-ink-faint"> · change</span>
    </button>
  );
}
