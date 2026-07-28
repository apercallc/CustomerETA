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
| Validation | Zod | Runtime input validation at every API/form boundary |

These are defaults, not mandates — revisit if a phase's design surfaces a better fit, but don't silently substitute without noting why.

## Architecture Principles

- **Multi-tenancy:** shared database, shared schema, every tenant-scoped table carries a `businessId` and every query is scoped by it. Do not trust client-supplied tenant IDs — derive tenant scope from the authenticated session server-side. Revisit schema-per-tenant only if a concrete scaling/compliance need arises.
- **Background jobs, not inline sends:** anything that sends a notification (reminder, confirmation, status update) is enqueued as a job with an idempotency key, not called directly from a request handler or a cron tick. This is what makes duplicate-send prevention and retries possible.
- **Idempotency:** every outbound notification job carries a deterministic key (e.g. `appointmentId:notificationType:scheduledFor`) so retries and duplicate triggers can't double-send.
- **Timezone correctness:** appointment times are stored in UTC with an explicit IANA timezone per appointment (derived from the customer or business location); all "day-before"/reminder-offset math happens in that local timezone, never server-local time.
- **Compliance is not optional:** SMS opt-out (STOP/START) must be handled before any real Twilio traffic goes out. Track opt-out status per customer per channel and check it before every send.
- **Webhook/API surfaces are authenticated and signed:** inbound webhooks (Twilio, Stripe, calendar push notifications) verify signatures; outbound webhooks (phase 7) are signed so receivers can verify authenticity.
- **Fail loud, not silent:** provider failures (Twilio/Resend/Stripe/calendar API errors) are logged with context and surfaced in the dashboard's delivery-status view — never swallowed.
- **Validate at every boundary:** every API route and form handler validates input server-side with Zod before it touches the database, a queue job, or a provider call. Never trust client-side validation alone.
- **Session security:** session cookies are httpOnly, secure, and sameSite; all state-changing routes (forms, API mutations) are CSRF-protected.
- **Migrations are backward-compatible:** Prisma migrations are written so the previous app version keeps working during a rolling deploy (additive changes first, destructive changes as a separate follow-up migration once the new code is live).
- **Backups are meaningless until restored once:** Postgres backups run automatically, but the restore procedure must actually be exercised (not just assumed to work) before launch.

## Launch Readiness Checklist

Beyond feature completeness, these must be true before accepting real customer traffic (see `readme.md`'s Legal & Compliance section and Roadmap phase 8):

- Twilio A2P 10DLC brand/campaign registered — unregistered SMS gets throttled or blocked in production.
- Privacy Policy and Terms of Service published and linked from signup. Drafts exist at `TERMS.md` and `PRIVACY.md` (operator: Aperca LLC) but are templates — they require attorney review and replacement of all bracketed placeholders before going live.
- Every notification email has an unsubscribe link and physical mailing address (CAN-SPAM).
- Database backup + restore has been tested at least once, not just configured.
- A staging environment exists and mirrors production config (minus real provider credentials/live traffic).
- Monitoring and alerting are configured (Sentry error-rate alerts, not just passive error capture).
- The notification queue has been load-tested for realistic burst load (e.g. hundreds of day-before reminders firing in the same minute).
- A health-check endpoint exists and Railway's health check is pointed at it.

## Competitive Scope (vs. Apptoto and Appointment Reminder)

Pricing/feature comparison lives in `PRICING.md`; go-to-market strategy in `MARKETING.md`; search/discovery strategy in `SEO-STRATEGY.md`. Engineering-relevant takeaways:

- CustomerETA differentiates on field-service verticals and simpler flat pricing, not on breadth of channels. Four competitor features were evaluated as high-value for field service and **added to scope** (the "core 4"): two-way messaging inbox, bulk/mass messaging, multi-step reminder sequences, and field-service dispatch integrations (Jobber, Housecall Pro, ServiceTitan). See `PRICING.md`'s "Features adopted from competitors."
- **Voice-call reminders, an end-customer self-booking portal, in-app payments, post-service review requests, and a native mobile app are deliberately out of scope** for the MVP and near roadmap — both competitors offer some of these; we do not, by decision. See `PRICING.md`'s "Competitive Feature Gaps to Track." Do not build these unless the roadmap explicitly adds them; an agent suggesting them is drifting from the product decision, not improving it.
- The dispatch integrations (Jobber/Housecall Pro/ServiceTitan) are a major differentiator and should be treated as first-class calendar sources in the scheduling layer, not afterthoughts — they feed the same appointment data model as Google/Outlook.
- If voice reminders are later added, the architecture's idempotency and opt-out patterns apply identically — treat it as another channel on the notification queue, not a separate system.

## Workflow Expectations

- Follow the phase sequence in `readme.md`'s Roadmap section. Don't jump ahead to phase 3 notification logic before phase 1 auth/multi-tenancy exists.
- Every feature phase gets a short design pass before implementation — architecture, data model, error handling, and test plan, scaled to the feature's complexity. Trivial changes don't need ceremony; new subsystems do.
- **Test-driven for core logic:** notification scheduling (including multi-step reminder sequences — each step's timing, dedup, and skip-if-confirmed logic), timezone math, opt-out handling, duplicate-prevention, two-way reply routing (keyword detection + free-text inbox threading), and billing/webhook handlers must have unit tests written alongside (or before) the implementation — these are the paths where a silent bug directly costs the business a customer notification or a billing error.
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
