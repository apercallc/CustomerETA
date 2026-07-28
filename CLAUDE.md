# CLAUDE.md — CustomerETA

This is the Claude Code entry point for this repo. The full engineering knowledge base (stack, architecture principles, workflow expectations, deployment) lives in [`AGENTS.md`](./AGENTS.md) — read it before doing any planning or implementation work here. Product scope lives in [`readme.md`](./readme.md).

## Claude Code-specific notes

- **Status:** pre-implementation, docs-only. No application code exists yet. Don't scaffold or write code without first going through design (brainstorming skill) for anything beyond a trivial change.
- **Deployment target is Railway.** When deployment work starts, use the `use-railway` skill / Railway MCP rather than raw CLI guesswork.
- **Testing is a hard requirement**, not a nice-to-have — see AGENTS.md's Workflow Expectations. Notification scheduling, timezone math, opt-out handling, duplicate-prevention, and billing/webhook logic need unit tests alongside implementation.
- **Multi-tenancy and SMS compliance (TCPA/10DLC opt-out) are non-negotiable requirements**, not later cleanup — see AGENTS.md's Architecture Principles. Flag any implementation that skips tenant scoping or opt-out checks.
- Follow the phase roadmap in `readme.md` — don't build later-phase features before their dependencies (e.g. notifications before auth + multi-tenant data model) exist.
