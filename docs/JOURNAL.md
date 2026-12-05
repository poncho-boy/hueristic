# Journal

Newest entry first. Written for a human to read, not as machine notes — Shannon reads these.

Every session adds an entry, in the same commit as the last change of that session. Keep the
**state of the world** block below current; it should be enough on its own to orient someone who
reads nothing else.

---

## State of the world

**Updated:** 5 Dec 2026

- **Phase:** Phase 1 done and **deployed**. Live at `hueristic-poncho-boy.vercel.app`, still
  behind Vercel Authentication (re-verified 5 Dec: the URL answers with a 302 to Vercel's SSO
  login). On a clean `npm ci`: typecheck and lint pass, 59 unit tests and 26 Playwright E2E/a11y
  tests pass. CI now also runs 2 visual-regression snapshots (`D-23`).
- **Workflow:** staying on Cursor with Claude. The planned move to Gemini is **not happening**
  (`D-22`). `GEMINI.md` stays as a pointer; `docs/HANDOFF.md` has been deleted.
- **Repository:** GitHub, `poncho-boy/hueristic`, **public**, no licence yet. CI's first run there
  passed ([run 47466954334](https://github.com/poncho-boy/hueristic/actions/runs/47466954334),
  commit `ca2dffb`). The old Origin repo `shannon-goad/hueristic` still exists, unused.
- **Deployment:** Vercel project `hueristic` on team `poncho-boy`, deploying from GitHub `main`
  (verified: `vercel[bot]` created Production deployments for `2032efb` and `c00df62`). The
  Settings → Git page itself is unverified (`HOSTING.md`).
- **Next action (code):** Phase 2 — image intake and the EXIF-stripping sanitiser. The plan is
  written but lives outside the repo, in the Cursor Project store at
  `plans/phase-2-image-intake.plan.md`. It has four questions for Shannon to answer before the UI
  work starts.
- **Open on Shannon:** `S6` (licence, more pressing now the repo is public), `S3` (disable Vercel
  Authentication, then point `shannongoad.com` DNS — keeping the Mailgun `MX`/`TXT` records
  untouched), `S8` (archive or delete the Origin repo), and later `S4`/`S5` (Phase 7 photos and
  thresholds).
- **One dead end recorded:** the radio-group season picker (`docs/DEAD-ENDS.md`). Read it before
  touching `src/components/season-picker.tsx`.

---

## 5 Dec 2026 — On GitHub for real, staying on Cursor, and screenshots in CI

The Gemini move is off. The project stays on Cursor with Claude, and the one lasting result of
the migration is the part worth keeping: the code is on GitHub now. So this session tidied up
after a migration that was half done and then called off, and finished the one Phase 0 item that
had been waiting on GitHub all along.

**Everything still passes on a clean machine, after one environment fix.** `npm ci`, typecheck,
lint and all 59 unit tests passed first time. The end-to-end suite failed at first, but only
because this VM had no Playwright browser installed. `npx playwright install --with-deps
chromium` fixed that, and all 26 tests passed. That command is now in the command tables of
`AGENTS.md` and `README.md`. It was buried in `HANDOFF.md` before.

**I checked the move to GitHub rather than taking it on trust.** CI's first ever run, run
47466954334 on `ca2dffb`, passed both jobs. The GitHub copy has the full history: the old Origin
repo's `main` is the same commit. Two things surprised me. The GitHub repo is **public**, and it
has **no licence**, which means "all rights reserved" by default. That makes the licence question
(`S6`) more pressing than "later". I left both alone, since they are Shannon's calls.

**The Vercel link went from unverified to verified during the session**, which is a nice example
of why "unverified" is worth writing down. I could not read Vercel's Git settings: the Vercel tool
needs an interactive login. `ca2dffb` carried no Vercel status at all. So I marked the GitHub link
unverified and pushed my first commit. Shortly after, `vercel[bot]` had created a successful
Production deployment for it on GitHub. So Vercel deploys from GitHub, proven by behaviour. The
settings page itself is still unseen.

**`docs/HANDOFF.md` is gone.** It was a briefing for a migration that is no longer happening.
What was still true moved to `HOSTING.md`, the command tables, and a new backlog item for the 16
`npm audit` advisories (37). `GEMINI.md` stays as a pointer, like `CLAUDE.md`. `D-22` records why
the code is on GitHub but the workflow is on Cursor, so neither question gets reopened by
accident. It also supersedes my September claim that there was "no reason to mirror to GitHub".

**New response rules in `AGENTS.md`:** lead with the outcome, verify and cite or say
"unverified", prove changes with output, and end with a bolded "Needs your judgment" list. One
tension worth naming: `WORKING-AGREEMENT.md` says "completeness beats brevity", and the new first
rule says brevity. I read them as compatible: be complete about what matters, cut the preamble.
But it is Shannon's preference to settle, so I did not edit the working agreement.

**Visual regression is finally in CI** (backlog item 8, open since Phase 0). The blocker was always
"no Docker to reproduce CI's container". This VM allowed installing Docker, so I rendered the
baselines inside the exact pinned image CI uses. They passed three runs in a row there, then
passed on GitHub: run 47544464159, 26 end-to-end and 2 visual tests. One small trap avoided:
Playwright's HTML reporter empties its folder on every run, so a second Playwright step would
have silently erased the end-to-end report. The visual step now reports into a subfolder. `D-23`
records that baselines come only from that image, and that a local failure of `test:visual` is
expected.

**Phase 2 is planned, not started.** The plan proposes pure, unit-tested modules (file type from
bytes, an EXIF reader, size maths), a sanitiser that strips metadata by redrawing through a canvas,
and one `intake()` function that all four input methods call. Four calls are Shannon's: the size
cap, a separate camera button, what to do with HEIC files, and what the screen says after a photo
is taken in, before scoring exists.

No dead ends this session.

---

## 5 Dec 2026 — Handoff audit for migrating off Cursor to Gemini

Shannon is moving this whole workflow off Cursor and onto Gemini. This is literally the test
case the `docs/` memory architecture (`D-14`) was designed for on day one — plain markdown,
versioned with the code, surviving a harness and model switch intact.

I audited the whole repository, ran a clean `npm ci` with typecheck, lint, and unit tests (all
59 green), and re-checked the live deployment and DNS rather than relying on September's notes.

**Good news first: the application code has zero Cursor lock-in.** Nothing in `src/`, `tests/`,
or `package.json` depends on Cursor at all.

**The real migration work is in hosting and git plumbing, not code.** Three things are still
coupled to Cursor and will bite if overlooked:

1. **The repository lives on Cursor Origin (`shannon-goad/hueristic`), not GitHub.**
   `github.com/poncho-boy/hueristic` still does not exist. Leaving it on Origin keeps the workflow
   dependent on Cursor's `origin` CLI and credentials, and external GitHub-connected tools cannot
   see it.
2. **Vercel is linked to `cursor-origin`, not GitHub.** Once the repo is pushed to GitHub with
   full history, Vercel's Git setting on project `hueristic` needs to be disconnected from
   `cursor-origin` and connected to `poncho-boy/hueristic` so commits keep auto-deploying.
3. **GitHub Actions CI (`.github/workflows/ci.yml`) has never actually run.** It was written in
   Phase 0 assuming GitHub, before the repo landed on Origin. The first push to GitHub will be
   its first real execution, and that is also when visual-regression baselines (`BACKLOG.md` #8)
   can finally be generated from CI's Playwright container.

**Two small doc drifts caught and fixed during the audit.** `README.md` still claimed Phase 0
complete (no product logic), and `AGENTS.md` still said "deployed nowhere yet". Both are now
current. Also added `GEMINI.md` at the repo root — a thin pointer to `AGENTS.md` matching
`CLAUDE.md` — and wrote `docs/HANDOFF.md` as a one-time briefing for both Shannon and the
incoming Gemini agent.

**Confirmed unchanged since September:** Vercel Authentication is still enabled on the live
deployment (redirecting visitors to Vercel Login), and `shannongoad.com` DNS is still untouched
(empty apex, `www` pointing at dead `ghs.googlehosted.com`, live Mailgun `MX`/`TXT` records
intact). Also noticed `npm audit` now flags vulnerabilities in the September lockfile — noted
for a dedicated dependency-update commit once the new workflow is running.

**Next.** Shannon moves the repo to GitHub and reconnects Vercel (`S7`), then Gemini picks up
Phase 2: image intake and the EXIF-stripping sanitiser.

---

## 23 Sep 2026 — Deployed, with a gate in front of it

The app is on Vercel and deploying on every push to `main`. Build took about thirty seconds and
Next.js was detected without configuration.

**The interesting wrinkle is where the repository lives.** It was created on Cursor Origin
rather than GitHub, and Vercel's "Import Git Repository" list only reads from GitHub, GitLab,
and Bitbucket — so the repo simply never appears there. Shannon went looking for it and waited,
which is the natural thing to do and would never have worked. The link is made a different way
entirely, through Cursor's Publish flow or `create_git_project` with `provider: cursor-origin`,
and the result is an ordinary Vercel project with ordinary deploy-on-push.

I had told her earlier that skipping GitHub meant losing deploy-on-push and that a GitHub mirror
might eventually be needed. That was wrong twice over, and it is worth recording so the idea
does not come back: Origin links to Vercel natively and auto-deploys, so **there is no reason to
mirror to GitHub at all.**

Also worth noting, since the documented restriction says otherwise: linking an Origin repository
from a **Hobby** Vercel team worked. That restriction applies to Cursor *team* accounts, not
personal ones.

**The deployment is gated.** New projects inherit the team's default protection, which here is
Vercel Authentication, so anyone not logged into Shannon's Vercel account gets a login page
instead of the site. The app itself is fine — I fetched it through the gate and the markup is
exactly right — but this has to be turned off before DNS points at the domain, or visitors to
`shannongoad.com` will land on a Vercel login screen. Left it as her call rather than changing a
protection setting unasked; it is one call either way and it is written up in `HOSTING.md`.

**No code this session.** Phase 2 is next.

---

## 21 Sep 2026 — Phase 1: you can tell it your season, and it remembers

The app now does something. First visit asks which of the four seasons you are, with the axes
spelled out on each card; after that the header carries your season and the picker is one tap
away. No account, nothing on a server, and the season never appears in the URL — a link you send
someone carries nothing about you.

Three things went wrong in instructive ways, and all three were worth the time.

**The storage test found a bug that would have made the app unusable for some people.** I wrote
a test for local storage throwing — Safari in private mode and blocked site data both raise on
access rather than returning null — expecting to confirm it degraded gracefully. It did not. The
store derived its state from storage on every read, so when the write failed the state reverted
immediately: you would tap Autumn and watch nothing happen, forever. Not "forgetful", *broken*.
The fix is to hold the session's profile in memory, seeded from storage, so a failed write
degrades to "we will not remember you next visit" — which is the right cost.

**The accessibility test killed my picker design.** I built it as a native radio group, which is
the textbook control for choosing one of four and gives arrow-key navigation for free. It is
unusable by keyboard here, and the reason is interesting: choosing a season immediately advances
past the picker, so the *first* arrow press commits a season and closes the view. A keyboard
user can never browse the options. Invisible to a pointer user, and invisible to axe too, since
the markup is perfectly valid — it took an end-to-end test that actually pressed a key.

The underlying mistake was a mismatch between the control and the interaction. Radios model a
pending value inside a form, where moving the selection is free and submitting is the
commitment. Here the selection *is* the commitment. That is a button. It is written up properly
in `DEAD-ENDS.md`, including the condition that would make radios right again.

**Looking at the running app found what the tests could not.** The suite was fully green while
the dev server was quietly serving a page that never hydrated — it was rejecting requests with a
bare-IP host, so client JavaScript never loaded and the picker never appeared. End-to-end tests
run against the production build, so they never saw it. Worth remembering: a green suite says
the thing it tests works, not that the thing you are looking at works.

That same look turned up a real flash of the wrong screen. The server was rendering the main
view and the client was flipping to the picker on first visit. Whether to show the picker
depends on local storage, which the server cannot see, so it now renders a quiet placeholder and
commits to neither.

**Still no shadcn.** Phase 0 deferred it to Phase 1, and Phase 1 did not need it — the picker is
four buttons and the platform does the rest. Rather than install it on schedule, I have written
down where its value actually begins: the first overlay that needs focus management, which is
the consent modal in Phase 8 or a region editor in Phase 6. Two deferrals is the point at which
it stops being a delay and becomes a decision, so it is worth saying out loud.

**Next.** Phase 2: image intake, and the sanitiser that strips EXIF before anything else touches
the file.

---

## 21 Sep 2026 — Phase 0: the app runs

Eight commits, and there is now something to look at. Next 16 with React 19 and Tailwind 4, a
landing page at `/`, the app shell at `/hueristic`, unit and end-to-end harnesses, accessibility
checks, and CI. Everything green.

**The accessibility harness earned its place in the first five minutes.** I added axe checks
expecting them to pass trivially on a page with about forty words on it. They failed: the faint
grey I had picked for secondary text was 2.84:1 against the paper background, where 4.5:1 is
required. Chasing that turned up a second one the scan could not have caught — the accent colour
used on link hover was 4.43:1, failing by a hair, and only visible in a state axe never enters.

This matters more here than it would elsewhere. `D-13` cut the explanatory sentences from the
result card, which means the labels on the three axis meters carry the *entire* explanation of a
verdict. Illegible labels would make the verdict unreadable. So the fix ships with a test that
parses `globals.css` directly and asserts contrast for every text token against every
background — reading the real stylesheet rather than a copy, so it cannot drift from what ships.
A good example of `D-20`: that constraint could have been a note in a style guide that nobody
reads, and instead it fails the build.

**Two judgement calls worth flagging**, both deferrals rather than additions.

I did not initialise shadcn/ui, even though Phase 0 listed it. `shadcn init` rewrites
`globals.css` with its own token set, which would collide with the warm palette and the contrast
test I had just written — and nothing needs a shadcn primitive yet. Better to initialise it in
Phase 1, when the season picker genuinely wants a Dialog or Select, and reconcile the two theme
systems deliberately instead of by overwrite.

I also left visual regression out of CI. The tests are written and runnable, but screenshot
baselines have to be generated in the same environment that checks them, and there is no Docker
in this box to reproduce CI's pinned Playwright container. Committing baselines rendered here
would have produced a permanently red build, which is worse than not having the check. The fix
is straightforward — generate them from a CI run, commit, then add the step — and it is written
down in `BACKLOG.md` item 8. The performance budget is deferred for a plainer reason: there is no
scoring pipeline yet, and a budget measuring nothing is theatre.

**Surprises from the tooling.** Next 16 appends its own block to `AGENTS.md` on every `next dev`.
It appends rather than overwrites, so the curated file survived, and the content is actually
relevant to a repo that expects many agent sessions — so it is committed rather than disabled.
Separately, `tsc --noEmit` fails on a clean checkout because Next 16 generates route types during
the build, so `typecheck` runs `next typegen` first.

**A design note that became a decision.** The scaffold ships a dark mode by default and I removed
it, which needed recording as `D-21` because it otherwise looks like an oversight a future
session would helpfully "fix". A colour appears different depending on what surrounds it, so an
app whose whole job is judging whether a colour is too warm or too bright cannot let its own
theme move that judgement.

**Next.** Phase 1: the profile object, local-storage persistence, and the season picker — the
first piece of this that a person can actually use.

---

## 21 Sep 2026 — Surveyed the real DNS, corrected the runbook

Short session, prompted by Shannon asking whether I could see her Squarespace DNS settings page.
I cannot — it is behind her account login. But the DNS itself is public, so I queried it directly
instead of guessing, and the actual state differs from what the runbook assumed in two ways that
matter.

**The runbook was about to give dangerous advice.** I had written "delete any parking or default
record", reasoning from the general case of an unused Squarespace domain. The domain carries live
`MX` records routing mail through **Mailgun**, plus a matching SPF `TXT` record. Following that
instruction literally would have broken email delivery. The runbook now names those records
explicitly and says to leave them alone. Worth remembering as a general lesson: a generic
"clear out the old records" instruction is unsafe on any domain you have not actually looked at.

**The apex is genuinely empty**, which matches what Shannon said — no `A` or `AAAA` at all, so
`shannongoad.com` does not resolve. Adding the Vercel `A` record is therefore purely additive
with nothing to remove first.

**`www` points at a dead Google page.** It CNAMEs to `ghs.googlehosted.com`, a leftover Google
Sites or Workspace configuration, and it currently returns a 404. So it is the one record being
replaced, and nothing of value is lost by replacing it.

Two smaller findings. The nameservers are still Google Cloud DNS, which is the normal end state
for a Google Domains registration migrated to Squarespace — the Squarespace panel is the right
place to edit and writes through to them. And there is no `CAA` record, which is good news by
absence: a restrictive one is a classic cause of certificate provisioning silently failing, and
there isn't one to trip over.

**No code again this session.** Eighteen days have passed with the repo untouched, which is worth
naming: Phase 0 was never actually blocked on Shannon. Scaffolding can land on the branch now and
move to the real repo when it exists. That is the recommendation going into the next session.

---

## 3 Sep 2026 — Design settled, scaffolding written, no code yet

Two days of design conversation, and no application code on purpose. Shannon asked for the
thinking to happen first, and it earned its keep: the plan changed direction twice in ways that
would have been expensive to discover mid-build.

**The reframe that shaped everything.** Colour season fit turns out to be genuinely computable.
A season is three axes — warm to cool, light to dark, bright to muted — plus a palette you can
write down as a list of colours, so scoring a garment is arithmetic rather than judgement. That
one fact cascades: no model needed for the core feature, so it runs on the device, so photos
never need to be uploaded, so the privacy story is a checkable claim rather than a promise. And
because it is arithmetic, the app can show its work instead of asking to be trusted.

**Shannon's sharpest question** was whether a white background gets averaged into the garment's
colour, and whether the same shirt on white and on black would score differently. The answer is
that nothing is averaged — we cluster, so a shirt on white produces a white cluster and a shirt
cluster, and the shirt's colour is untouched. The real problem is *selection*: deciding which
cluster is the garment. That is a much more tractable problem, and it now has four layers of
solution (`D-11`) and an automated invariance test that makes her question a literal assertion.

**The two direction changes.** She initially wanted the twelve-season system, then chose four
after we worked out that twelve-season boundaries are narrower than the colour accuracy of a
phone photograph — the extra precision would be spent on input we do not have. That turned out
to also mitigate her other worry, that the app would hedge too often: wider palettes mean more
garments land decisively. Then, at the end, she dropped GitHub Pages in favour of hosting the app
properly on Vercel, because Kibbe is coming soon and Pages cannot host a server route at all.
Starting on Pages would have meant migrating almost immediately.

**The thing I got usefully wrong.** I had argued against a 1–10 score and for yes/no/maybe;
Shannon pushed back that three bands would frustrate people and suggested a five-point scale.
Working through it surfaced something better than either position: there are two entirely
different reasons to hedge, and merging them is what makes an app feel evasive. "This garment is
marginal" is a fact about the garment and belongs on the scale. "I cannot tell what colour I am
looking at" is not a fact about the garment at all, and belongs in its own state with a way to
fix it — retake in daylight, or tap the garment. That is `D-04`, and it is probably the most
valuable thing to come out of the conversation.

**What went in today.** `AGENTS.md` as the map, with the invariants and the session protocol.
Twenty decision records covering everything settled, each with the alternatives rejected — that
rejected-options section is the whole point, because it is what stops a future session from
undoing something deliberate. A ten-phase plan with the tests that ship in each phase. A backlog
with parked ideas written up properly rather than as one-line reminders. The working agreement.
A narrative record of the conversation. And the hosting runbook.

**What I am unsure about.** Whether the Borderline band will be common enough to be annoying. I
think the meters rescue it — a hedge that tells you exactly which axis is marginal is still
actionable — but I genuinely do not know, and it is not worth arguing about, because Phase 7's
accuracy suite answers it with a number. Also unsure whether the flat five bands will read better
than a big yes/maybe/no with a lean underneath. That one is a taste call and it is Shannon's, once
there is a real card to look at.

**Next.** Phase 0: scaffold, CI, Vercel, and a live URL, so that everything after this is visible
to her as it lands rather than revealed at the end.
