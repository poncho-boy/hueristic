import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hueristic — should I buy this?",
  description:
    "Drop in a photo of a garment and see how well its colours fit your colour season. Runs entirely in your browser.",
};

export default function Hueristic() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <Link href="/hueristic" className="font-display text-2xl leading-none">
            Hueristic
          </Link>

          {/* Placeholder for the season chip. Becomes interactive in Phase 1. */}
          <p className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-ink-faint">
            No season chosen yet
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-12 sm:px-10 sm:py-20">
        <div className="mx-auto w-full max-w-xl text-center">
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
            Should I buy this?
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-muted">
            Tell Hueristic your colour season, drop in a photo of one garment,
            and it will show you how its colours sit against your palette.
          </p>

          <div className="mt-10 rounded-2xl border border-dashed border-line-strong bg-paper-raised px-6 py-16 sm:py-20">
            <p className="font-display text-2xl text-ink-faint">
              The drop zone lands here
            </p>
            <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-ink-muted">
              This is the app shell. Choosing a season and reading a photo are
              the next two pieces of work.
            </p>
          </div>
        </div>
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
