"use client";

import { useState } from "react";

import { ProfileChip } from "@/components/profile-chip";
import { SeasonPicker } from "@/components/season-picker";
import { useProfile } from "@/lib/profile-store";
import { seasonLabel, type Season } from "@/lib/season";

export function HueristicApp() {
  const { profile, hydrated, setSeason } = useProfile();
  const [isChanging, setIsChanging] = useState(false);

  const season = profile.season;
  const showPicker = hydrated && (season === null || isChanging);

  function choose(next: Season) {
    setSeason(next);
    setIsChanging(false);
  }

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <span className="font-display text-2xl leading-none">Hueristic</span>

          <ProfileChip
            season={season}
            hydrated={hydrated}
            onChange={() => setIsChanging(true)}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-12 sm:px-10 sm:py-20">
        {!hydrated ? (
          /*
           * Whether to show the picker or the main view depends on local
           * storage, which the server cannot see. Rendering either one would
           * mean a visible flip for half of all visitors, so the server renders
           * neither. There is nothing SSR-able here: the whole app is local.
           */
          <div aria-hidden className="mx-auto w-full max-w-xl text-center">
            <div className="mx-auto h-12 w-3/4 rounded-lg bg-line/50" />
            <div className="mx-auto mt-6 h-5 w-full rounded bg-line/40" />
            <div className="mt-10 h-64 rounded-2xl border border-dashed border-line" />
          </div>
        ) : showPicker ? (
          <div className="mx-auto w-full max-w-2xl">
            <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
              {season === null
                ? "Which colour season are you?"
                : "Change your colour season"}
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-muted">
              Hueristic compares a garment against the palette you choose. It
              never tries to work this out from a photo of you.
            </p>

            <div className="mt-10">
              <SeasonPicker
                value={season}
                onChange={choose}
                onCancel={season === null ? undefined : () => setIsChanging(false)}
              />
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-xl text-center">
            <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
              Should I buy this?
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-muted">
              {hydrated && season !== null
                ? `Drop in a photo of one garment and Hueristic will show you how its colours sit against ${seasonLabel(season)}.`
                : "Drop in a photo of one garment to see how its colours sit against your palette."}
            </p>

            <div className="mt-10 rounded-2xl border border-dashed border-line-strong bg-paper-raised px-6 py-16 sm:py-20">
              <p className="font-display text-2xl text-ink-faint">
                The drop zone lands here
              </p>
              <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-ink-muted">
                Reading a photo and scoring its colours are the next two pieces
                of work.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-5xl px-6 py-6 sm:px-10">
          <p className="text-sm leading-relaxed text-ink-muted">
            Everything runs in your browser. Your photos are never uploaded.
          </p>
        </div>
      </footer>
    </>
  );
}
