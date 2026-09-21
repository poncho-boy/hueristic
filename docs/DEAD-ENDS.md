# Dead ends

Things that were tried and did not work, and why. **Read this before attempting anything
clever.** Without it, every new session confidently re-attempts the approach that already
failed.

This is the highest-value file in `docs/` and the one most likely to be skipped. Append to it
in the same commit as the work, per `AGENTS.md`.

## What belongs here

- An approach that was implemented and abandoned, and the reason.
- A library or model evaluated and rejected, with the measurement that killed it.
- A design that seemed obviously right and turned out not to be.
- A bug whose obvious fix does not work, with an explanation of why.

## What does not belong here

Anything expressible as a test. Per `D-20`, if the knowledge can execute, write the test
instead — a stale doc lies quietly, a stale test fails loudly. Discovering that the pipeline
mishandles a particular photograph should produce a fixture, not a paragraph.

## Format

```
## YYYY-MM-DD — Short description of what was tried

**Tried:** what was actually implemented or evaluated.
**Result:** what happened, with numbers where there are numbers.
**Why it failed:** the underlying reason, not just the symptom.
**Do not retry unless:** the condition that would make it worth another look.
```

That last field matters. Most dead ends are dead because of a specific constraint, and
constraints change — a model that was too large in 2026 may be fine later. Saying what would
change the answer is more useful than a flat "no".

---

## Entries

## 2026-09-21 — A radio group for the season picker

**Tried:** the season picker as a native `<fieldset>` radio group — visually hidden inputs with
the cards as their labels — committing the choice on `change`. This is the textbook control for
picking one of four, and it gives grouping, arrow-key navigation, and correct screen-reader
announcement for free.

**Result:** unusable by keyboard. Choosing a season immediately advances past the picker, so a
keyboard user's *first* arrow press committed a season and closed the view. They could never
browse the four options. An end-to-end accessibility test caught it; it is invisible to a
pointer user, and it would have been invisible to axe too, since the markup is perfectly valid.

**Why it failed:** a mismatch between control semantics and what the interaction actually is.
Radios model a pending value inside a form, where selection is cheap and submission is the
commitment. Here selection *is* the commitment and it changes what is on screen — which is a
button. Auto-committing radios inherit arrow-key navigation, and arrow-key navigation assumes
moving the selection is free.

**Do not retry unless** the picker stops advancing on selection — for example if an explicit
"Use this season" confirm step is added. Radios become correct again the moment there is a
separate commit action. Buttons with `aria-current` were chosen instead because they keep the
keyboard path identical to the pointer path with no extra step.

**Side note for testing:** visually hidden inputs also break Playwright's `check()`, which
refuses to act on them. Clicking the label is the better test regardless, since it proves the
whole card is the hit target — which matters most on a phone.

---

Two decisions in `DECISIONS.md` were reached by reasoning rather than by trying and failing, and
so are recorded there rather than here: averaging pixels instead of clustering them (`D-11`), and
unseeded k-means initialisation (`D-10`). Both would have failed; neither was actually attempted.
