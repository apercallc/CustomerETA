# CLAUDE.md — CustomerETA

This is the Claude Code entry point for this repo. The full engineering knowledge base (stack, architecture principles, workflow expectations, deployment) lives in [`AGENTS.md`](./AGENTS.md) — read it before doing any planning or implementation work here. Product scope lives in [`readme.md`](./readme.md).

## Claude Code-specific notes

- **Status:** pre-implementation, docs-only. No application code exists yet. Don't scaffold or write code without first going through design (brainstorming skill) for anything beyond a trivial change.
- **Deployment target is Railway.** When deployment work starts, use the `use-railway` skill / Railway MCP rather than raw CLI guesswork.
- **Testing is a hard requirement**, not a nice-to-have — see AGENTS.md's Workflow Expectations. Notification scheduling, timezone math, opt-out handling, duplicate-prevention, and billing/webhook logic need unit tests alongside implementation.
- **Multi-tenancy and SMS compliance (TCPA/10DLC opt-out) are non-negotiable requirements**, not later cleanup — see AGENTS.md's Architecture Principles. Flag any implementation that skips tenant scoping or opt-out checks.
- **Legal/compliance pages and launch-readiness items are real requirements, not polish** — see `readme.md`'s Legal & Compliance section and AGENTS.md's Launch Readiness Checklist (10DLC registration, Privacy Policy/ToS, CAN-SPAM footers, tested backups, staging env, alerting). Don't treat these as skippable because they're not "code." Draft legal docs (`TERMS.md`, `PRIVACY.md`, operator Aperca LLC) are templates requiring attorney review — don't treat them as final.
- **Pricing, competitive positioning, marketing, and SEO/GEO/AEO are documented, not ad-hoc** — see `PRICING.md` (Apptoto + Appointment Reminder comparison, tier structure), `MARKETING.md` (go-to-market strategy), and `SEO-STRATEGY.md`. Four competitor features were added to scope (two-way inbox, bulk messaging, multi-step reminder sequences, field-service dispatch integrations — Jobber/Housecall Pro/ServiceTitan). Voice-call reminders, a self-booking portal, in-app payments, review requests, and a native mobile app remain deliberately out of scope (per `PRICING.md`); don't build them unless the roadmap explicitly adds them.
- Follow the phase roadmap in `readme.md` — don't build later-phase features before their dependencies (e.g. notifications before auth + multi-tenant data model) exist.
