# Hueristic

Should I buy this?

Hueristic is a small web app that answers that question for one garment at a time. You tell it
your colour season once, then drop in a photo — a phone snap, a screenshot from a shopping
site, anything — and it tells you how well that item's colours fit your palette, and if they
don't, which way they miss.

It runs entirely in your browser. Your photos are never uploaded.

## Status

**Phase 1 complete, deployed to Vercel.** There is a running Next.js app with a landing page at
`/` and the app at `/hueristic`. You can declare your colour season and it is remembered in this
browser. Unit, end-to-end, and accessibility tests run in GitHub Actions on every push. The drop
zone, image sanitiser, and colour pipeline are Phases 2 and 3.

The design was worked out in full before any code was written, and it is all recorded in
`docs/`. Start with [`docs/PLAN.md`](docs/PLAN.md) for what gets built, in what order, and how
it will be tested.

## Why it works this way

Colour season fit is *computable*. A season is defined by three axes — hue (warm to cool),
value (light to dark), and chroma (bright to muted) — and each season has a palette that can be
written down as a list of colours. So the app pulls the dominant colours out of the garment,
converts them to a perceptual colour space, and measures how far they sit from the palette on
each axis.

That is ordinary arithmetic. No machine learning model is needed for the core feature, which is
why the whole thing can run on your device, instantly, for free, and show you its work instead
of asking you to trust it.

## Two things it deliberately does not do

**It never looks at you.** Your season, and later your Kibbe image ID and your own colouring,
are things you tell the app. It does not analyse your face, your body, or your appearance to
guess them. It evaluates the garment.

**It does not grade you.** The verdict is about an item of clothing and a palette, which is
closer to a spell-checker than a critic. There is no score to feel bad about, no history of
your bad purchases, and every answer that isn't a clean yes tells you *which* axis is off so
you know what to look for instead.

## Documentation

| File | What it covers |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | How to work in this repo (project invariants, session protocol) |
| [`docs/PLAN.md`](docs/PLAN.md) | Phased implementation plan, testing strategy, non-goals |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Every settled decision, with the alternatives rejected |
| [`docs/BACKLOG.md`](docs/BACKLOG.md) | What is left to do, and ideas parked for later |
| [`docs/JOURNAL.md`](docs/JOURNAL.md) | Running log of progress, newest first |
| [`docs/DEAD-ENDS.md`](docs/DEAD-ENDS.md) | Approaches that were tried and did not work |
| [`docs/DESIGN-CONVERSATION.md`](docs/DESIGN-CONVERSATION.md) | The narrative of how the design was reached |
| [`docs/HOSTING.md`](docs/HOSTING.md) | Code host, deploy target, DNS setup, manual steps |
| [`docs/WORKING-AGREEMENT.md`](docs/WORKING-AGREEMENT.md) | Collaboration preferences |

## Running it locally

Requires Node 22 or newer.

```bash
npm ci
npm run dev
```

Then open [http://localhost:43117](http://localhost:43117). The app itself lives at
`/hueristic`; the root is the landing page.

| Task | Command |
| --- | --- |
| Unit and component tests | `npm test` |
| End-to-end and accessibility | `npm run test:e2e` |
| Visual regression | `npm run test:visual` |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Production build | `npm run build` |

End-to-end tests build the app and run against the production server rather than the dev
server, so a path that only breaks in production fails locally too. On a fresh machine, run
`npx playwright install --with-deps chromium` once before the first end-to-end run.

## Licence

Not yet chosen. See `docs/BACKLOG.md`.
