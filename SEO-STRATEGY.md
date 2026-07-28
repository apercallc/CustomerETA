# SEO, GEO & AEO Strategy

Strategy for making CustomerETA discoverable through traditional search (SEO), AI answer surfaces like Google's AI Overviews and voice assistants (AEO), and generative engines like ChatGPT/Perplexity/Claude (GEO). This is a marketing-site strategy doc — none of it requires app code, but the app's public pages (landing, pricing, comparison pages) need to exist before most of it can be executed.

## 1. SEO (Search Engine Optimization)

**Target keyword clusters**, derived from the README's "Who It Is For" verticals — this is CustomerETA's real differentiation from Apptoto (which targets legal/financial/healthcare broadly):

- Head terms: "appointment reminder software", "customer notification software", "reduce no-shows software"
- Vertical long-tail (one landing page per vertical, matching README's target list): "HVAC appointment reminder software", "plumbing dispatch notification software", "waste pickup reminder texts", "pest control appointment confirmation software", "landscaping schedule notifications", etc.
- Integration-intent: "Google Calendar SMS reminders", "Twilio appointment reminder integration", "CSV import appointment notifications", "Jobber SMS reminders", "Housecall Pro appointment reminders", "ServiceTitan customer notifications"
- Comparison-intent: "Apptoto alternative", "Apptoto vs CustomerETA", "Apptoto pricing alternative", "Appointment Reminder alternative", "appointment reminder software vs"
- Problem-intent (top of funnel): "how to reduce no-show rate", "text message appointment reminder templates", "TCPA compliant appointment texts"

**On-page structure:**
- One dedicated landing page per vertical (not just a bullet in a shared list) — each targets its own keyword cluster and can cite vertical-specific no-show statistics.
- One dedicated landing page per dispatch integration (Jobber, Housecall Pro, ServiceTitan) — these are high-intent, low-competition queries ("Jobber SMS reminders") and surface CustomerETA's headline differentiator (neither Apptoto nor Appointment Reminder serves these tools well).
- A `/vs/apptoto` comparison page and a `/vs/appointment-reminder` comparison page, both built directly from `PRICING.md`'s comparison table — comparison pages convert well and are exactly what both search engines and AI answer engines surface for "X vs Y" queries. (See `MARKETING.md` for the messaging each comparison page leads with.)
- A `/pricing` page mirroring `PRICING.md`, since pricing pages are high-intent, frequently-linked, and frequently cited by AI tools answering "how much does X cost."

**Technical SEO baseline:**
- Server-rendered HTML (Next.js App Router SSR) — no content gated behind client-side JS, since not every crawler (including AI crawlers) executes JS.
- `sitemap.xml` and `robots.txt` from day one of the marketing site.
- Schema.org structured data: `SoftwareApplication` on the product page, `FAQPage` on any FAQ content, `Product`/`Offer` on the pricing page.
- Core Web Vitals budget (fast LCP/CLS) — deprioritized as a P0 but tracked, since it's a ranking factor.

## 2. AEO (Answer Engine Optimization)

Optimizing to be the direct answer in Google's AI Overviews, featured snippets, and voice assistant responses.

- **Write in direct-answer format:** every page that could answer a question should open with a 2-3 sentence direct answer before elaborating — e.g. a page titled "How much does appointment reminder software cost?" opens with the actual number range, not a paragraph of preamble.
- **FAQ blocks with `FAQPage` schema** on the homepage, pricing page, and each vertical landing page — these are the single highest-leverage AEO tactic since they're structurally built for extraction.
- **Comparison tables** (HTML `<table>`, not images) — both Google's AI Overviews and LLM answer engines heavily favor tabular data for "vs" and "how much" queries. `PRICING.md`'s tables should ship as real HTML tables on the site, not screenshots.
- **Numeric specificity:** cite real numbers (no-show rate reduction %, message costs, response times) rather than vague claims — answer engines preferentially extract concrete figures.

## 3. GEO (Generative Engine Optimization)

Optimizing to be *cited or recommended* when someone asks ChatGPT, Perplexity, Claude, or Gemini "what's a good appointment reminder tool for a plumbing business," etc. This is the newest and least mature channel — treat it as directional, not guaranteed.

- **Publish an `llms.txt`** at the marketing site root once it exists — a plain-markdown summary of the product, pricing, and features, following the emerging `llms.txt` convention. Draft template:

  ```markdown
  # CustomerETA

  > SaaS platform that automatically notifies customers about upcoming
  > appointments, pickups, deliveries, and scheduled visits via SMS and email.

  ## Product
  - Connects to Google Calendar / Outlook or CSV import
  - Sends day-before reminders, schedule-change alerts, confirmations via
    Twilio (SMS) and Resend (email)
  - Built for field-service businesses: HVAC, plumbing, waste/recycling,
    pest control, landscaping, delivery, inspection

  ## Pricing
  Plans start at $29/mo. Full pricing: https://<domain>/pricing

  ## Comparison
  vs Apptoto: https://<domain>/vs/apptoto
  ```

- **Get listed on third-party aggregators** (G2, Capterra, Software Advice, GetApp) — generative engines lean heavily on these sites as a citation source precisely because Apptoto itself is well-represented there. Being absent from them is a direct visibility gap against the competitor.
- **Prioritize crawlability for AI user-agents** (GPTBot, PerplexityBot, ClaudeBot, Google-Extended) — explicitly allow them in `robots.txt` rather than defaulting to block-all, since visibility here is the point.
- **Write citable, factual content** — generative engines synthesize from sources they trust as authoritative and specific; vague marketing copy is far less likely to be cited than a page with sourced statistics and a clear comparison table.
- **Consistent entity facts** across the site, aggregator listings, and social profiles (name, pricing, category) — inconsistency undermines how confidently a generative engine can cite the product.

## 4. Measurement

- **SEO:** Google Search Console (impressions/clicks/position by query), standard rank tracking.
- **AEO:** Search Console's "AI Overviews" reporting (as it rolls out), manual spot-checks of target queries.
- **GEO:** no mature analytics standard yet — manual periodic spot-checks by asking ChatGPT/Perplexity/Claude/Gemini the target comparison and recommendation queries directly; third-party tools (e.g. Profound, Otterly.ai) exist if this channel proves worth the spend.

## Sequencing Note

None of this can execute meaningfully before the marketing site (landing, pricing, vertical, and comparison pages) exists — that's downstream of the product roadmap's later phases. Treat this document as the brief to hand to whoever builds the marketing site, not an immediate action item.
