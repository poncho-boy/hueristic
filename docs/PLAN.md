# Implementation plan

## What we are building

A web app at `shannongoad.com/hueristic`. You declare your colour season once. You drop in a
photo of a garment. It tells you how well that garment's colours fit your palette, on a
five-point scale, and shows you which of the three axes misses and by how much.

The MVP does exactly that and nothing else. Everything runs in the browser.

The reason the product exists, though, is a harder question: Shannon wants to know whether an
item fits her colour season **and** her Kibbe lines together. Kibbe is coming soon and needs a
vision model, so the architecture is built for a second, network-backed lens from the first
commit even though v1 ships only one. See `D-09`.

## Non-goals for v1

Read this before deciding a task requires more than the plan says. Adding anything from this
list unasked is the specific failure mode to avoid.

- **No accounts, no login, no sync.** (`D-12`)
- **No sharing feature.** People will send a link. (Dropped deliberately.)
- **No whole-outfit analysis.** One garment at a time. (`D-18`)
- **No twelve-season system.** Four only, stored so twelve is a later data change. (`D-02`)
- **No jewellery or metals**, though it is easy. Parked on purpose.
- **No written prose feedback.** Meters and swatches carry the explanation. (`D-13`)
- **No wearer colouring inputs** (hair, eyes, skin) yet.
- **No history, wardrobe, or saved items.**
- **No PWA install or share-target.**

And one permanent non-goal, not a v1 deferral: **the app never infers anything about a person
from an image.** (`D-06`)

## Stack

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Next.js, App Router, TypeScript | One responsive app for desktop and mobile; `/hueristic` is a plain route so there is no `basePath` to get wrong; server routes are there when Kibbe needs them |
| Styling | Tailwind | Fast, and responsive breakpoints stay legible in the markup |
| Components | shadcn/ui | Accessible dialog, sheet, and select primitives so the season picker and drop zone behave correctly on touch. One component library only |
| Colour science | `culori` | Proper OKLab/OKLCh and CIELAB conversions and perceptual distance. Not a hex-manipulation library |
| Unit + component tests | Vitest, Testing Library | Fast, and `test.todo` doubles as a live checklist of unbuilt work |
| E2E, visual, a11y | Playwright (+ axe) | Real clipboard paste, real file input, real mobile viewports, screenshot diffs |
| Hosting | Vercel, whole domain | `D-15`. Preview URL per commit |
| CI | GitHub Actions | Typecheck, lint, unit, E2E on every push. Free for public repos |
| Garment segmentation | WASM model, TBD | Candidates: `@imgly/background-removal`, ONNX Runtime Web, Transformers.js. Lazy-loaded, never on the critical path. Decide in Phase 6 and record it |

Dev server runs on port **43117** — deliberately uncommon, to avoid colliding with anything else
running locally.

---

## Phases

Each phase ends deployed and green. Phase 0 exists so that everything after it is visible to
Shannon on a real URL as it lands, per the working agreement.

### Phase 0 — Foundation, deployed

Next app with TypeScript and Tailwind, shadcn initialised, Vitest and Playwright configured,
GitHub Actions running typecheck/lint/unit/E2E, Vercel connected. A near-blank landing page at
`/` and an app shell at `/hueristic`.

*Tests:* smoke tests that both routes render; CI green on a clean checkout; Playwright runs
against a production build, not only the dev server.

*Done when:* the URL loads for Shannon and CI is green. Fill in the command tables in
`AGENTS.md` and `README.md`.

### Phase 1 — Profile

First-run season picker, the extensible profile object (`D-08`), local-storage persistence, and
the header chip showing the active season with a tap to change it. The chip appears next to the
verdict too, so it is never ambiguous which lens produced an answer.

*Tests:* profile schema validation; persistence round-trip; first-run versus returning visitor;
component tests for the picker; the chip renders the active season.

### Phase 2 — Image intake and sanitiser

Drop zone, clipboard paste, file picker, and camera capture — all reaching one code path. The
sanitiser strips EXIF, normalises orientation, and downscales.

Built now, before anything can upload, because it is a `D-07` guarantee and it is cheap to test
in isolation.

*Tests:* EXIF and GPS tags provably removed; orientation applied correctly; dimensions capped;
non-image files rejected with a real error state; very large files handled; paste and file and
camera all converge on the same normalised output.

### Phase 3 — Colour pipeline (pure functions, no UI)

Colour space conversions, deterministic seeded clustering (`D-10`), specular-highlight and
deep-shadow rejection, border flood fill, skin rejection, and extraction of up to three garment
colours (`D-11`). Grey-world white balance estimation, which also feeds the confidence metric.

Kept as pure functions with no UI attached, so they are testable in a tight loop and an agent
can iterate on the algorithm without a browser.

One decision to make and record here: OKLCh is the better space for reasoning about the three
axes, while CIEDE2000 on CIELAB is the better-validated metric for nearest-swatch distance. The
leaning is to use both, each where it is stronger. Record it as a decision when implemented.

*Tests:* conversions against published reference values; distance metric against known test
pairs; **the invariance suite** — the same garment composited on white, black, grey, a skin-toned
background and a busy room photo must produce the same swatches within tolerance; skin pixels
excluded; a striped garment yields the expected two or three colours rather than a blend; the
same input yields byte-identical output across runs.

### Phase 4 — Palette data and scoring

Four-season palettes with per-axis ranges, from one cited authority (`D-16`), stored
hierarchically so the twelve nest inside later. Axis deviation, the worst-axis rule (`D-05`),
the five-band mapping with cutoffs in one config value (`D-03`), and the confidence metric that
drives the separate can't-read state (`D-04`).

*Tests:* palette data validation (valid hex, all four seasons present, no duplicates, coherent
axis ranges); each band boundary tested from both sides; the worst-axis rule specifically tested
with "badly off on one axis, perfect on the other two" — it must not pass; low confidence
produces the can't-read state and never a verdict.

### Phase 5 — Result card

The five-point verdict, garment swatches paired with nearest palette colours, and the three axis
meters. Rendered as a **list of lens results** with a combined headline (`D-09`), even with one
lens. The can't-read state with its recovery action. Desktop and mobile layouts. Empty, loading,
and error states.

*Tests:* meter marker positions for known deviations; each band renders correctly; the can't-read
state offers a working recovery action; **axe accessibility checks** — the verdict must never be
conveyed by colour alone, so labels and text are load-bearing (`D-13`); visual regression
snapshots at mobile and desktop widths.

### Phase 6 — Region overlay and tap-to-pick

Draw the detected region over the image before showing a verdict. Tap to re-seed selection, with
region growing from the tap point. Decide on and integrate the WASM segmentation model for the
garment-on-a-person case, lazy-loaded with graceful degradation when it will not load.

*Tests:* region growing from a seed point; overlay renders over the correct area; tapping a
different garment changes the result; the app still works with the model unavailable.

### Phase 7 — Accuracy suite and threshold tuning

Shannon's labelled photographs, a fixture manifest, and a suite that reports overall accuracy as
a number so threshold changes show up as a measurable delta.

**This is the phase where Shannon tunes the bands.** The job here is to make correcting a
verdict trivial for her, then hand the decision over. Whether Borderline is too common is
answered by this suite, not by argument (`D-03`).

*Tests:* the accuracy suite itself, reporting per-band distribution and overall agreement with
Shannon's labels.

### Phase 8 — Consent and the server surface

The consent primitive: stored per-feature flags on the profile, a clear modal at the moment of
upload, and a local-versus-remote badge on each lens result. The vision provider interface with
its mock default (`D-17`), a route handler, rate limiting, schema validation of model output, and
a defined fallback on failure or timeout.

Ships before Kibbe so that the privacy plumbing exists before anything needs it.

*Tests:* **no network request is made without consent** — the single most important test in this
phase; the mock provider drives the full path with no API key; malformed model output is rejected
rather than rendered; a provider timeout degrades to showing the colour lens alone rather than
failing the page; rate limiting works.

### Phase 9 — Kibbe lens

Self-declared Kibbe image ID (`D-06`), garment line evaluation through the vision provider, and
the combined headline taking the worse of the two lens verdicts. Framed as *garment line
compatibility*, never as a pronouncement about the user's type (`D-16`).

*Tests:* the combining rule; per-lens badges show which answers were local; the colour lens still
renders when the Kibbe lens fails; the Kibbe lens is never called without consent.

---

## Testing strategy

Layers, roughly in order of value per unit of effort.

**Pure unit tests on the colour maths.** Conversions against published reference values,
perceptual distance against known pairs, axis classification, nearest-palette lookup, and band
mapping checked exactly at the boundaries. Fast, deterministic, and this is where the
correctness of the whole app actually lives.

**Invariance tests on garment isolation.** Shannon's white-versus-black question, made literal:
the same garment on white, black, grey, skin tone, and a busy room must produce the same swatches
within tolerance. These fixtures are **generated in code**, so no photography and no licensing
question — a solid-colour garment shape composited onto varied backgrounds is exactly the right
input for this.

**The accuracy suite over labelled real photographs.** Each fixture carries an expected verdict
and expected axis directions; the suite reports accuracy as a number. This is what turns
threshold tuning from taste into a measurable delta, and it is the single most valuable thing
Shannon's photo collection enables.

**Component tests.** Paste, file, and camera all reach the same path; the region overlay renders;
meters position correctly; the profile survives a reload; empty, loading, and error states all
render.

**End-to-end tests in Playwright.** Load, pick a season, drop an image, read a verdict. Plus
clipboard paste, a mobile viewport, reload persistence, a wrong file type, and an enormous image.
Run against a production build so a broken asset path fails CI rather than surprising us live.

**Three cheap guards, from Phase 0:**

- *Visual regression* — screenshot diffs of the result card so mobile layout cannot quietly break.
- *Performance budget* — assert that scoring a fixture stays under a millisecond threshold, so we
  notice if the pipeline degrades.
- *Accessibility* — axe checks. Unusually important here: a colour app must never convey its
  verdict through colour alone.

**Two rules that make all of it work.** Determinism is mandatory (`D-10`) — unseeded clustering
means flaky tests and, worse, two different answers for one photo. And no test ever calls a real
vision provider (`D-17`).

### Fixtures and data

Two different things, and conflating them wastes effort. We are **not training a model**, so
there is no training data.

**Palette reference data** is hex values plus axis ranges — small, factual, hand-entered from one
cited source (`D-16`). Tutorial sites are a fine source for this.

**Test images** are where Shannon's effort goes. Her own photographs are the best source: no
licensing question, and they are exactly the distribution the app will see. Unsplash or Pexels
add variety under permissive licences. Scraped tutorial photographs must not be committed.

Ranked by value, the fixtures worth having are the hard ones: the same item in warm indoor light
versus daylight; a garment on a person; a patterned garment; a shopping screenshot complete with
page chrome, price text, and other product thumbnails; and a few genuinely ambiguous items where
Shannon herself would say "borderline". Twenty to forty is plenty to start.

Mechanically: `tests/fixtures/` with a `manifest.json` giving season, expected verdict, and
source per image. Under a couple of hundred kilobytes each and well under thirty megabytes total
means they commit directly; past that, Git LFS or a separate assets repo.

---

## Known risks

**The photograph is the accuracy ceiling, not the algorithm.** Every accuracy limit traces back
here. Worse than lighting: retailers colour-correct product photos, so a shopping screenshot may
not be the colour of the garment that arrives. The app honestly answers "does this colour, *as
photographed*, fit your palette." That framing needs to survive into the UI copy, and it is what
justifies a generous confidence gate.

**Borderline may be common, and an app that shrugs is unsatisfying.** The central design tension
of the MVP. The meters are the mitigation — a Borderline verdict with a clear axis reading is
still actionable — and Phase 7 is how we find out whether it is actually a problem.

**Shopping screenshots are messier than product shots** and are probably the most common real
input. Border flood fill will struggle with page chrome and neighbouring thumbnails. Tap-to-pick
handles it, which is why it is a first-class interaction rather than a fallback. Needs its own
fixtures.

**Camel, beige, and tan garments can read as skin** and get rejected. Spatial contiguity helps;
tap-to-pick covers the rest.

**The segmentation model is tens of megabytes** on mobile data. Never on the critical path;
lazy-load it and degrade gracefully.

**We deliberately ignore the wearer**, so a real analyst weighing someone's own contrast level
would sometimes disagree. Accepted (`D-06`), but it means the app answers a narrower question
than a consultation would.

**Kibbe is contentious.** Community interpretations diverge sharply from the original source.
Pick one authority, cite it, and frame output as garment line compatibility rather than a verdict
about a person (`D-16`).

**Kibbe costs money per evaluation.** Downscaling before upload keeps it small, but rate limiting
and an opt-in gate are both required, not optional.
