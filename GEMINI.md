See [AGENTS.md](./AGENTS.md). It is the single source of truth for how to work in this
repository, and it points to everything else. Do not duplicate guidance here.

At the start of every session, read:

- `AGENTS.md` (invariants, session protocol, commands, vocabulary)
- `docs/JOURNAL.md` (the top entry and State of the world)
- `docs/BACKLOG.md` (what is left to do)
- `docs/WORKING-AGREEMENT.md` (how Shannon wants to collaborate)

If this is the first session after migrating off Cursor, read `docs/HANDOFF.md` too.

Two rules that get violated most often, repeated here so they are hard to miss:

- **Tests ship in the same commit as the logic they test.** One commit, one logical change (`D-19`).
- **End every session by updating `docs/JOURNAL.md`, `docs/BACKLOG.md`, and (if applicable)
  `docs/DEAD-ENDS.md` and `docs/DECISIONS.md` — in the same commit as your last change.**
