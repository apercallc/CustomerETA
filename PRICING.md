# Pricing & Competitive Positioning

> Working draft for product/pricing strategy. Not yet published anywhere customer-facing.

## Positioning vs. Apptoto and Appointment Reminder

Two named competitors: [Apptoto](https://www.apptoto.com) and [Appointment Reminder](https://appointmentreminder.com/). Researched pricing (as of 2026):

| | Apptoto | Appointment Reminder | CustomerETA |
|---|---|---|---|
| Entry price | ~$30–39/mo base | $29/mo (400 reminders) | **$29/mo** (see tiers below) |
| Model | Credit pool split across SMS/voice/email; $0.12/credit overages | Reminder count (SMS/voice); **emails free & unlimited** | **Pooled notification allowance, flat overage** — no per-channel credit splitting |
| Feature parity across tiers | No — add-ons and tier gating | **Yes — only volume differs** | **Yes — only volume differs** (adopted from Appointment Reminder) |
| Additional users | +$10/mo each | Unlimited on all tiers | Unlimited on all tiers |
| Voice reminders | Included | Included | **Not in scope** (deliberate — see Gaps) |
| Online booking portal | Included | Included | **Not in scope** (deliberate) |
| Two-way messaging inbox | Included | Included | **Included** (core 4) |
| Bulk / mass messaging | Included | Included | **Included** (core 4) |
| Multi-step reminder sequences | Included | Included | **Included** (core 4) |
| Field-service dispatch integrations | Salesforce/Clio (wrong verticals) | Google/Outlook only | **Jobber, Housecall Pro, ServiceTitan** (core 4 — our wedge) |
| Reputation management | $39/mo add-on | Not core | Not in scope (deliberate) |
| White-glove onboarding | $499 one-time | Self-serve, "3-minute setup" | Self-serve, 3-minute setup; white-glove at Enterprise |
| International SMS | Halves credit pool | 230+ countries, multi-currency | Flat rate, no penalty multiplier |
| Free trial | 30 days | 14 days, no card | 14 days, no card |
| Risk reversal | Standard | "No hidden fees, no contracts, no per-text surcharges, never cut off mid-month" | Same, adopted |
| HIPAA + BAA | At 16+ calendars | All tiers | Enterprise tier |

**The pitch:** Apptoto forces credit math across three channels and upsells table-stakes features; Appointment Reminder proved that "one number, volume is the only knob" wins. CustomerETA adopts Appointment Reminder's simplicity model, undercuts Apptoto's complexity, and adds the thing neither has — fit for field-service dispatch (HVAC, plumbing, waste, pest control, landscaping, delivery, inspection) rather than clinics and salons.

## Proposed Tiers

Feature parity across all tiers — **only notification volume and price differ** (model adopted from Appointment Reminder, see `MARKETING.md`). Every tier includes: SMS + email, two-way messaging inbox, bulk/mass messaging, multi-step reminder sequences, confirmation links, opt-out (STOP/START), Google Calendar + Outlook, field-service dispatch integrations (Jobber, Housecall Pro, ServiceTitan), CSV import, custom templates, online status dashboard, team accounts, audit log, API + webhooks.

| | Starter | Growth | Business | Enterprise |
|---|---|---|---|---|
| Price | $29/mo | $79/mo | $179/mo | Custom |
| Notifications/mo (SMS + email pooled) | 400 | 1,500 | 5,000 | Custom |
| Overage rate | $0.05/notification | $0.05/notification | $0.04/notification | Negotiated |
| Users | Unlimited | Unlimited | Unlimited | Unlimited |
| Calendar connections | Unlimited | Unlimited | Unlimited | Unlimited |
| White-glove onboarding | — | — | Included | Included |
| Multi-location / multi-business | — | — | ✓ | ✓ |
| HIPAA BAA | — | — | — | ✓ |
| Support | Email | Email + chat | Priority | Dedicated + SLA |

Annual billing: **pay for 11, get 12** (≈ one month free). Free 14-day trial, no credit card. No setup fees, no per-text surcharges, no contracts, cancel anytime. **We never cut off reminders mid-month** — overage is billed, never blocked.

## Open Pricing Questions

- Confirm actual provider costs (Twilio SMS, Resend email) per-unit before finalizing overage rates and included volumes — the numbers above are illustrative and must be checked against real margin.
- Voice-call reminders: both competitors include them; CustomerETA has deliberately excluded voice for now (see Gaps). If added later, voice minutes cost materially more than SMS/email and need their own cost-basis and tier-allocation analysis.
- HIPAA BAA (both competitors offer it) is a meaningful checkbox for healthcare-adjacent field-service verticals (e.g. mobile phlebotomy, in-home care) — evaluate demand before committing engineering time.

## Competitive Feature Gaps to Track

Features the competitors have that CustomerETA does **not** — deliberately excluded, tracked so the decision stays explicit:

- **Voice call reminders** — both Apptoto and Appointment Reminder include phone-call reminders; CustomerETA is SMS + email only. Deliberate exclusion for MVP simplicity and cost; revisit if field-service demand (older demographics, waste/recycling) justifies the per-unit cost.
- **Online booking/scheduling portal** — both competitors let end-customers self-book; CustomerETA is reminder-only (calendar/dispatch → notify), not booking. Deliberate — field service is dispatch-driven, not self-serve-booking.
- **Payments (deposits, co-pays, no-show fees)** — Apptoto processes payments tied to appointments; not in CustomerETA scope. Deliberate — adds Stripe payment-flow complexity; revisit if no-show-fee collection becomes a priority.
- **Post-service review requests ("reputation management")** — Apptoto charges $39/mo for this; not in CustomerETA scope. Deliberate; candidate for a later add-on tier.
- **Native mobile app** — Apptoto ships iOS/Android; not in CustomerETA scope. Deliberate; a dispatcher/technician app is a candidate post-MVP, but the responsive web dashboard covers the field in the interim.
- **Salesforce / Clio CRM integrations** — Apptoto targets legal/financial verticals with CRM-specific integrations; CustomerETA is calendar/dispatch-focused for field-service verticals instead. This is a deliberate differentiation, not a gap.

### Features adopted from competitors (the "core 4")

These were competitor features evaluated as high-value for field service and **added to scope**:

- **Two-way messaging inbox** — extends reply-keyword handling to a full read/reply inbox for free-text customer responses.
- **Bulk / mass messaging** — route delays, weather cancellations, holiday schedules, seasonal recalls.
- **Multi-step reminder sequences** — configurable sequences (e.g. 2 days before → morning-of → 1 hour before) instead of a single day-before message; this is the actual mechanism behind the no-show-reduction stats.
- **Field-service dispatch integrations** — Jobber, Housecall Pro, ServiceTitan (the tools field-service businesses run on), not just Google/Outlook calendars. Neither competitor serves these well — this is CustomerETA's wedge.
