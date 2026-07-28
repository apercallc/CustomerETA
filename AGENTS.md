# AGENTS.md — CustomerETA Engineering Knowledge Base

This file is the canonical source of engineering knowledge for any AI coding agent (Claude Code, Codex, Cursor, etc.) working in this repository. Product scope lives in [`readme.md`](./readme.md) — read that first. This file covers *how* to build it.

**Current status:** pre-implementation. No application code exists yet — only planning docs. Do not scaffold or write application code until a phase has been explicitly designed and approved (see Workflow below).

## Product Summary

CustomerETA is a multi-tenant SaaS platform where service businesses ("tenants") connect a calendar/dispatch source and automatically notify their customers about appointments via SMS and/or email. Full feature list, MVP scope, and roadmap phases are in `readme.md`.

## Tech Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Single deployable for UI + API routes, good Railway fit |
| Database | PostgreSQL via Prisma ORM | Relational data (tenants, customers, appointments) with strong migration story |
| Background jobs | Redis + BullMQ | Reminder scheduling, retries, and delivery dispatch must not run inline in request handlers |
| Auth | Auth.js (NextAuth) | Business account registration/login, session management |
| Styling / UI | Tailwind CSS + shadcn/ui | Fast to build a clean, consistent dashboard UI without a generic-AI look |
| SMS | Twilio | Per README |
| Email | Resend | Per README |
| Billing | Stripe | Subscriptions + usage-based metering |
| Calendar | Google Calendar API, Microsoft Graph API | MVP is Google-first; Outlook is phase 4b |
| Testing | Vitest (unit), Playwright (E2E), React Testing Library (components) | |
| Observability | Sentry (errors) + pino (structured logs) | Silent notification failures are unacceptable in this domain |
| CI | GitHub Actions | Lint + typecheck + unit tests gate every PR |
| Hosting | Railway | Postgres + Redis + app service, per README |
| Package manager | pnpm | |

These are defaults, not mandates — revisit if a phase's design surfaces a better fit, but don't silently substitute without noting why.

## Architecture Principles

- **Multi-tenancy:** shared database, shared schema, every tenant-scoped table carries a `businessId` and every query is scoped by it. Do not trust client-supplied tenant IDs — derive tenant scope from the authenticated session server-side. Revisit schema-per-tenant only if a concrete scaling/compliance need arises.
- **Background jobs, not inline sends:** anything that sends a notification (reminder, confirmation, status update) is enqueued as a job with an idempotency key, not called directly from a request handler or a cron tick. This is what makes duplicate-send prevention and retries possible.
- **Idempotency:** every outbound notification job carries a deterministic key (e.g. `appointmentId:notificationType:scheduledFor`) so retries and duplicate triggers can't double-send.
- **Timezone correctness:** appointment times are stored in UTC with an explicit IANA timezone per appointment (derived from the customer or business location); all "day-before"/reminder-offset math happens in that local timezone, never server-local time.
- **Compliance is not optional:** SMS opt-out (STOP/START) must be handled before any real Twilio traffic goes out. Track opt-out status per customer per channel and check it before every send.
- **Webhook/API surfaces are authenticated and signed:** inbound webhooks (Twilio, Stripe, calendar push notifications) verify signatures; outbound webhooks (phase 7) are signed so receivers can verify authenticity.
- **Fail loud, not silent:** provider failures (Twilio/Resend/Stripe/calendar API errors) are logged with context and surfaced in the dashboard's delivery-status view — never swallowed.

## Workflow Expectations

- Follow the phase sequence in `readme.md`'s Roadmap section. Don't jump ahead to phase 3 notification logic before phase 1 auth/multi-tenancy exists.
- Every feature phase gets a short design pass before implementation — architecture, data model, error handling, and test plan, scaled to the feature's complexity. Trivial changes don't need ceremony; new subsystems do.
- **Test-driven for core logic:** notification scheduling, timezone math, opt-out handling, duplicate-prevention, and billing/webhook handlers must have unit tests written alongside (or before) the implementation — these are the paths where a silent bug directly costs the business a customer notification or a billing error.
- Don't add abstractions, config flags, or "future-proofing" for requirements that aren't in the current phase's scope. YAGNI.
- Keep tenant-isolation and compliance checks in mind for every data-access or send-path change — these are the two failure modes with real legal/business consequences.

## Environment Variables

See `readme.md` for the current list. Never commit real values; use `.env.local` (gitignored) for local dev and Railway's environment variable UI for deployed environments.

## Deployment (Railway)

- Postgres and Redis are provisioned as Railway plugins/services alongside the app service.
- CI (GitHub Actions) runs lint + typecheck + unit tests on every PR; Railway deploys from the `main` branch after checks pass.
- Secrets (Twilio, Resend, Stripe, Google/Microsoft OAuth) are set as Railway environment variables, never hardcoded.

## Open Questions / Decisions Deferred

- Exact multi-tenant plan/permission model (roles beyond "team accounts and permissions") — to be defined in the Dashboard & Status phase.
- Outlook/Microsoft Graph integration details — deferred to phase 4b, Google Calendar is the MVP integration.
- Public API/webhook authentication scheme — deferred to phase 7.
