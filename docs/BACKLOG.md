# Backlog

The single source of truth for what is left to do. Update statuses in the **same commit** as the
work, per `AGENTS.md`.

Anything testable also gets a `test.todo` once the test harness exists (Phase 0), so the test
suite prints the remaining work every time it runs and a feature cannot be silently forgotten.

Status values: `todo`, `in progress`, `blocked`, `done`, `dropped`.

---

## Blocked on Shannon

These cannot proceed without her, and nothing else should wait on them.

| # | Item | Status | Notes |
| --- | --- | --- | --- |
| S1 | GitHub username, exact | `done` | **`poncho-boy`** |
| S2 | Create the `hueristic` repo | `done` | Now **`github.com/poncho-boy/hueristic`**, public (`D-22`). Originally created on Cursor Origin as `shannon-goad/hueristic`; see `S7` |
| S3 | Point `shannongoad.com` at Vercel | `todo` | **Turn off Vercel Authentication first** or visitors get a Vercel login page. See `HOSTING.md`. DNS steps in `HOSTING.md`, written against the surveyed current state. Add an apex `A`, replace the dead `www` CNAME, **leave the Mailgun `MX`/`TXT` records alone.** Not needed to develop — Vercel's own URL works meanwhile |
| S4 | Twenty to forty labelled garment photos | `todo` | Blocks Phase 7 only. Format and priorities in `PLAN.md` |
| S5 | Verdict band thresholds | `blocked` | Hers to decide, in Phase 7, against the accuracy suite. Do not guess |
| S6 | Choose a licence | `todo` | More pressing now: the GitHub repo is **public with no licence** (verified 5 Dec 2026), which means all rights reserved by default. Also affects whether fixture images can be committed |
| S7 | Migrate repo from Cursor Origin to GitHub and reconnect Vercel | `done` | Full history pushed to `github.com/poncho-boy/hueristic`. CI's first run there passed: [run 47466954334](https://github.com/poncho-boy/hueristic/actions/runs/47466954334) on `ca2dffb`, both jobs green (verified via the GitHub API, 5 Dec 2026). Vercel now deploys from GitHub: `vercel[bot]` created a successful Production deployment for `2032efb` (`HOSTING.md`). The Vercel Settings → Git page itself is unverified |
| S8 | Archive or delete the old Cursor Origin repo | `todo` | `shannon-goad/hueristic` still exists, private, with `main` at `ca2dffb` (checked 5 Dec 2026). Nothing reads from it. Shannon's call |

---

## Phase 0 — essentially done

| # | Item | Status | Notes |
| --- | --- | --- | --- |
| 1 | Next app with TypeScript and Tailwind, dev server on port 43117 | `done` | Next 16, React 19, Tailwind 4 |
| 2 | shadcn/ui initialised | `todo` | Deferred twice now, and worth re-examining rather than assuming. `shadcn init` rewrites `globals.css` with its own token set, which would collide with the palette and its contrast test. Phase 1 turned out not to need it: the picker is four buttons and the platform handles the rest. Its real value starts at the first overlay with focus management — the consent modal in Phase 8, or a region editor in Phase 6. Initialise it there, and reconcile the two theme systems deliberately rather than by overwrite |
| 3 | Vitest and Testing Library configured | `done` | Plus a harness smoke test so config rot fails loudly |
| 4 | Playwright configured, running against a production build | `done` | Desktop and mobile projects |
| 5 | GitHub Actions: typecheck, lint, unit, E2E | `done` | Two jobs; E2E pinned to the matching Playwright container. First run on GitHub passed (`S7`) |
| 6 | Vercel connected, deploying on push | `done` | Project `hueristic` on team `poncho-boy`. Originally linked via `cursor-origin`; now deploys from GitHub `main`, verified by the Production deployment Vercel created for `2032efb` (`HOSTING.md`) |
| 7 | Landing page at `/`, app shell at `/hueristic` | `done` | |
| 8 | Visual regression, performance budget, and axe harnesses | `done` | Axe is in CI and caught a real contrast bug immediately. Visual regression is in CI since 5 Dec 2026: baselines rendered inside CI's pinned image `mcr.microsoft.com/playwright:v1.63.0-noble` (Docker on the agent VM), so they fail anywhere else by design. Regenerate command in `tests/e2e/visual.spec.ts`. Performance budget deferred to Phase 3 — there is no scoring pipeline to measure, and a budget over nothing is theatre (`PLAN.md`, testing strategy) |
| 9 | Fill in the command tables in `AGENTS.md` and `README.md` | `done` | |
| 37 | Clear the `npm audit` advisories | `todo` | 16 on 5 Dec 2026: 2 critical, 5 high, 9 moderate, across `next`, `vite`, `vitest`, `undici`, `typescript-eslint` and others. Its own commit, not mixed into feature work. If `@playwright/test` moves, bump the CI container image with it and regenerate the visual baselines |

## Next — Phases 1 through 7

Detail lives in `PLAN.md`; this is the checklist.

| # | Item | Phase | Status |
| --- | --- | --- | --- |
| 10 | Profile object, local-storage persistence, season picker, header chip | 1 | `done` |
| 11 | Image intake: drop, paste, file, camera — one code path | 2 | `todo` |
| 12 | Sanitiser: EXIF strip, orientation, downscale | 2 | `todo` |
| 13 | Colour space conversions and distance metric | 3 | `todo` |
| 14 | Deterministic seeded clustering | 3 | `todo` |
| 15 | Specular and shadow rejection | 3 | `todo` |
| 16 | Border flood fill background rejection | 3 | `todo` |
| 17 | Skin rejection | 3 | `todo` |
| 18 | Grey-world white balance estimate, feeding confidence | 3 | `todo` |
| 19 | Invariance suite: same garment, five backgrounds | 3 | `todo` |
| 20 | Four-season palette data with axis ranges, one cited source | 4 | `todo` |
| 21 | Axis deviation and worst-axis rule | 4 | `todo` |
| 22 | Five-band mapping, cutoffs in one config value | 4 | `todo` |
| 23 | Confidence metric and the separate can't-read state | 4 | `todo` |
| 24 | Result card: verdict, swatch pairs, three meters | 5 | `todo` |
| 25 | Lens-list rendering with combined headline (one lens for now) | 5 | `todo` |
| 26 | Region overlay drawn before any verdict | 6 | `todo` |
| 27 | Tap-to-pick with region growing | 6 | `todo` |
| 28 | WASM segmentation model, lazy, graceful degradation — pick one and record it | 6 | `todo` |
| 29 | Fixture manifest and accuracy suite | 7 | `todo` |
| 30 | Threshold tuning session with Shannon | 7 | `blocked` |

## Then — Phases 8 and 9, the Kibbe path

| # | Item | Phase | Status |
| --- | --- | --- | --- |
| 31 | Consent primitive: per-feature flags, upload modal, local/remote badge | 8 | `todo` |
| 32 | Vision provider interface with mock default | 8 | `todo` |
| 33 | Route handler, rate limiting, schema validation, failure fallback | 8 | `todo` |
| 34 | Kibbe image ID self-declaration | 9 | `todo` |
| 35 | Kibbe lens: garment line evaluation | 9 | `todo` |
| 36 | Combined headline taking the worse lens verdict | 9 | `todo` |

---

## Later

Parked deliberately. Each has enough context to be picked up cold — a one-line reminder is not
resumable.

**Twelve-season system.** Palette data is already stored hierarchically (`D-02`), so this is a
data addition plus a finer picker, not a rewrite. Worth revisiting once the accuracy suite exists,
because it will tell us whether photo colour accuracy can actually support the narrower bands. If
it cannot, this should stay parked permanently rather than shipping precision we cannot back up.

**Whole-outfit analysis.** Materially harder than one garment (`D-18`): multiple garments to
segment, plus the genuinely new question of how the colours interact with each other rather than
just with the palette. Probably wants per-garment verdicts plus a combination note. Do not let the
lens interface assume a single garment so hard that this requires redesigning it.

**Jewellery and metals.** Shannon agrees this is easy and parked it on purpose. The plan: not
image analysis, which is hard for metal, but a quick toggle — gold, silver, rose gold, mixed —
answered directly from the season. Spring and Autumn take gold; Summer and Winter take silver.
Real value, near-zero work, whenever it is wanted.

**Wearer colouring: hair, eyes, skin.** Self-declared from swatches, never detected (`D-06`).
Unlocks a genuine fourth meter — the garment's internal contrast against the wearer's own contrast
level — since two people can both be Autumn while one carries high contrast and the other is
overwhelmed by it. The profile object (`D-08`) is already shaped to hold this.

**Conditional guidance for the Borderline band.** The middle band has a better job available than
reporting a shrug: a marginal colour often *is* wearable away from the face, or with a palette
colour at the neckline, or layered. That turns a hedge into a conditional yes. Needs words, so it
is gated behind the prose decision below.

**Written feedback.** Cut from the MVP (`D-13`). When it returns, start with template sentences
driven by the axis logic rather than an LLM: free, private, consistent, and they read
surprisingly well when the axis detection is right. Always item-focused, capped at the single
largest deviation, never "this is wrong in three ways."

**PWA install and share-target.** Installable to the home screen, and a Web Share Target so a
photo can be shared straight from the camera roll into the app. Good fit for the actual usage
pattern — standing in a shop — and it changes nothing about the privacy story.

**History or wardrobe.** Local only and opt-in if ever. Deliberate caution: an accumulating record
of someone's bad purchases is exactly the kind of feature that makes this product feel unkind.

**Correctly-spelled domain as a redirect.** `heuristic`-spelled variant, if the project ever gets
traction (`D-01`). Not worth money now.

**Mirror the backlog to GitHub Issues.** One-way, markdown remains the source of truth (`D-14`).
Only if Shannon wants the mobile UI or notifications; she has said this can be discussed later.

---

## Open questions

Not blocking, but they need answers before the phase that depends on them.

- **Which palette authority?** (`D-16`) Needed for Phase 4. Shannon suggested finding tutorial
  sites with worked examples; the requirement is picking exactly one and citing it.
- **Which WASM segmentation model?** Needed for Phase 6. Candidates in `PLAN.md`. Decide by
  measuring download size and quality on a phone, not by reputation.
- **Which vision provider for Kibbe?** Needed for Phase 8. Decide on cost per image at the
  downscaled size, structured-output support, and latency.
- **Flat five bands, or yes/maybe/no with a lean underneath?** (`D-03`) Flat five is decided, but
  the alternative stays live until Shannon has seen the real card. Ask her in Phase 5.
- **Does the landing page at `/` ever become a real personal site?** Currently near-blank by
  request. If it grows, revisit whether it should be its own project (`D-15`).
