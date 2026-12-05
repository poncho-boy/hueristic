# Hueristic — agent guide

Hueristic answers one question about one garment: **should I buy this?** You pick your
colour season yourself, drop in a photo of an item, and the app tells you how well that
item's colours fit your palette. Everything runs on your device.

**Status: Phase 1 complete, deployed to Vercel.** Code lives on GitHub at
`poncho-boy/hueristic`, where CI runs on every push to `main`. The Next 16 app is live at
`hueristic-poncho-boy.vercel.app` (currently behind Vercel Authentication; custom domain DNS not
pointed yet). You can declare a colour season and it is remembered in this browser. The drop zone
and the colour pipeline are Phases 2 and 3. See `docs/PLAN.md` and `docs/HOSTING.md`.

---

## Read these before doing anything

| File | What it is | When to read |
| --- | --- | --- |
| `docs/WORKING-AGREEMENT.md` | How Shannon wants to be worked with | Every session |
| `docs/JOURNAL.md` | Where things stand, newest entry first | Every session |
| `docs/BACKLOG.md` | What is left to do | Every session |
| `docs/DECISIONS.md` | Settled decisions and rejected alternatives | Before changing direction |
| `docs/DEAD-ENDS.md` | What was tried and did not work | Before attempting anything clever |
| `docs/PLAN.md` | Phased plan, testing strategy, non-goals | Before starting a phase |
| `docs/DESIGN-CONVERSATION.md` | The full narrative of how we got here | Once, for context |
| `docs/HOSTING.md` | Code host, deploy target, DNS, what Shannon must do by hand | When touching deploy |

`docs/DECISIONS.md` entries have IDs (`D-01`, `D-02`, …). Cite them in commit messages and
in code comments when a decision explains something non-obvious.

---

## Invariants

These are not preferences. Breaking one of these is a bug, not a design choice. Each links
to the decision record that establishes it.

1. **The app never infers anything about a person from an image.** Colour season, Kibbe ID,
   hair/eye/skin colouring — all self-declared, always. We evaluate the *garment*, never the
   wearer, and never the wearer's body. (`D-06`)
2. **Images never leave the device** unless the user has given explicit, specific consent for
   a feature that requires it, and the UI says so at the moment it happens. The colour lens is
   permanently local. (`D-07`)
3. **Every verdict is about the garment, not the person.** The grammatical subject of any
   user-facing sentence is the item. (`D-06`)
4. **Clustering is deterministic.** Seeded initialisation, no unseeded randomness anywhere in
   the scoring path, or the tests flake and the same photo gives two answers. (`D-10`)
5. **Background and skin never contaminate a garment's colour**, and the region we measured is
   always shown to the user before a verdict is given. (`D-11`)
6. **Uncertainty is not a verdict.** "I can't read this photo" is a distinct state from "this
   garment is a borderline fit", and it always comes with a way to fix it. (`D-04`)
7. **One commit, one logical change, with its tests in the same commit.** (`D-19`)

---

## Response rules

How every reply to Shannon is written, in chat and in session reports.

1. **Brevity.** Say what was found or done first. No preamble.
2. **Verify before claiming.** Check every factual claim against the code, the docs, or a
   command's output, and cite the source. If something can't be verified, say "unverified".
3. **Prove changes work** with a test or command output, not reasoning alone.
4. **End every response with a list headed "Needs your judgment"**: the decisions only a human
   can make, each in **bold**. If there are none, write "Nothing needs your judgment".

---

## Session protocol

1. Read `docs/JOURNAL.md` (top entry), `docs/BACKLOG.md`, and `docs/WORKING-AGREEMENT.md`.
2. Skim `docs/DEAD-ENDS.md` if you are about to try something non-obvious.
3. Do the work in small commits. Tests ship in the same commit as the logic they cover.
4. **Before the session ends**, in the same commit as your last change:
   - add a `docs/JOURNAL.md` entry at the top (newest first),
   - update `docs/BACKLOG.md` statuses,
   - append to `docs/DEAD-ENDS.md` anything you tried that failed,
   - add a `docs/DECISIONS.md` record for anything you decided that a future session
     might otherwise re-litigate.

A separate "update the docs" commit is a commit that gets skipped. Same commit, every time.

**Prefer a test over a doc.** If something you learned can be expressed as a test, write the
test instead of writing it down. A stale doc lies quietly; a stale test fails loudly.

---

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Browser for E2E, once per machine | `npx playwright install --with-deps chromium` |
| Dev server | `npm run dev` (port 43117) |
| Unit + component tests | `npm test` (`npm run test:watch` while working) |
| E2E + accessibility | `npm run test:e2e` |
| Visual regression | `npm run test:visual` (only passes inside CI's Playwright container; regenerate baselines with the command in `tests/e2e/visual.spec.ts`) |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Production build | `npm run build` |

`npm run typecheck` runs `next typegen` first: Next 16 generates route types during the build, so
a bare `tsc` fails on a clean checkout. E2E runs against a production build, not the dev server.

---

## Vocabulary

Worth getting right, because the domain terms are easy to conflate.

- **Season** — one of the four colour seasons (Spring, Summer, Autumn, Winter), each defined
  by a palette plus ranges on three axes.
- **The three axes** — *hue* (warm ↔ cool), *value* (light ↔ dark), and *chroma*
  (bright ↔ muted). Chroma is not the same as saturation; we work in a perceptual space.
- **Lens** — one evaluator that takes a garment and a profile and returns a verdict. The
  colour lens is local. The Kibbe lens will be remote. The result card renders a list of them.
- **Profile** — the user's self-declared attributes. Holds a season today; will hold Kibbe ID
  and colouring later. Always an extensible object, never a bare season. (`D-08`)
- **Verdict** — one of five bands: Yes, Leaning yes, Borderline, Leaning no, No. (`D-03`)

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
