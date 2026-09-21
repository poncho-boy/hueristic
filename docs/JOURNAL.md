# Journal

Newest entry first. Written for a human to read, not as machine notes — Shannon reads these.

Every session adds an entry, in the same commit as the last change of that session. Keep the
**state of the world** block below current; it should be enough on its own to orient someone who
reads nothing else.

---

## State of the world

**Updated:** 21 Sep 2026

- **Phase:** pre-Phase-0. Planning and memory artifacts only. No application code, no build,
  no tests, nothing deployed. Unchanged since 3 Sep.
- **Next action:** Phase 0 in `PLAN.md` — scaffold the Next app, wire up CI, get a landing page
  and app shell live. **This is not blocked**; see below.
- **Blocked on Shannon:** her exact GitHub username, creating the `hueristic` repo, connecting
  Vercel, and the DNS records. `BACKLOG.md` items S1 to S3. None of it blocks scaffolding —
  that work can land on the branch now and be pushed to the repo when it exists.
- **DNS is surveyed but untouched.** See the current-state table in `HOSTING.md`. The important
  finding: the domain carries live Mailgun email records that must not be disturbed.
- **Nothing has been tried and failed yet.** `DEAD-ENDS.md` is empty.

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
