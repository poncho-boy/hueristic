"use client";

import { SEASON_DEFINITIONS, SEASONS, type Season } from "@/lib/season";

interface SeasonPickerProps {
  /** The currently chosen season, if there is one. */
  value: Season | null;
  onChange: (season: Season) => void;
  onCancel?: () => void;
}

/**
 * Buttons rather than radios, deliberately.
 *
 * Radios were tried first and are the obvious choice for picking one of four.
 * They fail here because choosing a season immediately advances past the
 * picker: with a radio group, a keyboard user's first arrow press commits and
 * closes the view, so they can never browse the options. An accessibility test
 * caught it. Choosing a season is an action that changes what is on screen,
 * which is a button, and it makes the keyboard path identical to the pointer
 * path.
 *
 * The season is self-declared and never inferred (D-06).
 */
export function SeasonPicker({ value, onChange, onCancel }: SeasonPickerProps) {
  return (
    <div role="group" aria-label="Choose your colour season" className="w-full">
      <div className="grid gap-3 sm:grid-cols-2">
        {SEASONS.map((season) => {
          const { label, axes, description } = SEASON_DEFINITIONS[season];
          const isCurrent = value === season;

          return (
            <button
              key={season}
              type="button"
              onClick={() => onChange(season)}
              aria-current={isCurrent ? "true" : undefined}
              className={`flex flex-col rounded-xl border bg-paper-raised p-5 text-left transition-colors hover:border-ink ${
                isCurrent
                  ? "border-ink ring-1 ring-ink"
                  : "border-line hover:bg-paper"
              }`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display text-2xl leading-none">
                  {label}
                </span>
                {isCurrent ? (
                  <span className="text-xs tracking-wide text-ink-muted uppercase">
                    Current
                  </span>
                ) : null}
              </span>

              <span className="mt-2 text-sm text-ink-faint">
                {axes.hue} · {axes.value} · {axes.chroma}
              </span>

              <span className="mt-3 text-base leading-relaxed text-ink-muted">
                {description}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-ink-muted">
        Not sure which is yours? Pick the closest for now — you can change it
        any time, and nothing is saved anywhere but this browser.
      </p>

      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Keep the season I had
        </button>
      ) : null}
    </div>
  );
}
