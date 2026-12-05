# Handoff notes — migrating from Cursor to Gemini

**Snapshot date:** 5 Dec 2026

This is a point-in-time briefing for picking up Hueristic in a Gemini workflow after moving off
Cursor. Once the new workflow is running, **`docs/JOURNAL.md`**, **`docs/BACKLOG.md`**, and
**`docs/DECISIONS.md`** remain the live sources of truth (`D-14`). Do not treat this file as a
parallel status doc that has to be maintained forever.

---

## 1. Where the project stands

- **Phases 0 and 1 are complete** (26 commits before this handoff). Phases 2 through 9 have not
  started.
- **What the app does today:**
  - `/` (`src/app/page.tsx`) — near-blank personal landing page for Shannon Goad linking to
    `/hueristic`.
  - `/hueristic` (`src/app/hueristic/page.tsx` → `src/components/hueristic-app.tsx`) — first-run
    four-season picker (`src/components/season-picker.tsx`), local-storage persistence with an
    in-memory session fallback (`src/lib/profile.ts`, `src/lib/profile-store.ts`), and an
    always-visible header chip (`src/components/profile-chip.tsx`). The drop zone is still an
    honest placeholder.
  - Light-only warm-neutral palette (`src/app/globals.css`, `D-21`), Instrument Serif + Geist
    typography (`src/app/layout.tsx`).
- **What is tested and verified:**
  - Verified on a clean `npm ci` on 5 Dec 2026: `npm run typecheck`, `npm run lint`, and all
    **59 unit/component tests** (6 test files) pass.
  - **26 Playwright E2E and axe accessibility tests** (`tests/e2e/smoke.spec.ts`,
    `tests/e2e/a11y.spec.ts`) run against a production build across desktop and mobile viewports.
    Visual regression (`tests/e2e/visual.spec.ts`) is written but not yet in CI (`BACKLOG.md` #8).
- **Application code has zero Cursor dependencies.** Nothing in `src/`, `tests/`, or
  `package.json` knows anything about Cursor.

---

## 2. What is still tied to Cursor (migration checklist)

Everything below lives in hosting and git plumbing, not in the code.

### A. Move the git repository from Cursor Origin to GitHub

The repository currently lives on Cursor Origin at
[`shannon-goad/hueristic`](https://cursor.com/codebase/shannon-goad/hueristic) (private). As of
5 Dec 2026, `github.com/poncho-boy/hueristic` does not exist yet (returns 404).

If Shannon is leaving Cursor completely, keeping the canonical repo on `origin.cursor.com` means
depending on Cursor's `origin` CLI and account credentials — and external tools that integrate
with GitHub (GitHub Actions, Gemini Code Assist for GitHub, Jules, Vercel's standard GitHub
integration) cannot see Cursor Origin.

To migrate with full commit history intact:

```bash
# 1. Clone from Cursor Origin while still authenticated
origin repo clone shannon-goad/hueristic
cd hueristic

# 2. Create an empty repository named `hueristic` under GitHub account `poncho-boy`
#    (do NOT initialise it with a README, .gitignore, or licence)

# 3. Point `origin` at GitHub and push main with full history
git remote rename origin cursor-origin
git remote add origin https://github.com/poncho-boy/hueristic.git
git push -u origin main
```

Once pushed and verified on GitHub, `git remote remove cursor-origin` cleans up the old remote
locally.

### B. Reconnect Vercel from `cursor-origin` to GitHub

The live Vercel project is already created and deploying:

| Field | Value |
| --- | --- |
| Project | `hueristic` (`prj_p7Ce5Pnmz5kDPdaKGxAGLppqjODf`) |
| Team | `poncho-boy` (`team_XcT3D0Nd6OH9yyQkDkOVAvTf`, Hobby plan) |
| Current Git link | `cursor-origin` → `shannon-goad/hueristic` |
| Live URL | `https://hueristic-poncho-boy.vercel.app/hueristic` |

After pushing the repo to GitHub, open the Vercel project → **Settings → Git**, disconnect the
Cursor Origin link, and connect `poncho-boy/hueristic` on GitHub. Pushes to `main` from the new
Gemini workflow will keep auto-deploying, and branches will get preview URLs.

### C. Verify GitHub Actions CI for the first time

`.github/workflows/ci.yml` was written in Phase 0, **but it has never actually executed**,
because the repo was created on Cursor Origin rather than GitHub. The first push to GitHub will
trigger both jobs (`check` and `e2e`) for the first time. Watch that first run to confirm it goes
green. Once it does, visual-regression baselines (`BACKLOG.md` item 8) can also be generated from
CI's pinned Playwright container (`mcr.microsoft.com/playwright:v1.63.0-noble`).

### D. Cursor-only rule file

`.cursor/rules/hueristic.mdc` is a thin Cursor-only pointer to `AGENTS.md`. `GEMINI.md` at the
repo root now serves the same role for Gemini. `.cursor/rules/hueristic.mdc` is harmless to keep
or safe to delete once Shannon is fully off Cursor.

---

## 3. Open manual items on Shannon's side (unchanged by the migration)

Verified on 5 Dec 2026:

1. **Vercel Authentication is still on.** Visiting `https://hueristic-poncho-boy.vercel.app/hueristic`
   redirects to a Vercel login screen. This is fine while the site is private, **but must be
   turned off before pointing `shannongoad.com` DNS at Vercel** (Vercel → Project → Settings →
   Deployment Protection → Vercel Authentication → disable).
2. **DNS for `shannongoad.com` is still untouched.**
   - Apex (`@`): no `A` record yet (purely additive when ready).
   - `www`: still CNAMEs to dead `ghs.googlehosted.com` (404) — replace with Vercel's CNAME target.
   - **`MX` (`mxa.mailgun.org`, `mxb.mailgun.org`) and SPF `TXT` (`v=spf1 include:mailgun.org ~all`):
     live email routing. Never touch or delete these.**
   - Full step-by-step DNS runbook is in `docs/HOSTING.md`. Always read the exact `A` and `CNAME`
     values from Vercel's domain card rather than copying IPs from guides.
3. **Project decisions/inputs needed later** (`docs/BACKLOG.md` items S4–S6):
   - Choose a licence (`S6`) — matters if the GitHub repo is made public or fixture photos are
     committed.
   - 20–40 labelled garment photos (`S4`) — blocks Phase 7 only.
   - Verdict band thresholds (`S5`) — Shannon's call in Phase 7 against the accuracy suite.

---

## 4. Briefing for the incoming Gemini agent

Read `AGENTS.md`, `docs/WORKING-AGREEMENT.md`, `docs/JOURNAL.md`, `docs/BACKLOG.md`, and
`docs/DEAD-ENDS.md` before writing code. Key things that will bite you if missed:

- **Local setup:** Node 22+ is required. Run `npm ci` to install dependencies; run
  `npx playwright install chromium` before running `npm run test:e2e` on a fresh machine.
- **Typecheck quirk:** Always use `npm run typecheck` (`next typegen && tsc --noEmit`). A bare
  `tsc` fails on Next 16 because route types (`LayoutProps<"/">`) are generated by `next typegen`.
- **Next 16 `AGENTS.md` block:** `next dev` appends a `<!-- BEGIN:nextjs-agent-rules -->` block
  to `AGENTS.md`. It is already committed; leave it alone or the working tree dirties itself on
  every dev run.
- **Dev server port and host:** Bound to `43117`. `next.config.ts` sets
  `allowedDevOrigins: ["127.0.0.1"]` so bare-IP dev requests hydrate properly.
- **Deferred dependencies & advisories:**
  - `shadcn/ui` has been deliberately deferred twice (`BACKLOG.md` item 2) because `shadcn init`
    overwrites `globals.css` and collides with the theme contrast test
    (`tests/unit/theme-contrast.test.ts`). Only introduce it when a component genuinely needs
    focus-managed overlays (Phase 6 or Phase 8), and reconcile tokens manually.
  - `package-lock.json` dates from September 2026 and `npm audit` currently flags vulnerabilities
    in transitive/framework packages. Address that in its own dedicated commit rather than mixing
    dependency upgrades into feature work.
- **Non-negotiable invariants (`AGENTS.md`):**
  - Never infer anything about a person from an image (`D-06`). Everything about the wearer is
    self-declared; every verdict is about the garment.
  - The colour lens is permanently local (`D-07`). No photo leaves the device without explicit
    per-feature consent.
  - Clustering must be deterministic (`D-10`).
  - No dark mode (`D-21`), and every text token in `globals.css` is automatically checked for
    WCAG AA contrast (`tests/unit/theme-contrast.test.ts`).
  - Do not turn `SeasonPicker` back into a radio group without reading `docs/DEAD-ENDS.md`.
  - **One logical change per commit, with its tests in the same commit (`D-19`),** and update
    `docs/JOURNAL.md` and `docs/BACKLOG.md` in the same commit as your last change of the session.

---

## 5. Recommended next step after migration

Start **Phase 2** (`docs/PLAN.md` and `docs/BACKLOG.md` items 11–12):

1. Build the client-side **image sanitiser** (strip EXIF/GPS metadata, normalise orientation,
   downscale to a cap, reject non-image/corrupt inputs with a real error state) with unit tests in
   the same commit.
2. Build **image intake** (drag-and-drop, clipboard paste, file picker, and camera capture all
   converging on the same normalised code path) with component and Playwright E2E tests.
