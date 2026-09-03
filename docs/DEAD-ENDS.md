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

*Empty. Nothing has been built yet, so nothing has failed yet.*

Two decisions in `DECISIONS.md` were reached by reasoning rather than by trying and failing, and
so are recorded there rather than here: averaging pixels instead of clustering them (`D-11`), and
unseeded k-means initialisation (`D-10`). Both would have failed; neither was actually attempted.
