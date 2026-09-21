import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-20 sm:px-10">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">
        Shannon Goad
      </h1>

      <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-muted">
        Mostly quiet here. The things I build live at the links below.
      </p>

      <ul className="mt-12 border-t border-line">
        <li>
          <Link
            href="/hueristic"
            className="group flex flex-col gap-1 border-b border-line py-6 transition-colors hover:bg-paper-raised sm:flex-row sm:items-baseline sm:gap-6"
          >
            <span className="font-display text-2xl group-hover:text-accent">
              Hueristic
            </span>
            <span className="text-base leading-relaxed text-ink-muted">
              Should I buy this? A colour-season second opinion, one garment at
              a time.
            </span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
