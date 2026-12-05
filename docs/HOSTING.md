# Hosting

## Target

**One Next.js application on Vercel, serving the whole domain.**

| URL | What it serves |
| --- | --- |
| `shannongoad.com` | Near-blank landing page (`app/page.tsx`) |
| `shannongoad.com/hueristic` | The app (`app/hueristic/page.tsx`) |

That is it. No second project, no proxy, no rewrite layer. `/hueristic` is an ordinary Next
route, which is the whole point: there is **no `basePath`** to configure and therefore none of the
asset paths that resolve in development and 404 in production. See `D-15` for why this replaced
the original GitHub Pages plan — short version, Kibbe needs a server route and Pages cannot host
one.

Consequences worth knowing:

- Every commit gets a preview URL, which is how Shannon sees work in progress.
- The app is reachable at Vercel's own `*.vercel.app` URL immediately. **DNS is not a blocker for
  development** — do not wait on it.
- If the app ever wants its own domain, Vercel can serve one project on several domains. Nothing
  here forecloses that.

## Where the domain lives

`shannongoad.com` was bought through Squarespace long ago, then paid through Google Domains.
Google Domains was sold to Squarespace in 2023 and all accounts were migrated. Confirmed by the
nameservers below: registration is managed at **Squarespace Domains**, while the authoritative
nameservers are still Google Cloud DNS, which is the normal end state for a migrated Google
Domains registration. Squarespace's DNS settings panel is the right place to edit records, and it
writes through to those nameservers.

## Current DNS state

Observed 21 Sep 2026 by public DNS query, before any changes. Re-check with the commands in
[Verify](#verify) rather than trusting this snapshot.

| Record | Value | What it means |
| --- | --- | --- |
| `A` / `AAAA` on `@` | **none** | The apex does not resolve at all. `shannongoad.com` is dead |
| `CNAME` on `www` | `ghs.googlehosted.com` | Leftover Google-hosted site. Returns HTTP 404 — it serves nothing |
| `MX` on `@` | `mxa.mailgun.org`, `mxb.mailgun.org` | **Live email routing through Mailgun** |
| `TXT` on `@` | `v=spf1 include:mailgun.org ~all` | SPF for the above |
| `CAA` | none | Nothing restricting certificate issuance, so Vercel can provision TLS |
| `NS` | `ns-cloud-a1..a4.googledomains.com` | Google Cloud DNS, as described above |

Two consequences for the setup below.

**Do not touch the `MX` or `TXT` records.** They are a working email configuration. Nothing about
pointing the website at Vercel requires changing them, and deleting them would break mail
delivery for the domain. Any instruction to "clear out the old records" must exclude these.

**There is no apex parking record to remove.** Adding the `A` record is purely additive. The only
record being *replaced* is the `www` CNAME, which currently points at a Google-hosted page that
404s, so nothing of value is lost.

---

## Where the code lives

**GitHub:** [`poncho-boy/hueristic`](https://github.com/poncho-boy/hueristic), default branch
`main` (`D-22`). Verified 5 Dec 2026 with the GitHub API: the repository was created 5 Dec 2026
at 02:19 UTC, it is **public**, and it has **no licence** (`BACKLOG.md` `S6`).

GitHub Actions runs `.github/workflows/ci.yml` on every push to `main` and on pull requests. Its
first run on GitHub was
[run 47466954334](https://github.com/poncho-boy/hueristic/actions/runs/47466954334), on commit
`ca2dffb`, and both jobs passed.

**History.** From 3 Sep to 5 Dec 2026 the repository lived on Cursor Origin as
`shannon-goad/hueristic` (private), linked to Vercel through `cursor-origin`. It was pushed to
GitHub with full history: the Origin repository's `main` is also at `ca2dffb`, checked 5 Dec 2026.
The Origin repository **still exists**. Whether to archive or delete it is Shannon's call
(`BACKLOG.md` `S8`). Nothing reads from it any more, so leaving it costs nothing but confusion.

## Deployment, as built

Done 23 Sep 2026.

| | |
| --- | --- |
| Vercel project | `hueristic` |
| Team | `poncho-boy` (`team_XcT3D0Nd6OH9yyQkDkOVAvTf`), Hobby plan |
| Project ID | `prj_p7Ce5Pnmz5kDPdaKGxAGLppqjODf` |
| Git link | GitHub → `poncho-boy/hueristic` (verified by behaviour, see below) |
| Production branch | `main` |
| Aliases | `hueristic.vercel.app`, `hueristic-poncho-boy.vercel.app`, `hueristic-git-main-poncho-boy.vercel.app` |

**Vercel deploys from GitHub.** It was originally linked through `cursor-origin` to
`shannon-goad/hueristic`. Evidence from the GitHub API, 5 Dec 2026: the push of `2032efb` to `main`
produced a GitHub deployment created by `vercel[bot]` (environment `Production`, state `success`)
and a `Vercel` commit status linking to `vercel.com/poncho-boy/hueristic`. The same happened for
`c00df62`. The earlier `ca2dffb`, pushed before the link was switched, has neither.

Still **unverified**: the Settings → Git page itself, for example whether the old `cursor-origin`
link was removed rather than left alongside. The Vercel MCP needs an interactive login, so no
agent session has read it.

### Deployment protection

New projects inherit the team's default protection, which here is **Vercel Authentication**:
anyone not logged into the Vercel account is redirected to a Vercel login page rather than the
site. The deployment is healthy — this is a visibility setting, not a build problem — but it
means the site is not public.

**This must be turned off before DNS is pointed at the domain**, or visitors to
`shannongoad.com` will land on a Vercel login screen. Vercel dashboard: Project → Settings →
Deployment Protection → Vercel Authentication → disable. Via the API: `update_project` with
`ssoProtection: null`.

## Setup runbook

Tracked as `S1`–`S3` in `BACKLOG.md`. The repository and the Vercel project both exist now, so
only the domain step remains. Turn off Vercel Authentication (above) first.

### Point the domain at Vercel

In the Vercel project: **Settings → Domains → Add**, and add both `shannongoad.com` and
`www.shannongoad.com`.

Vercel then shows a **domain card** with the exact DNS records to create. **Use the values on that
card.** This is the one part of this document that must not be copied from a guide, including this
one: Vercel assigns A-record addresses from an anycast pool per project and plan, and each project
gets its own `www` CNAME target. Older documentation quotes a single global IP that may simply not
be the right value for this project.

For orientation only — do not paste these without checking the card:

| Type | Name | Value |
| --- | --- | --- |
| `A` | `@` | Whatever the domain card shows. Commonly `76.76.21.21`, but newer projects get a pool address such as `216.198.79.1` |
| `CNAME` | `www` | Whatever the domain card shows, e.g. `d1d4fc829fe7bc7c.vercel-dns-017.com` |

Then, at Squarespace Domains, given the current state recorded above:

1. **Add** an `A` record on `@` with the card's value. Nothing to delete first — the apex is empty.
2. **Replace** the `www` CNAME, changing it from `ghs.googlehosted.com` to the card's value.
3. **Leave `MX` and `TXT` alone.** They route live email through Mailgun.

Two things that are easy to get wrong. The apex **must** be an `A` record and cannot be a `CNAME` —
DNS forbids a CNAME coexisting with the `NS` and `SOA` records every zone apex requires, so
registrars that offer "CNAME flattening" are doing something non-standard. And if Squarespace shows
a trailing dot in a CNAME value, leave it: it marks a fully-qualified name and is intentional.

HTTPS needs no action; Vercel provisions and renews the certificate once DNS resolves. Propagation
can take up to 24 hours, so a certificate warning on the first day is expected rather than broken.

### Verify

```bash
dig shannongoad.com +noall +answer -t A
dig www.shannongoad.com +noall +answer -t CNAME
```

Both should return the values from the domain card. Vercel's own check is
`vercel domains inspect shannongoad.com`, which prints the expected records alongside what is
actually resolving — more useful than `dig` when something is wrong, because it shows the
difference.

---

## Things deliberately not needed

Listed because they were part of the abandoned GitHub Pages plan and a future session might
otherwise add them back:

- **No `basePath` or `assetPrefix`.** `/hueristic` is a route. Adding a basePath would break it.
- **No `.nojekyll` file.** That was a Pages concern only.
- **No `CNAME` file in the repository.** Vercel manages the domain in project settings.
- **No static export.** Server routes are needed from Phase 8, so the app deploys as a normal
  Next.js application rather than `output: 'export'`.

## When Kibbe arrives

Phase 8 introduces the first server route and the first secret. Notes for then:

- The vision provider's API key goes in **Vercel environment variables**, scoped per environment.
  It must never be committed, and it must never be referenced from client-side code.
- The **mock provider is the default** (`D-17`), so preview deployments and CI work with no key and
  no spend. The real provider activates only when the key is present.
- The route needs **rate limiting** before it goes live with a real key, since each call costs
  money and the endpoint is public.
- Vercel's free tier has execution limits on serverless functions. A single downscaled image
  through a vision model fits comfortably, but this is the constraint to check first if the route
  starts timing out.

## Privacy note that belongs in user-facing copy

Vercel, like every web host, logs visitor IP addresses. This does not affect the claim that photos
never leave the device — the colour lens genuinely runs in the browser — but the privacy copy
should say so plainly rather than let someone discover it later. Overclaiming here would be worse
than the fact itself. See `D-07`.
