# Decisions

Numbered, append-only records of settled decisions. Each one says what was decided, why, and
**what was rejected** — the rejected alternatives are the point of this file. Without them, a
future session cheerfully re-litigates a settled question or undoes something deliberate.

Cite IDs (`D-07`) in commit messages and in code comments where a decision explains something
that would otherwise look arbitrary.

Ordered oldest first, since they build on each other. Do not renumber. To reverse a decision,
add a new record that supersedes it and mark the old one accordingly.

All records below were established during the design conversation of 2–3 Sep 2026, before any
code existed. See `DESIGN-CONVERSATION.md` for the narrative version.

## Index

| ID | Decision | Status |
| --- | --- | --- |
| D-01 | The product is named Hueristic | Accepted |
| D-02 | Ship four colour seasons, not twelve | Accepted |
| D-03 | Verdict is a flat five-point named scale | Accepted |
| D-04 | Confidence is separate from verdict | Accepted |
| D-05 | Verdict comes from the worst single axis | Accepted |
| D-06 | The app never infers anything about a person | Accepted |
| D-07 | On-device by default; remote only with explicit consent | Accepted |
| D-08 | Profile is an extensible object, not a season | Accepted |
| D-09 | Lenses are async and plural from the first commit | Accepted |
| D-10 | Clustering is deterministic | Accepted |
| D-11 | Garment isolation is layered, and the region is always shown | Accepted |
| D-12 | No accounts; profile lives in local storage | Accepted |
| D-13 | No prose feedback in the MVP | Accepted |
| D-14 | Project memory is markdown in the repo | Accepted |
| D-15 | Host the app ourselves on Vercel, not GitHub Pages | Accepted |
| D-16 | One palette authority, cited | Accepted |
| D-17 | Vision provider behind an interface, mock by default | Accepted |
| D-18 | Evaluate one garment at a time | Accepted |
| D-19 | One logical change per commit, tests included | Accepted |
| D-20 | Prefer an executable test over a written note | Accepted |
| D-21 | No dark mode | Accepted |
| D-22 | Code lives on GitHub; the workflow stays on Cursor | Accepted |
| D-23 | Visual baselines come only from CI's pinned Playwright image | Accepted |

---

## D-01 — The product is named Hueristic

**Status:** Accepted

**Context.** Needed a name for the repo, the domain path, and the UI.

**Decision.** *Hueristic* — a pun on "hue" and "heuristic". Short, memorable, and honest about
the fact that the app applies a rule of thumb rather than delivering a verdict from on high.

**Rejected.** *Drape* (elegant and domain-authentic — a drape is the fabric swatch a colour
analyst holds against your face — but less distinctive as a name); *Undertone* (most legible to
the target audience, least fun); *Swatch* (too crowded); *Palettable*, *Colorwise*, *Tonal*.

**Consequences.** The deliberate misspelling means people will type "heuristic". If the project
ever gets traction, register the correctly-spelled domain as a redirect. Not worth doing now.

---

## D-02 — Ship four colour seasons, not twelve

**Status:** Accepted

**Context.** The twelve-season (tonal) system is the more precise framework and Shannon
initially wanted to start there. Two problems surfaced. First, twelve-season boundaries are
*narrower than the colour accuracy of a phone photo* — telling True Summer from Soft Summer is
a smaller distance than the error introduced by a warm lightbulb, so the extra precision is
spent on input we don't have. Second, sourcing twelve accurate palettes is three times the work
and three times the exposure to the disagreement problem in `D-16`.

**Decision.** Four seasons (Spring, Summer, Autumn, Winter) for v1. Store palette data
**hierarchically**, with the twelve nested inside the four, so going finer later is a data
change rather than a rewrite.

**Rejected.** Twelve seasons in v1 (precision the input can't support, more sourcing risk);
sixteen-season and other variants (same problem, worse).

**Consequences.** Wider palettes mean more garments land decisively in or out, which directly
reduces the number of Borderline verdicts — the thing Shannon was most worried about. This
decision was made partly *because* of that interaction. Accuracy is coarser: a real analyst
working in twelve seasons would sometimes disagree with us, correctly.

---

## D-03 — Verdict is a flat five-point named scale

**Status:** Accepted

**Context.** Three candidate surfaces were considered: a 1–10 score, a yes/no/maybe, and a
five-point scale. The concern driving this was Shannon's worry that too many hedged answers
would frustrate users.

**Decision.** Five named bands: **Yes / Leaning yes / Borderline / Leaning no / No.** Named
rather than numbered, so they read as categories instead of grades. Flat rather than nested
under a bigger yes/maybe/no headline.

The band cutoffs are a **single config value**, deliberately, so they can be tuned against the
labelled photo set rather than argued about in the abstract. If a large share of real photos
land in Borderline, the thresholds are wrong — not the design.

**Rejected.** *1–10 score*: invites comparison between items, implies precision the colour
maths does not have, and a 6/10 is demoralising while carrying almost no information.
*Yes/no/maybe*: "no" is a wall and "maybe" is a shrug; neither tells you what to do next.
*Yes/maybe/no headline with a lean modifier underneath*: same five states with stronger visual
hierarchy — a live alternative if the flat five reads badly once it exists, so worth
remembering rather than dismissing.

**Consequences.** "Leaning yes" is a real answer to "should I buy this?" in a way that a
mid-range number is not. Adding a second lens (`D-09`) will push more items toward the low end,
since a combined verdict takes the worse of the two — watch for this when Kibbe lands.

---

## D-04 — Confidence is separate from verdict

**Status:** Accepted

**Context.** This is the substantive insight behind `D-03`. There are two completely different
reasons the app might hedge, and collapsing them is what makes an app feel wishy-washy: the
user cannot tell whether it is saying "this garment is marginal" or "I don't know what I'm
looking at."

1. *Genuine borderline fit* — the colour really does sit at the edge of the palette. A fact
   about the garment. Belongs on the five-point scale.
2. *Low confidence in the measurement* — bad lighting, unreliable white balance, an ambiguous
   garment region. Not a fact about the garment at all.

**Decision.** Uncertainty is a **distinct state**, not a band on the scale. When confidence is
low, the app says it cannot read the photo and offers a fix — retake in daylight, or tap the
garment to select it. It does not emit a verdict it does not believe.

**Rejected.** Mapping low confidence onto "Borderline" or "Leaning no" (actively misleading);
emitting a confident verdict with a small confidence caveat attached (users ignore caveats, and
an overconfident wrong answer is the fastest way to lose trust in this product).

**Consequences.** Paradoxically more satisfying than a hedge, because it comes with an action.
Requires a real confidence metric in the pipeline, not an afterthought: white-balance
reliability, garment region size and coherence, and cluster separation all feed it.

---

## D-05 — Verdict comes from the worst single axis

**Status:** Accepted

**Context.** A garment can miss its palette on hue, value, or chroma. Given three deviations,
something has to reduce them to one verdict.

**Decision.** Take the **maximum** deviation across the three axes, not the average or the sum.
Optionally apply a small penalty when multiple axes are simultaneously marginal.

**Rejected.** Averaging the three axes: it lets a disqualifying miss get diluted. Being clearly
warm when your palette is cool is genuinely disqualifying, while being slightly off on all
three usually is not — averaging inverts that.

**Consequences.** Needs a test at the boundary that specifically covers "badly off on one axis,
perfect on two" and confirms it does not pass.

---

## D-06 — The app never infers anything about a person

**Status:** Accepted

**Context.** Several features are *technically* possible from a photo: detecting hair, eye, and
skin colouring to derive contrast level; estimating body lines for a Kibbe ID. Shannon was
emphatic: "i dont want to compute things for people."

**Decision.** A single broad principle rather than a per-feature rule, so it never needs
re-arguing: **every attribute of the user is self-declared.** Colour season, Kibbe image ID,
and later hair/eye/skin colouring are all chosen by the user, typically by picking the closest
of a set of swatches. The app evaluates the **garment**. It never evaluates the wearer, and
never their body.

This extends to language: the grammatical subject of any user-facing sentence is the item.
"This coral runs warmer than Autumn's range", never "coral doesn't work on you."

**Rejected.** Selfie-based colouring detection (more fragile than asking, and it invites exactly
the "this app judged my appearance" reaction that would sink the product); Kibbe from body
analysis (the same problem, considerably worse).

**Consequences.** More accurate as well as kinder — asking beats inferring here. Means Kibbe
becomes a question about *garment line* against a declared ID, which is a well-posed problem
and avoids the worst version of the feature. Also means the app answers a narrower question
than a real colour analyst, who would weigh the wearer's own contrast. That is an accepted
limitation, not a gap to close.

---

## D-07 — On-device by default; remote only with explicit consent

**Status:** Accepted

**Context.** Photos of your own clothes, often taken in a bedroom mirror, are intimate. The
colour lens needs no server: clustering and palette comparison are arithmetic that runs fine in
a browser. The Kibbe lens will need a vision model, which means an upload.

**Decision.** The colour lens is **permanently local** — no upload, ever, not even optionally.
Any lens that requires a server is opt-in per user, states plainly what leaves the device at the
moment it happens, and is labelled on its own result so the user can see which answers were
computed locally and which were not.

Supporting requirements, all built and tested *before* anything actually uploads: EXIF stripped
(camera-roll photos routinely carry GPS coordinates — this is the easiest privacy mistake to
make here), images downscaled client-side, no server-side retention, no image bytes in logs,
no use for training.

**Rejected.** Server-side colour analysis (unnecessary, and it would forfeit the strongest thing
about the product); a single blanket privacy toggle covering all features (too coarse to be
meaningful consent); building consent later when the first remote feature lands (retrofitted
consent is how apps end up with accidental uploads).

**Consequences.** "Your photos never leave your device" is a checkable claim for the core
feature, which is a real differentiator. One honest caveat that belongs in user-facing privacy
copy: the *hosting provider* sees IP addresses like any website does. Overclaiming here would be
worse than the fact.

---

## D-08 — Profile is an extensible object, not a season

**Status:** Accepted

**Context.** Today the only user attribute is a colour season. Kibbe ID and self-declared
colouring are both planned.

**Decision.** Evaluators take a **profile object** from the first commit, even while it holds a
single field. Never `evaluate(garment, season)`.

**Rejected.** Passing the season directly and refactoring later. The refactor touches every call
site, every component, and every test; the object costs nothing today.

**Consequences.** The profile is also the natural home for the consent flags from `D-07` and
the persisted state from `D-12`.

---

## D-09 — Lenses are async and plural from the first commit

**Status:** Accepted

**Context.** Shannon's actual problem — the reason the product exists — is judging colour *and*
line together. Kibbe is coming soon and will be network-backed.

**Decision.** A **lens** is an evaluator taking a garment and a profile and returning a verdict
plus per-axis detail. The lens interface is **async even for the local colour lens**, and the
result card renders a **list** of lens results with a combined headline. v1 ships one lens.

The combined headline takes the **worse** of the lens verdicts: a garment with perfect colour
and wrong line is not a buy.

**Rejected.** A synchronous interface with a Promise wrapper added later (async is viral — every
call site and every component changes); a single hardcoded verdict in the UI with a rewrite when
the second lens arrives; averaging lens verdicts rather than taking the worse.

**Consequences.** Adding Kibbe becomes "write a lens and a combining rule" rather than
restructuring the app. Interacts with `D-03`: two lenses push more items toward the low end.

---

## D-10 — Clustering is deterministic

**Status:** Accepted

**Context.** Extracting a garment's colours means clustering pixels. Standard k-means picks
random starting centroids.

**Decision.** Seeded initialisation, and no unseeded randomness anywhere in the scoring path.

**Rejected.** Default random initialisation. It makes tests flake, and worse, it means the same
photo can produce two different verdicts — which would be indefensible in a product whose whole
argument is that the answer is objective.

**Consequences.** Enables the golden/invariance tests in `PLAN.md` to assert exact values rather
than loose ranges.

---

## D-11 — Garment isolation is layered, and the region is always shown

**Status:** Accepted

**Context.** Shannon's sharpest technical question: if she pastes a shopping screenshot with a
white background, does the white get averaged into the garment's colour? Would the same shirt on
white and on black give different answers?

The reframe that resolved it: **nothing is averaged.** Averaging pixels genuinely would be
fatal, but we cluster instead, so a shirt on white yields a white cluster and a shirt cluster,
and the shirt's colour is unaffected by the background's existence. The real problem is not
contamination, it is **selection** — deciding which cluster is the garment.

**Decision.** Four layers, cheapest first:

1. **Border sampling and flood fill** from the corners with a tolerance. The test is spatial
   ("connected to the frame and uniform"), not "is it white", so it handles white, black, and
   grey backgrounds identically — and correctly *keeps* a genuinely white shirt, because the
   shirt is not connected to the frame.
2. **Skin rejection**, since skin occupies a well-characterised region of colour space across
   all skin tones.
3. **On-device WASM segmentation**, lazy-loaded, for the hard case of a garment on a person in a
   real room. Runs locally, so it does not violate `D-07`.
4. **Tap to pick the garment**, treated as a first-class interaction rather than a fallback. It
   is instant, needs no model, and resolves which garment the user meant in a photo containing
   several.

The detected region is **always drawn on the image** before a verdict is given.

**Rejected.** Averaging the whole image (fatal); naive dominant-colour extraction without a
selection step; requiring the segmentation model on the critical path (tens of megabytes on
mobile data); auto-detection with no visible region and no override, which hides a mistake until
it has already produced a wrong verdict.

**Consequences.** Shannon's white-versus-black question becomes a literal automated test — see
the invariance suite in `PLAN.md`. Known failure mode: camel, beige, and tan garments can read as
skin. Spatial contiguity helps; tap-to-pick covers the rest.

Two related details worth keeping: discard specular highlights and deep shadows before
estimating a colour, since one shirt spans many lightness values through folds and sheen; and
surface up to three colours for patterned garments rather than blending them.

---

## D-12 — No accounts; profile lives in local storage

**Status:** Accepted

**Context.** Shannon wants the app usable without logging in.

**Decision.** No accounts at all in v1. The profile persists in browser local storage. First
visit asks for a season once; subsequent visits remember it. Someone sent the link picks their
own season and goes.

**Rejected.** Optional accounts for cross-device sync (nothing to sync that is worth the cost);
URL-encoded profiles for sharing, which was dropped along with the sharing feature.

**Consequences.** Clearing site data loses the profile — acceptable, since re-picking is one tap.
Nothing to migrate if accounts are ever added.

---

## D-13 — No prose feedback in the MVP

**Status:** Accepted

**Context.** An earlier design had a written sentence naming which axis was off. Shannon chose
to cut words entirely for the first build.

**Decision.** No sentences. The result card carries: the five-point verdict, the garment's
extracted swatches paired with the nearest palette colours, and **three axis meters** — warm to
cool, light to dark, bright to muted — each showing the season's range as a band and the
garment's position as a marker.

**Rejected.** Template-generated sentences (planned earlier, deferred); LLM-written prose (also
pulls in the `D-07` consent question for no MVP benefit).

**Consequences.** The meters are doing real work, not decoration — they are the entire
explanation of *why* and *by how much*, and they are what makes a Borderline verdict actionable
instead of a shrug. This raises the accessibility stakes: the verdict must never be conveyed by
colour alone, so meter labels and text are load-bearing.

Deferred idea worth keeping: the Borderline band has a better job available than reporting a
shrug, since a marginal colour often *is* wearable away from the face or with a palette colour at
the neckline. That needs words, so it is parked in `BACKLOG.md`.

---

## D-14 — Project memory is markdown in the repo

**Status:** Accepted

**Context.** This project will run across many sessions, possibly different models and different
harnesses, and Shannon asked specifically how an agent would track its own progress, its dead
ends, and things worth reconsidering later.

**Decision.** Plain markdown, versioned alongside the code, **split by rate of change** — that
split is the actual design. The failure mode of agent memory is not forgetting, it is mixing
stable and volatile information in one file, which then either goes stale or grows until it gets
skimmed. Hence: `AGENTS.md` (small, stable, the map), `PLAN.md`, `BACKLOG.md`, `DECISIONS.md`
(append-only), `JOURNAL.md` (append-only, newest first), `DEAD-ENDS.md`, `WORKING-AGREEMENT.md`,
`DESIGN-CONVERSATION.md`.

**Rejected.** A single large `CONTEXT.md` (grows unboundedly, gets skimmed, goes stale). Memory
MCP servers and vector stores (invisible to Shannon, not reviewable in a diff, do not survive a
change of harness). GitHub Issues as the source of truth (splits truth between the repo and a
platform, and an agent that clones the repo cannot see it — Shannon is open to GitHub, so
one-way mirroring from `BACKLOG.md` remains available if she wants the UI later). Commit messages
alone (unstructured and unqueryable).

**Consequences.** Requires discipline that is easy to skip, so the rule is explicit in
`AGENTS.md`: doc updates land in the **same commit** as the code, because a follow-up commit is
a commit that gets skipped.

---

## D-15 — Host the app ourselves on Vercel, not GitHub Pages

**Status:** Accepted. Supersedes an earlier plan to use GitHub Pages.

**Context.** The original plan used GitHub Pages, which turned out to do path-based hosting
natively: a custom domain on a user site is inherited by all project sites, so a repo named
`hueristic` would have served at `shannongoad.com/hueristic` with no proxy. Then Shannon decided
she wants the app to have its own site from the start, and that Kibbe is coming soon.

Kibbe is the deciding factor. It needs a vision model, which needs a server route, which Pages
cannot host at all. Starting on Pages would mean migrating shortly afterward.

**Decision.** **One Next.js application on Vercel serving the whole domain**: the landing page at
`/` and the app at `/hueristic`. `shannongoad.com` points at Vercel.

**Rejected.** *GitHub Pages* (static only; cannot host the Kibbe route; would need migrating
almost immediately). *Two separate projects with a proxy or rewrite layer* (path-based routing
across two origins is real work for no benefit). *A subdomain* like `hueristic.shannongoad.com`
(cleaner separation, but Shannon specifically wants the path, and nothing on the root domain
needs separating from). *A VPS or container host* (Fly, Railway, Render — full control, plus
ongoing cost and operations, for capability we do not need).

**Consequences.** Three real wins beyond the server route. `/hueristic` is an ordinary Next route,
so **`basePath` disappears entirely** and with it the most common way subpath deploys break —
assets that resolve in dev and 404 in production. One deploy covers both pages. And every commit
gets a preview URL, which directly serves the "show her the work early" commitment in the working
agreement.

The landing page and the app live in one project. Given that the landing page is close to blank,
that coupling costs nothing; if the app ever needs its own domain, Vercel can serve the same
project on several.

See `HOSTING.md` for DNS and the manual steps.

---

## D-16 — One palette authority, cited

**Status:** Accepted

**Context.** Colour analysis tutorial sites disagree with each other. Sci\ART, Kettlewell, House
of Colour, and various independent analysts publish different hex values for the same season
name. Averaging them produces incoherent data that no amount of good code can rescue.

**Decision.** Pick **one** authority for palette data, cite it in the data file, and stay
consistent. The palette file records its source.

**Rejected.** Merging or averaging multiple sources (incoherent); letting the palette accumulate
colours from whatever tutorial was open at the time.

**Consequences.** Someone following a different system will sometimes disagree with a verdict,
and that is the correct outcome — better one defensible palette than an average of several.
The same problem will recur for Kibbe, where community interpretations diverge sharply from the
original source; frame Kibbe output as *garment line compatibility* rather than as a
pronouncement about someone's type.

---

## D-17 — Vision provider behind an interface, mock by default

**Status:** Accepted

**Context.** The Kibbe lens needs a vision model. That means an API key, per-image cost, network
failure, and malformed model output.

**Decision.** The provider sits behind an interface with two implementations. The **mock is the
default** in development and in CI; the real provider activates only when an API key is present
in the environment. Model output is schema-validated, with a defined fallback when the model
fails, times out, or returns something unparseable.

**Rejected.** Calling the real provider from tests (costs money, needs a key to develop, makes
CI flaky and non-deterministic); trusting model output without schema validation.

**Consequences.** The whole Kibbe path stays testable end-to-end with no key and no spend. The
server route also needs rate limiting, since each call costs real money. A failed remote lens
must degrade to showing the colour lens result alone rather than failing the page.

---

## D-18 — Evaluate one garment at a time

**Status:** Accepted

**Context.** Whole-outfit analysis is wanted eventually. It is a materially harder problem:
multiple garments to segment, plus the question of how colours interact with each other.

**Decision.** One garment per evaluation in v1. Where a photo contains several, tap-to-pick
(`D-11`) resolves which one is meant.

**Rejected.** Outfit analysis in v1; silently guessing the dominant garment with no way to
correct it.

**Consequences.** Parked in `BACKLOG.md`. The lens interface should not assume a single garment
so hard that outfits require redesigning it.

---

## D-19 — One logical change per commit, tests included

**Status:** Accepted

**Context.** Shannon asked for this directly: small commits, each an atomic logical change, with
tests in the same commit as the logic they cover.

**Decision.** As stated. The only commits without tests are ones containing no logic:
scaffolding, config, docs. Data files still get validation tests — the palette data, for
instance, is tested for valid hex values, all seasons present, no duplicate colours, and
coherent axis ranges.

**Rejected.** Tests in a follow-up commit (they get skipped, or they get written to match
whatever the code happens to do); large batched commits.

**Consequences.** Every commit is independently green in CI, which means `git bisect` actually
works. For a project with a long tail of subtle colour-accuracy bugs, that is worth a great deal.

---

## D-20 — Prefer an executable test over a written note

**Status:** Accepted

**Context.** A corollary of `D-14`, agreed explicitly in the design conversation.

**Decision.** When something learned can be expressed as a test, write the test rather than
writing it down. Discovering that the pipeline mishandles a particular photo should produce a
fixture, not a paragraph.

**Rejected.** Documenting known-bad inputs in prose as the primary record.

**Consequences.** A stale doc lies quietly; a stale test fails loudly. `DEAD-ENDS.md` is
therefore reserved for things that genuinely cannot be a test — approaches abandoned, ideas that
did not pan out, reasoning that would otherwise be repeated.

---

## D-21 — No dark mode

**Status:** Accepted. Established 21 Sep 2026 during Phase 0.

**Context.** The Next scaffold ships a `prefers-color-scheme` dark variant by default, so this
had to be either kept or deliberately removed.

**Decision.** Removed. The app is light-only, on a warm near-neutral background, and the chrome
stays desaturated so the garment's colours are the only saturated thing on screen.

**Rejected.** Honouring `prefers-color-scheme`, and offering a manual toggle.

**Consequences.** The reason is perceptual rather than stylistic: a colour appears different
depending on what surrounds it (simultaneous contrast), so the same swatch shown on a dark
background reads as lighter and more saturated than on a light one. An app whose entire purpose
is judging whether a colour is too warm, too dark, or too bright cannot let its own theme shift
that judgement. A dark mode would need the evaluation surface held light regardless, at which
point it is a worse version of not having one.

This is the kind of decision a future session would otherwise "fix" as an oversight. It is not an
oversight. If dark mode is ever revisited, the swatch comparison and meter areas must stay on a
fixed light surface.

---

## D-22 — Code lives on GitHub; the workflow stays on Cursor

**Status:** Accepted. Established 5 Dec 2026. Supersedes the 23 Sep 2026 conclusion (journal) that
there was "no reason to mirror to GitHub at all".

**Context.** The repository was created on Cursor Origin (`shannon-goad/hueristic`) and linked to
Vercel through `cursor-origin`. On 5 Dec 2026 a move off Cursor to Gemini was planned, which
needed the code somewhere tool-neutral. The repository was pushed to GitHub with full history.
Then the Gemini move was called off: the project stays on Cursor, with Claude.

**Decision.** `github.com/poncho-boy/hueristic` is the canonical repository and `main` is the
branch that deploys. CI is GitHub Actions (`.github/workflows/ci.yml`). Agent work continues in
Cursor. `GEMINI.md` stays as a thin pointer to `AGENTS.md`, like `CLAUDE.md`, because it costs
nothing and keeps the repository harness-neutral (`D-14`).

**Rejected.** *Moving back to Origin* now that Cursor is staying: GitHub Actions only runs on
GitHub, it is where CI has already passed, and GitHub-connected tools can see it. *Keeping both
as live remotes*: two sources of truth drift. *Deleting `GEMINI.md`*: no benefit, and it would
have to be re-added if the harness ever changes.

**Consequences.** The old Origin repository is now unused; whether to archive or delete it is
Shannon's call (`BACKLOG.md` `S8`). The GitHub repository is public, so the licence (`S6`)
matters now rather than later.

---

## D-23 — Visual baselines come only from CI's pinned Playwright image

**Status:** Accepted. Established 5 Dec 2026.

**Context.** Screenshot diffs fail on font rasterisation alone when the machine that renders the
baseline differs from the one that checks it. CI's e2e job runs in
`mcr.microsoft.com/playwright:v1.63.0-noble`.

**Decision.** Baselines in `tests/e2e/visual.spec.ts-snapshots/` are generated inside that exact
image, with Docker, using the command in `tests/e2e/visual.spec.ts`. `npm run test:visual` is
expected to fail on any other machine, a laptop or a bare agent VM included. That is not a bug.

**Rejected.** *Regenerating on whatever machine the test fails on*: makes CI permanently red.
*Raising the diff tolerance until host and container agree*: hides the layout regressions the
check exists to catch. *Downloading baselines from a CI run's artifacts*: works, but is slower
and needs a throwaway commit. A local container is the same environment with a faster loop.

**Consequences.** Bumping `@playwright/test` means bumping the CI image tag and regenerating the
baselines in the new image, in the same commit. Any intentional visual change to a snapshotted
page also regenerates them in the container.
