# Journal

Newest entry first. Written for a human to read, not as machine notes — Shannon reads these.

Every session adds an entry, in the same commit as the last change of that session. Keep the
**state of the world** block below current; it should be enough on its own to orient someone who
reads nothing else.

---

## State of the world

**Updated:** 21 Sep 2026 (second entry of the day)

- **Phase:** Phase 0 done bar two items. The app runs: Next 16, landing page at `/`, shell at
  `/hueristic`, unit and E2E harnesses, axe checks, CI. No product logic yet.
- **Next action:** Phase 1 — the profile object, local-storage persistence, and the season
  picker. Initialise shadcn/ui at the same time, since that is when the first Dialog or Select
  is actually needed.
- **Outstanding in Phase 0:** Vercel connection (needs Shannon), and visual-regression baselines
  (need generating from CI's container). Both noted in `BACKLOG.md` items 6 and 8.
- **Blocked on Shannon:** creating `github.com/poncho-boy/hueristic`, connecting Vercel, DNS.
  `BACKLOG.md` items S2 and S3. The GitHub account is `poncho-boy` (S1, done). None of this
  blocks Phase 1.
- **DNS is surveyed but untouched.** Current-state table in `HOSTING.md`. The important finding:
  the domain carries live Mailgun email records that must not be disturbed.
- **Nothing has been tried and failed yet.** `DEAD-ENDS.md` is empty.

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
