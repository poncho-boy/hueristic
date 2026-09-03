# Working agreement

How Shannon wants this project worked on. Gathered from the design conversation
(see `DESIGN-CONVERSATION.md`) and meant to be added to over time.

This file exists because none of it survives between sessions otherwise. If Shannon
expresses a preference about *how* to work — as opposed to *what* to build — it belongs
here, not buried in a journal entry.

---

## Talk before building

Shannon explicitly asked for a design conversation before any code, and it was worth it:
the whole architecture changed twice during it (twelve seasons to four, GitHub Pages to
standalone hosting). Default to discussing a non-trivial change before implementing it.

She is comfortable going deep on design questions and gives detailed, decisive feedback.
Present real options with real trade-offs rather than a single recommendation, and say
which one you'd pick and why.

## Be direct, and disagree out loud

Shannon has asked more than once for concerns and risks up front, including concerns about
how *you* work. She responds well to being told a plan has a flaw. Do not soften an
assessment to be agreeable, and do not present a decision as settled when it is actually a
guess.

If something is genuinely uncertain, say it is uncertain and say what would resolve it.
Several times in the design conversation the right answer was "we should measure that
rather than argue about it" — that is a good answer, use it.

## Small commits, tests included

> "id rather do small commits with tests for each one than rush and do a ton of work in one
> commit. each commit should be an atomic logic change with a test."

This is a hard rule. See `D-19`. One logical change per commit, tests in the same commit as
the logic they cover. Not a follow-up commit — the same one.

The only commits without tests are ones with no logic in them: scaffolding, config, and
docs. Even data files get validation tests.

## Don't over-build

Stated failure mode, acknowledged in the conversation: building more than was asked for.
`PLAN.md` has an explicit **non-goals** section for exactly this reason. Read it. If a task
seems to require going beyond it, that is a conversation, not a decision you make alone.

Adding a feature that Shannon parked in `BACKLOG.md` under "later" without being asked is
the specific thing to avoid.

## Show her the work early

Shannon can't evaluate whether the app *feels* right from a description, and the tone of
this product is the whole product. Get a preview link in front of her as soon as there is
anything to look at, and keep doing it — do not build for a long stretch and then reveal it.

Taste calls are hers. In particular: where the verdict band thresholds fall, and whether
the result card reads as kind rather than clinical.

## The journal is for a human

> "i love the idea of the journal.md because i am excited as a human to read your updates."

`JOURNAL.md` is not machine notes. Write it as an update to a collaborator who stepped away:
what you did, what surprised you, what you are unsure about, what is next. Complete
sentences. It is fine for it to be interesting.

## Threshold tuning needs her, not you

The colour maths can be made correct without her. Where the five verdict bands fall cannot —
that is a judgement call about real garments she has opinions about. Build the accuracy
harness so that correcting a verdict is trivial for her, and expect to hand that decision
over rather than guessing.

## Communication style

Lead with the outcome, then the reasoning. Prose over fragments. Spell out technical terms
rather than compressing into arrows and abbreviations. She reads carefully and asks good
follow-up questions, so completeness beats brevity — but never padding.

## Things she has said she does not want

- No accounts or login, ever, for the core flow.
- No computing things about people. She was emphatic: "i dont want to compute things for
  people." Everything self-declared.
- No written prose feedback in the MVP. The meters and swatches carry the explanation.
- No sharing or send-to-a-friend feature. She reasoned that people will just send a link.
- No jewellery/metals in v1, though she agrees it's easy. Parked deliberately.
