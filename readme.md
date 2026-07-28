# CustomerETA

CustomerETA is a SaaS platform that helps service businesses automatically notify customers about upcoming appointments, pickups, deliveries, and scheduled visits.

Businesses can connect their calendar or dispatch system and send customers notifications by text, email, or both.

> **Status:** Pre-implementation. This repository currently contains planning and documentation only. See [`AGENTS.md`](./AGENTS.md) for the engineering knowledge base (stack, architecture, conventions, roadmap) and [`CLAUDE.md`](./CLAUDE.md) for the Claude Code entry point.

## How It Works

1. A business creates an account.
2. The business connects a calendar or dispatch tool.
3. Customer and appointment information is imported.
4. The business chooses when notifications should be sent.
5. CustomerETA automatically sends the notifications.
6. Delivery status and customer responses appear in the dashboard.

## Features

* Customer and contact management
* Text notifications with Twilio
* Email notifications with Resend
* Text only, email only, or both
* Google Calendar integration
* Microsoft Outlook integration
* CSV schedule imports
* API and webhook support
* Custom message templates
* Appointment confirmations
* Reschedule requests
* Delivery and failure tracking
* Team accounts and permissions
* Subscription billing
* Notification usage tracking
* Reply-keyword handling (CONFIRM, RESCHEDULE, CANCEL, STOP/START)
* Per-customer notification preferences (channel, quiet hours)
* Audit log / activity history per business
* Delivery analytics (send, delivery, and response rates)
* Webhook signature verification for inbound and outbound events

## Example Notifications

CustomerETA can send notifications when:

* An appointment is scheduled
* A visit is coming tomorrow
* A driver is on the way
* A technician is delayed
* A schedule changes
* A visit is canceled
* A service is completed
* A service could not be completed

## Who It Is For

CustomerETA can be used by:

* Waste and recycling companies
* Oil pickup companies
* HVAC businesses
* Plumbers
* Electricians
* Pest-control companies
* Cleaning companies
* Landscaping companies
* Delivery companies
* Maintenance companies
* Mobile service providers
* Inspection companies

## Non-Functional Requirements

These are treated as first-class requirements, not later cleanup:

* **Multi-tenant data isolation** — every business's data (customers, appointments, messages) must be strictly scoped and unable to leak across tenants.
* **SMS compliance (TCPA / 10DLC)** — opt-out (STOP/START) handling, quiet-hour restrictions, and 10DLC registration are required before any production SMS traffic, not optional add-ons.
* **Timezone-aware scheduling** — appointment times and reminder windows (e.g. "day-before") are computed in the customer's local timezone, not the server's or business's.
* **Reliable background processing** — notification scheduling, retries, and reminder dispatch run through a background job queue, not inline in request handlers, so a slow provider or crash can't drop a customer notification.
* **Duplicate-send prevention** — enforced at the job/queue level (idempotency keys), not just application logic.
* **Observability** — structured logging and error tracking so failed sends and integration errors are visible, not silent.
* **Rate limiting** — on public API and webhook endpoints to prevent abuse and provider-side throttling.
* **Automated testing** — unit test coverage is required for notification logic, scheduling logic, and billing/webhook handling before those paths ship.

## Recommended Technology

* Next.js (App Router) + TypeScript
* PostgreSQL with Prisma ORM
* Redis + BullMQ (background jobs / notification queue)
* Auth.js (NextAuth) for authentication
* Tailwind CSS + shadcn/ui for the UI layer
* Twilio (SMS)
* Resend (email)
* Stripe (subscriptions/billing)
* Google Calendar API
* Microsoft Graph API
* Vitest (unit tests) + Playwright (E2E)
* Sentry (error tracking) + pino (structured logging)
* GitHub Actions (CI: lint + test on every PR)
* Railway (hosting, Postgres, Redis, deploys)

## Basic Architecture

```text
Calendar or Dispatch Tool
          |
          v
      CustomerETA
          |
   +------+------+
   |             |
   v             v
 Text Message   Email
   |             |
   +------+------+
          |
          v
 Customer Response and Delivery Status
```

## MVP

The first version should include:

* User registration and login
* Business accounts
* Stripe subscriptions
* Customer management
* Google Calendar integration
* CSV schedule imports
* Twilio text messages
* Resend emails
* Day-before reminders
* Schedule-change notifications
* Confirmation links
* Delivery-status dashboard
* Duplicate-message prevention
* SMS opt-out (STOP/START) handling
* Timezone-aware reminder scheduling
* Background job queue for scheduling and retries
* Basic unit test coverage (notifications, scheduling, billing webhooks)

## Roadmap

Development is sequenced into phases, each building on the last:

1. **Foundation** — Next.js/TS scaffold, Postgres schema, auth + business accounts, Railway deploy pipeline, test infra, base UI shell
2. **Customers & Scheduling** — customer/contact management, CSV import, appointment data model
3. **Notifications Engine** — Twilio SMS + Resend email, templates, day-before reminders, confirmation links, duplicate-send prevention, opt-out handling
4. **Calendar Integration** — Google Calendar first, Microsoft Outlook next
5. **Billing** — Stripe subscriptions, usage tracking and limits
6. **Dashboard & Status** — delivery status, customer responses, team accounts/permissions, audit log
7. **API & Webhooks** — public API, outbound webhooks, webhook signature verification

## Environment Variables

```env
DATABASE_URL=
REDIS_URL=

AUTH_SECRET=
APP_URL=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

RESEND_API_KEY=
RESEND_FROM_EMAIL=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
```

## Local Development

```bash
pnpm install
pnpm dev
```

```bash
pnpm test   # unit tests (Vitest)
pnpm lint   # ESLint
```

## Product Goal

> Connect your schedule and automatically keep customers informed through text and email.

## License

Proprietary software. All rights reserved.
