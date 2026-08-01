# CustomerETA — Build Todo (Scratch → Production)

A single, ordered build plan from an empty repo to a production-ready, multi-tenant SaaS. Phases 1–7 and 9 match the roadmap in [`readme.md`](./readme.md); **Phase 8 (Marketing Site & Discovery)** is added so the go-to-market workstream from `MARKETING.md` / `SEO-STRATEGY.md` is tracked alongside the app — it runs in parallel with phases 5–7 and must be ready before launch. Read [`AGENTS.md`](./AGENTS.md) for the *how* (stack, architecture principles, workflow expectations) before starting any phase.

**Rules that apply to every phase (non-negotiable, from AGENTS.md):**
- [ ] Multi-tenant isolation: every tenant-scoped table carries `businessId`; every query is scoped from the authenticated session server-side, never from a client-supplied tenant ID.
- [ ] Background jobs, not inline sends: every notification is enqueued with an idempotency key (`appointmentId:notificationType:scheduledFor`).
- [ ] Timezone correctness: store times in UTC + an IANA timezone per appointment; do all reminder-offset math in the customer's local timezone.
- [ ] Validate at every boundary: Zod on every API route and form handler, server-side, before DB/queue/provider calls.
- [ ] Session security: httpOnly + secure + sameSite cookies; CSRF protection on all state-changing routes.
- [ ] Fail loud: provider errors logged with context and surfaced in the delivery-status view — never swallowed.
- [ ] Test core logic: notification scheduling, timezone math, opt-out handling, duplicate-prevention, two-way reply routing, and billing/webhook handlers get unit tests alongside (or before) implementation.
- [ ] Migrations are backward-compatible (additive first, destructive in a follow-up).
- [ ] Accessibility & responsiveness: dashboard targets WCAG 2.1 AA and works on mobile viewports (dispatchers/technicians check it in the field).
- [ ] Inbound webhook signatures are verified (Twilio, Stripe, calendar/dispatch push) — never process an unsigned/unsigned-tampered webhook.
- [ ] Don't build out-of-scope features (voice reminders, self-booking portal, in-app payments, review requests, native mobile app) — see `PRICING.md`.

---

## Phase 0 — Pre-flight & Repo Setup

- [x] Confirm scope against `readme.md`, `PRICING.md`, `MARKETING.md`, `SEO-STRATEGY.md`; flag any drift before coding.
- [x] Create `.gitignore` (node_modules, `.env.local`, `.next`, coverage, Prisma generated client, Playwright output).
- [x] Create `.env.example` from the env-var list in `readme.md` (no real values).
- [x] Create `LICENSE` (proprietary, all rights reserved — per `readme.md`).
- [x] Agree package manager = pnpm; add `pnpm-workspace`/`package.json` scripts (`dev`, `build`, `start`, `test`, `lint`, `typecheck`, `test:e2e`).
- [x] Set up GitHub Actions CI: install, lint, typecheck, unit tests on every PR. (Railway deploys from `main` after checks pass.)
- [x] Enable branch protection on `main` (PR + green CI required).

## Phase 1 — Foundation

**Goal:** a deployable Next.js app with auth, multi-tenant data model, Railway pipeline, test infra, and a base UI shell.

- [x] Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui.
- [x] Add Prisma + PostgreSQL; configure `DATABASE_URL` locally and on Railway.
- [x] Add Redis + BullMQ; configure `REDIS_URL`.
- [x] Add Auth.js (NextAuth): email/password registration + login, email verification, password reset.
- [x] **Data model (multi-tenant from day one):** `Business` (tenant), `User` (membership + role), session scoping. Every future tenant-scoped table references `businessId`.
- [x] Session cookies: httpOnly, secure, sameSite; CSRF protection on mutations.
- [x] Add Zod; define shared validation schemas + a pattern for validating every route/form input.
- [x] Add Vitest + React Testing Library; add Playwright; add a first unit test to prove the harness runs in CI.
- [x] Add pino structured logging + Sentry (`SENTRY_DSN`); errors surface, not swallowed.
- [x] Add `/health` endpoint (DB + Redis reachability) — Railway health check points here.
- [x] Base UI shell: authenticated app layout, public marketing/layout pages placeholder, login/signup pages.
- [ ] Provision Railway: Postgres service, Redis service, app service, staging environment mirroring prod (minus live credentials). _(Task 19 — pending: needs code on `origin/main`; direct push blocked by branch protection, requires a PR + green CI first.)_
- [ ] First deploy to Railway staging; confirm `pnpm build` + health check pass. _(Task 19 — pending: same blocker as above.)_
- [x] **Tests:** auth flows (signup, login, password reset, email verification), session scoping, Zod boundary validation.

## Phase 2 — Customers & Scheduling

**Goal:** manage customers/contacts and appointment data; CSV import with validation.

- [ ] Prisma models: `Customer` (name, phone, email, IANA timezone, opt-out flags per channel, `businessId`), `Appointment` (UTC time + IANA tz, type, status, linked customer, `businessId`).
- [ ] CRUD routes + UI for customers: paginated, searchable list; create/edit/delete.
- [ ] CRUD routes + UI for appointments; all queries scoped by `businessId` from session.
- [ ] CSV import: streaming parse, per-row Zod validation, error report (row number + reason), dry-run preview before commit.
- [ ] Per-customer notification preferences (channel, quiet hours) stored — consumed in Phase 3.
- [ ] **Tests:** tenant-isolation (one business cannot read another's customers/appointments), CSV validation + error report, timezone storage round-trip.

## Phase 3 — Notifications Engine

**Goal:** send SMS + email reminders with templates, sequences, bulk sends, confirmations, opt-out, and duplicate prevention — all via the queue.

- [ ] Twilio integration (`TWILIO_ACCOUNT_SID`/`AUTH_TOKEN`/`PHONE_NUMBER`); Resend integration (`RESEND_API_KEY`/`FROM_EMAIL`).
- [ ] BullMQ notification queue: enqueue (not inline send) every reminder/confirmation/status update with a deterministic idempotency key; retries; dead-letter + observability.
- [ ] Message template editor: variable substitution + live preview; CAN-SPAM footer on every email (unsubscribe link + physical mailing address).
- [ ] Multi-step reminder sequences (e.g. 2 days before → morning-of → 1 hour before): per-step timing, dedup, skip-if-confirmed logic.
- [ ] Bulk / mass messaging (route delays, weather cancellations, holiday schedules): enqueued in batches with rate limiting to avoid provider throttling.
- [ ] Inbound Twilio webhook for replies: **verify Twilio signature** on every inbound payload before processing.
- [ ] Confirmation links (CONFIRM/RESCHEDULE/CANCEL) + reply-keyword handling (CONFIRM, RESCHEDULE, CANCEL, STOP/START).
- [ ] SMS opt-out: track opt-out status per customer per channel; **check before every send**; STOP/START keyword handling on inbound.
- [ ] Duplicate-send prevention enforced at the job/queue level via idempotency keys.
- [ ] Quiet-hour enforcement using the customer's local timezone.
- [ ] Delivery + failure tracking persisted (send, delivered, failed, response) — feeds Phase 6 dashboard.
- [ ] **Tests (required before this phase ships):** multi-step sequence timing/dedup/skip-if-confirmed, timezone offset math, opt-out gating (never sends to opted-out), duplicate-prevention (re-enqueue does not double-send), keyword routing, quiet hours, template substitution, CAN-SPAM footer presence.

## Phase 4 — Calendar & Dispatch Integration

**Goal:** import appointments from external sources into the same appointment data model.

- [ ] 4a. Google Calendar API (`GOOGLE_CLIENT_ID`/`SECRET`): OAuth connect, sync appointments into `Appointment` (UTC + tz), handle change/cancel webhooks (signature-verified).
- [ ] 4b. Microsoft Graph API (`MICROSOFT_CLIENT_ID`/`SECRET`): same shape as Google.
- [ ] 4c. Field-service dispatch integrations — Jobber, Housecall Pro, ServiceTitan — as first-class calendar sources feeding the same `Appointment` model (not afterthoughts).
- [ ] Inbound webhook signature verification for all calendar/dispatch push notifications.
- [ ] Schedule-change → notification: reschedule/cancel events trigger the right notification (or suppression) via the queue.
- [ ] **Tests:** sync mapping (calendar event → `Appointment` with correct tz), change/cancel handling, webhook signature verification (reject forged/unsigned), tenant scoping of OAuth tokens.

## Phase 5 — Billing

**Goal:** Stripe subscriptions with usage tracking and limits.

- [ ] Stripe (`STRIPE_SECRET_KEY`/`WEBHOOK_SECRET`): subscription tiers per `PRICING.md` — Starter $29 / Growth $79 / Business $179 / Enterprise (custom). Feature parity across all tiers; **only notification volume and price differ**.
- [ ] Confirm real provider costs (Twilio SMS, Resend email) per-unit before finalizing overage rates and included volumes — PRICING.md numbers are illustrative and must be checked against real margin.
- [ ] Annual billing: "pay for 11, get 12" (≈ one month free). Free 14-day trial, no credit card.
- [ ] Overage is **billed, never blocked** ("we never cut off reminders mid-month"): pooled SMS+email allowance, single flat per-notification overage rate per tier.
- [ ] Multi-location / multi-business support (Business + Enterprise tiers) — a user can manage multiple businesses/locations; ensure Phase 1 data model supports this (User → many Businesses).
- [ ] Usage tracking + limits (notifications sent per billing period); overage/usage alerts.
- [ ] Billing edge cases: free trial expiry, plan upgrade/downgrade + proration, failed-payment retries + dunning.
- [ ] Stripe webhook handler: signature-verified, idempotent (handle duplicate webhook deliveries), updates subscription/entitlement state.
- [ ] Entitlement gating: feature/usage checks read from subscription state, scoped to `businessId`. Tier-gated features (multi-location, white-glove onboarding) enforced server-side.
- [ ] HIPAA BAA (Enterprise) — **deferred** unless healthcare-adjacent demand (mobile phlebotomy, in-home care) justifies the engineering/compliance cost; track as an open decision, don't build speculatively.
- [ ] **Tests (required):** webhook signature verification, idempotent webhook handling, upgrade/downgrade/proration, failed-payment dunning flow, usage-limit enforcement, trial expiry, overage-billed-not-blocked, multi-business scoping.

## Phase 6 — Dashboard & Status

**Goal:** visibility into delivery, customer responses, team, and activity.

- [ ] Delivery-status dashboard: send/delivery/failure/response rates per business.
- [ ] Two-way messaging inbox: read and reply to free-text customer responses (not just keywords); thread per customer.
- [ ] Customer responses view (confirmations, reschedule requests, replies).
- [ ] Team accounts + permissions (roles beyond owner — define the model here per AGENTS.md open questions).
- [ ] Audit log / activity history per business.
- [ ] Guided onboarding flow: connect calendar/dispatch → verify sender number (SMS) and sender domain (email) → import first customers → send first reminder. Targets the "< 3 min to first reminder" speed pillar from `MARKETING.md`.
- [ ] **Tests:** inbox threading, reply send path (opt-out + idempotency + tenant scope), permission enforcement across roles, audit-log immutability, onboarding step state transitions.

## Phase 7 — API & Webhooks

**Goal:** a public API for businesses + outbound webhooks.

- [ ] Public API: authenticated (scheme defined here per AGENTS.md open questions), rate-limited, Zod-validated, tenant-scoped.
- [ ] Outbound webhooks (event delivery to business endpoints): signed so receivers can verify authenticity; retry + dead-letter.
- [ ] API key management UI (issue/revoke/rotate) scoped to business + role.
- [ ] Rate limiting on public API and inbound webhook endpoints.
- [ ] **Tests:** API auth + tenant scoping, rate limiting, outbound webhook signing + retry, input validation at every endpoint.

## Phase 8 — Marketing Site & Discovery (SEO / GEO / AEO)

**Goal:** the public marketing site that makes CustomerETA discoverable and converts signups — the go-to-market workstream from `MARKETING.md` and `SEO-STRATEGY.md`. Runs in parallel with phases 5–7 (it's downstream of pricing existing); must be ready for launch. None of this is app code, but the app's public pages need to exist before it can execute.

- [ ] Server-rendered marketing pages (Next.js App Router SSR) — no content gated behind client-side JS (crawlers and AI crawlers don't execute JS).
- [ ] Homepage: benefit-over-feature framing, lead with the dollar cost of a no-show, risk-reversal block, FAQ block with `FAQPage` schema.
- [ ] `/pricing` page mirroring `PRICING.md`: feature-parity tiers, overage rates, annual "pay 11 get 12", 14-day trial no card, "never cut off mid-month" — real HTML `<table>`s, not images.
- [ ] Per-vertical landing pages (HVAC, plumbing, waste/recycling, pest control, landscaping, delivery, inspection, …) with vertical-specific copy and sourced no-show stats — **every stat links to its source; never fabricate**.
- [ ] Per-dispatch-integration landing pages (Jobber, Housecall Pro, ServiceTitan) — high-intent, low-competition queries surfacing the headline differentiator.
- [ ] `/vs/apptoto` and `/vs/appointment-reminder` comparison pages, built directly from `PRICING.md`'s comparison tables (HTML tables, AEO-favored).
- [ ] Problem-intent / blog content (how to reduce no-shows, reminder templates, TCPA-compliant appointment texts).
- [ ] Technical SEO: `sitemap.xml` + `robots.txt` from day one; `robots.txt` explicitly allows AI crawlers (GPTBot, PerplexityBot, ClaudeBot, Google-Extended); Schema.org (`SoftwareApplication`, `FAQPage`, `Product`/`Offer`); Core Web Vitals budget tracked.
- [ ] AEO: direct-answer opening (2–3 sentences with the actual number/answer) on every Q-shaped page; FAQ blocks; numeric specificity over vague claims.
- [ ] GEO: publish `llms.txt` at site root; list on aggregators (G2, Capterra, Software Advice, GetApp); consistent entity facts (name, pricing, category) across site, listings, and profiles.
- [ ] CTA hierarchy: primary "Start free trial" (no card), secondary "View plans & pricing", tertiary 3-minute demo; every page ends with the risk-reversal line.
- [ ] Measurement: Google Search Console (impressions/clicks/position), AI Overviews reporting, periodic manual GEO spot-checks.
- [ ] **Doc reconciliation:** ensure `PRICING.md` reflects the feature-parity model (MARKETING.md notes PRICING predates the parity decision) — docs must match what ships.
- [ ] **Tests:** pages render without JS (SSR); every stat links to a source; pricing table matches `PRICING.md`; comparison tables present as real HTML.

## Phase 9 — Launch Readiness

**Goal:** everything required before accepting real customer data and real notification traffic. Mirrors the AGENTS.md Launch Readiness Checklist.

- [ ] **Twilio A2P 10DLC:** brand + campaign registered (unregistered SMS gets throttled/blocked).
- [ ] **Privacy Policy + Terms of Service:** attorney-reviewed replacements of the `TERMS.md`/`PRIVACY.md` templates (operator Aperca LLC), published and linked from signup.
- [ ] **CAN-SPAM:** every notification email has unsubscribe link + physical mailing address (verify across all templates).
- [ ] **Data retention + deletion:** defined retention period; deletion flow for a business or its customers.
- [ ] **Subprocessor list:** maintained and available to business customers (Twilio, Resend, Stripe, Google/Microsoft, Railway).
- [ ] **Backups + DR:** automated Postgres backups with PITR; **restore procedure exercised at least once** (not just configured).
- [ ] **Staging environment:** mirrors production config, no real provider credentials / live traffic.
- [ ] **Monitoring + alerting:** Sentry error-rate alerts (active, not passive capture); pino structured logs searchable.
- [ ] **Load / burst test:** notification queue handles realistic spikes (hundreds of day-before reminders firing in the same minute) without drops or double-sends.
- [ ] **Health check:** Railway pointed at `/health`; verified to restart unhealthy deployments.
- [ ] **Security review pass:** tenant isolation, session/CSRF, webhook signature verification, rate limiting, secret handling — all confirmed in code, not assumed.
- [ ] **E2E critical paths green:** signup → connect calendar → import customers → first notification sent (and delivered/confirmed) end-to-end on staging.
- [ ] **Go/no-go sign-off** against this checklist before cutting over to real provider credentials and live traffic.

---

## Definition of Done (per phase)

- Phase goal met and verifiable in the running app (not just "tasks completed").
- Unit tests for core logic pass in CI; E2E for critical user paths where applicable.
- No tenant-isolation or compliance regressions (explicit check, not assumed).
- Deploys cleanly to Railway staging; `/health` green.
- Any deviation from the planned approach is noted (don't silently substitute stack/decisions).