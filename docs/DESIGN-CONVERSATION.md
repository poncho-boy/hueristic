# The design conversation

2–3 September 2026. A record of how the design was reached, written for whoever picks this up
without having been there.

`DECISIONS.md` has the terse, citable conclusions. This file has the reasoning, the options that
were considered and dropped, and Shannon's actual reactions — the things that explain *why* the
conclusions look the way they do. Read it once for context, then work from `DECISIONS.md`,
`PLAN.md`, and `BACKLOG.md`.

No code was written during any of it, at Shannon's explicit request. That was the right call: the
plan changed direction twice in ways that would have been expensive to discover mid-build.

---

## The starting idea

Shannon described an app usable on desktop or mobile, "very user-friendly and beautiful and easy
to navigate". One box in the middle of the screen where you drag, paste, or upload a photo of a
garment. Dropdowns at the top for personal-style systems — colour seasons first, Kibbe image IDs
later. You pick your aesthetic, drop in a photo, and get an evaluation of how well the item
conforms to it.

She named her own problem precisely: she struggles with knowing whether something fits *her
combination* of colour and Kibbe lines. That is the problem the product exists to solve, and it
is why the architecture treats a second evaluator as inevitable rather than hypothetical.

She also arrived with three worries, all of which turned out to be the right things to worry
about: whether the dropdowns belonged on the main page at all, how to surface a score without
making people feel judged, and user privacy.

## The reframe that shaped everything else

The first substantive observation was that colour season fit is **computable**. A season is
defined by three axes — hue from warm to cool, value from light to dark, chroma from bright to
muted — and each season has a palette that can be written down as a list of colours. So the
pipeline is: extract the garment's dominant colours, convert to a perceptual colour space, and
measure the distance to the palette along each axis.

That is arithmetic, not judgement, and it cascades into almost every other decision. No machine
learning model is needed for the core feature. So it runs in the browser. So photos never need to
leave the device. So the privacy claim is checkable rather than promised. So it is instant and
free. And because it is arithmetic, the app can *show its work* rather than asking to be trusted.

It also produces a rule worth keeping: if the colour maths is the source of truth for the verdict,
then any language layer can only ever explain it, never contradict it. An app where the number and
the words disagree is a failure mode we designed out rather than debugged later.

## Where the season selector lives

Shannon raised this herself — she suspected the dropdowns might belong in settings, reasoning that
you do not change your aesthetic every time you use the app.

Both obvious options have real flaws. Dropdowns on the main page put two decisions in front of the
single action that matters, re-ask a question whose answer almost never changes, and crowd the "one
box in the middle of the screen" that she wanted. But burying them in settings hides which season
is active, and a result shown under the *wrong* season is worse than no result at all.

The resolution was a **profile chip in the header**: first visit asks once, then the main page is
just the drop zone with a small pill showing the active season, tappable to change. The chip also
appears next to the verdict, so it is never ambiguous which lens produced an answer.

Two things were proposed alongside it and then deliberately cut. **Named profiles** ("Me", "Mom")
to handle showing a friend, and a **reverse mode** answering "which seasons does this garment
suit?" for people who do not know their own season. Shannon rejected both, and her reasoning was
better than the proposals: sharing is a genuine edge case, because if you are showing a friend on
your phone you will simply send them a link and they will use it themselves. And the question she
wants answered is "should I buy this?", not "what season is this garment?" Both are dropped, not
parked.

## Scoring, and how not to hurt people

The core principle: **score the garment, never the person.** The grammatical subject of every
user-facing sentence is the item. "This coral runs warmer than Autumn's range", never "coral
doesn't work on you." A palette-fit result should feel closer to a spell-checker than a critic.

Three surfaces were considered. A **1–10 score** is the weakest: it invites comparison between
items, implies precision the maths does not have, and a 6/10 is demoralising while carrying almost
no information. **Yes/no/maybe** is better, but "no" is a wall and "maybe" is a shrug. The initial
recommendation was three named bands where the lower two always name the single axis that misses,
which converts a verdict into a shopping instruction.

Shannon pushed back: she thought three bands would frustrate people, and proposed a strong/weak
maybe or a five-point scale. Working through that objection produced the most valuable insight of
the whole conversation.

**There are two completely different reasons to hedge, and merging them is what makes an app feel
evasive.** One is genuine borderline fit — the colour really does sit at the edge of the palette,
which is a fact about the garment and belongs on the scale. The other is low confidence in the
measurement — bad lighting, unreliable white balance, an ambiguous garment region — which is not a
fact about the garment at all. Rendering that as "leaning no" would be actively misleading. When
they are merged, the user cannot tell whether the app is saying "this shirt is marginal" or "I
don't know what I'm looking at."

So: a five-point scale for genuine fit, and a **separate state** for uncertainty that comes with a
fix — retake in daylight, or tap the garment. Paradoxically more satisfying than a hedge, because
it is a request rather than a shrug. That is `D-04`.

Shannon chose the flat five bands. She also chose to cut written feedback entirely for the MVP,
which raised a real question: with no words, how does "leaning no" tell you anything? The answer is
**three axis meters** — warm to cool, light to dark, bright to muted — each showing the season's
range as a band and the garment's position as a marker. You glance at it and see that it is outside
on the warm side. No sentences, more precise than a sentence, and it is what makes a Borderline
verdict actionable. Paired with swatch comparisons — the garment's extracted colours next to the
nearest palette colours — which carry no tone at all and let someone disagree with the machine
without feeling corrected.

Things ruled out on tone: percentages with decimals, letter grades, red X marks, and any
accumulating history that quietly builds a record of someone's bad purchases.

## The background question

Shannon's sharpest technical question, and she was right to ask it: if she pastes a screenshot from
a shopping site with a white background, does the white get averaged into the calculation? Would
the same shirt on white and on black give different answers? What about skin, if a model is wearing
it?

**Nothing is averaged.** Averaging pixels genuinely would be fatal — that is the naive approach —
but we cluster instead. A shirt on white produces one white cluster and one shirt cluster, and the
shirt's colour is entirely unaffected by the background's existence.

Which reframes the problem usefully: it is not contamination, it is **selection**. Which cluster is
the garment? That is far more tractable, and it got four layers (`D-11`), cheapest first: border
sampling with a corner flood fill, whose test is spatial rather than colour-based so it handles
white, black, and grey identically while correctly *keeping* a genuinely white shirt; skin
rejection; an on-device WASM segmentation model for the hard case of a garment on a person; and
tap-to-pick, which turned out to deserve promotion from fallback to first-class interaction,
because it also resolves *which* garment was meant in a photo containing several.

One requirement came out of this that matters as much as the algorithm: **the detected region is
always drawn on the image before a verdict is given.** Auto-detection with no visible region hides
a mistake until it has already produced a wrong answer.

And Shannon's question became an automated test rather than a claim — the invariance suite in
`PLAN.md` asserts that the same garment on five different backgrounds produces the same swatches.

## Privacy

Photographs of your own clothes, often taken in a bedroom mirror, are intimate. Because the colour
maths needs no server, the strong version of the promise is available honestly: nothing leaves the
device. Shannon confirmed she wants it that way, and that adding anything remote means revisiting
consent properly.

No accounts, ever, for the core flow — she was explicit that the app must be usable without
logging in. The profile lives in local storage.

Supporting requirements that get built before anything can upload: EXIF stripped, because
camera-roll photographs routinely carry GPS coordinates and this is the easiest privacy mistake to
make here; client-side downscaling; no retention; no image bytes in logs.

One honest caveat surfaced while researching hosting: the hosting provider logs visitor IP
addresses, as every website does. It does not touch the claim that photos stay local, but it
belongs in the privacy copy rather than being discovered later. Overclaiming would be worse than
the fact.

## No inference about people

Shannon stated this as a principle before it came up as a feature question: "i dont want to compute
things for people."

It was recorded as one broad decision rather than a rule per feature, so it never needs
re-arguing (`D-06`). Every user attribute is self-declared — colour season now, Kibbe image ID and
hair/eye/skin colouring later, all chosen by picking the closest of a set of swatches.

This is both kinder and more accurate. Asking beats inferring. It also disposes of the worst
version of the Kibbe feature: Kibbe is about line and proportion, which tempts you toward analysing
the wearer's body. Instead we judge only the **garment's** lines against a declared ID, which is a
well-posed problem and never says anything about the person in the photograph.

## Wearer colouring, decided early on purpose

Shannon wants hair and eye colour eventually, and asked to think about it now. Only one decision
was actually needed today, and it is cheap: **evaluators take a profile object, not a season**
(`D-08`). Writing `evaluate(garment, season)` would mean rewriting every call site later; the
object costs nothing now.

What it eventually unlocks is real — two people can both be Autumn while one carries high contrast
and the other is overwhelmed by it, so the garment's contrast relative to the wearer is a genuine
fourth meter.

## Testing, and how the agent remembers

Shannon asked for testing from the beginning, and for something more interesting: a recommendation
for how an agent would organise its own progress across many sessions, possibly different models
and harnesses, in a way visible to any agent that opens the repository.

The design principle proposed was that **the failure mode of agent memory is not forgetting, it is
mixing information that changes at different rates into one file** — which then either goes stale
or grows until it gets skimmed. Hence the split into `AGENTS.md` as a small stable map, `PLAN.md`,
`BACKLOG.md`, an append-only `DECISIONS.md`, a newest-first `JOURNAL.md`, `DEAD-ENDS.md`,
`WORKING-AGREEMENT.md`, and this file. Rejected: a single large `CONTEXT.md`; memory MCP servers
and vector stores, because they are invisible to Shannon, not reviewable in a diff, and do not
survive a change of harness; and GitHub Issues as the source of truth, because it splits truth
between the repo and a platform.

Shannon agreed, and said specifically that she is looking forward to reading the journal as a
human — so it is written as an update to a collaborator, not as machine notes.

Two disciplines came out of this that she endorsed. **Prefer a test over a doc**: if knowledge can
execute, write the test, because a stale doc lies quietly while a stale test fails loudly. And
**doc updates land in the same commit as the code**, because a follow-up commit is a commit that
gets skipped.

On commits, Shannon was emphatic and specific: "id rather do small commits with tests for each one
than rush and do a ton of work in one commit. each commit should be an atomic logic change with a
test." A side benefit worth having deliberately — every commit being independently green means
`git bisect` actually works, which for a project with a long tail of subtle colour-accuracy bugs is
worth a great deal.

She also asked how best to use AI on this project. The honest answer is that it is most useful for
the scaffolding, the palette data entry, the fiddly canvas and colour-space code, and generating
test fixtures — and least useful for the thing that determines whether the app is any good, which
is where the verdict thresholds sit. That needs her eyes on real garments. Which points at the
highest-leverage thing she can do: build a **ground-truth set of labelled photographs early**,
because it converts "does this feel right" into a number and lets the algorithm be iterated on in a
tight loop without re-checking every result by hand.

## Four seasons, not twelve

Shannon initially wanted four, then asked to do all twelve from the start if it was easy, then went
back to four after the trade-off was laid out.

The algorithm is identical either way — it is a bigger data file. But twelve-season boundaries are
**narrower than the colour accuracy of a phone photograph**: distinguishing True Summer from Soft
Summer is a smaller distance than the error a warm lightbulb introduces, so the extra precision is
spent on input we do not have. And sourcing twelve accurate palettes multiplies exposure to the
authority problem below.

It also turned out to mitigate her other worry. Four-season palettes are wide, so more garments
land decisively in or out — the twelve-season version is what generates a mushy middle. Her two
concerns pointed the same direction, which is why the decision was easy once that was visible.

Palette data is stored hierarchically, with the twelve nested inside the four, so revisiting this
is a data change rather than a rewrite.

## The palette authority problem

Worth flagging because it is the kind of thing that quietly ruins a data-driven product: colour
analysis tutorial sites **disagree with each other.** Sci\ART, Kettlewell, House of Colour, and
various independent analysts publish different hex values for the same season name. Mixing sources
produces incoherent data that no amount of good code can rescue.

So: pick one authority, cite it in the data file, stay consistent (`D-16`). Someone following a
different system will sometimes disagree with a verdict, and that is the correct outcome. The same
problem will recur for Kibbe, where community interpretations diverge sharply from the original
source.

## Naming

Shannon picked **Hueristic** immediately and enthusiastically. Also considered: *Drape*, which is
elegant and domain-authentic since a drape is the fabric swatch a colour analyst holds against your
face; *Undertone*, the most immediately legible to the target audience; and *Swatch*, *Palettable*,
*Colorwise*, *Tonal*.

The one cost, noted at the time: the deliberate misspelling means people will type "heuristic".
Parked as a possible redirect if the project ever gets traction.

## Hosting, twice

This changed direction and the history is worth keeping, because the first answer was correct for
the requirements as they stood.

Shannon owns `shannongoad.com`, bought long ago through Squarespace and later paid through Google
Domains — which means it is almost certainly back in a Squarespace account now, since Google
Domains was sold to Squarespace in 2023. Nothing is on it. She wanted the app at
`shannongoad.com/hueristic` and a blank hello-world page at the root, rather than a subdomain.

The first plan was GitHub Pages, and it fit surprisingly well: GitHub Pages does path-based hosting
natively, because a custom domain set on a user site is inherited by all project sites in that
account. A repo named `hueristic` would have served at `shannongoad.com/hueristic` with no proxy
and no rewrite layer. This was verified against GitHub's documentation rather than assumed.

Then Shannon decided she wants the app on its own hosting from the beginning, and that Kibbe is
coming soon. Kibbe is the deciding factor: it needs a vision model, which needs a server route,
which Pages cannot host at all. Starting on Pages would have meant migrating almost immediately.

The new plan is **one Next.js application on Vercel serving the whole domain** — landing page at
`/`, app at `/hueristic` (`D-15`). Beyond enabling the server route, this removes `basePath`
entirely, and with it the most common way subpath deploys break: assets that resolve in development
and 404 in production. It also gives a preview URL per commit, which directly serves the
show-her-the-work-early commitment.

## What building for Kibbe from the start actually changes

Shannon said she is sure she wants Kibbe soon, so it is worth being precise about what that costs
today. Four things, all cheap now and expensive later:

The **lens interface is async from the first commit**, even for the local colour lens, because
async is viral — retrofitting it touches every call site, component, and test. The **result card
renders a list** of lens results with a combined headline rather than one hardcoded verdict, taking
the *worse* of the lens verdicts, since perfect colour with wrong lines is not a buy. The **consent
primitive and the image sanitiser** are built and tested before anything uploads, because
retrofitted consent is how apps end up with accidental uploads. And the **vision provider sits
behind an interface with a mock as the default**, so development and CI never need an API key or
spend money.

One interaction to watch: two lenses combining to the worse verdict will push more items toward the
low end, which runs against Shannon's concern about hedging. Worth measuring when Kibbe lands.

## Risks named during the conversation

The one that matters most: **the photograph is the accuracy ceiling, not the algorithm.** Lighting
and white balance dominate, and worse, retailers colour-correct product photographs — so a shopping
screenshot may not be the colour of the garment that arrives. The app honestly answers "does this
colour, *as photographed*, fit your palette", and that framing needs to survive into the UI copy.

Also named: Borderline may be common and an app that shrugs is unsatisfying, which Phase 7 answers
with a number rather than an argument. Shopping screenshots contain page chrome, price text, and
neighbouring thumbnails, and are probably the most common real input. Camel and beige garments can
be misread as skin. The segmentation model is tens of megabytes on mobile data. And we deliberately
ignore the wearer's own colouring, so a real analyst would sometimes disagree — accepted, but it
means the app answers a narrower question than a consultation would.

Shannon also asked directly about concerns regarding *how the agent works*. Those were: no memory
between sessions, which is what this whole `docs/` structure exists to address, and which only works
with discipline about writing to it; threshold tuning genuinely needs her judgement, so the harness
must make correcting a verdict trivial for her; the agent cannot see whether the result card *feels*
kind rather than clinical, so previews need to go in front of her early; and the standing failure
mode of building more than was asked for, which is what the explicit non-goals list in `PLAN.md` is
for.
