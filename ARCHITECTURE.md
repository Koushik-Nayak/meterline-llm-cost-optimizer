# TokenPilot Architecture

## Overview

TokenPilot helps developers, founders and engineering teams
understand and reduce their LLM API spending.

AI is used only to extract workload information from natural
language. Pricing calculations and model recommendations are
handled by deterministic TypeScript functions.

## System diagram

    Visitor
       |
       v
    Next.js / React Interface
       |
       +-- Manual workload form <--> Browser local storage
       |
       +-- Plain-English input
              |
              v
           Parse workload API
              |
           Rate limiter
              |
           Daily budget reservation
              |
           Gemini API
              |
           Zod validation
              |
              v
           Editable workload form
              |
              v
    Cost engine <--- Model pricing catalogue
              |
              v
    Optimization engine
              |
              v
    Results dashboard
       |
       +-- Reports API -------> Supabase PostgreSQL
       |                              |
       |                              +-- Public report
       |                              +-- Dynamic OG image
       |
       +-- Leads API ---------> Supabase PostgreSQL
              |
              v
           Nodemailer SMTP
              |
              v
           Customer inbox

## Technology choices

| Technology | Purpose and reason |
| --- | --- |
| Next.js App Router | Combines frontend, API routes and server-rendered reports in one application |
| React | Supports interactive forms and dynamic results |
| TypeScript | Provides type safety for workload data and pricing calculations |
| Tailwind CSS | Enables responsive styling without prebuilt dashboard templates |
| Zod | Validates API inputs and structured AI responses at runtime |
| Gemini | Extracts structured workload information from natural language |
| Supabase PostgreSQL | Provides persistent storage, relational constraints and atomic operations |
| Recharts | Visualizes optimization savings |
| Nodemailer | Sends report emails through SMTP |
| Vitest | Provides fast automated testing |
| Vercel | Hosts the application and integrates with GitHub deployments |
| GitHub Actions | Automates linting, type checking and testing |

I chose Next.js because maintaining a separate frontend and
backend would introduce additional deployment complexity for
a six-day assignment.

TypeScript was particularly useful because the cost engine
depends on consistent model pricing and workload structures.

## Project structure

- src/app: Landing page, API routes, shared reports and metadata.
- src/components: Forms, dashboards, lead capture and sharing.
- src/data: Model catalogue and pricing information.
- src/lib: Calculation logic, AI integration and backend services.
- src/schemas: Runtime validation schemas.
- src/types: Shared TypeScript types.
- supabase/migrations: Database and security migrations.
- tests: Automated tests.
- .github/workflows: Continuous integration.

## Data flow

### Workload input

Users can enter multiple workloads manually or describe their
usage in plain English.

Manual form data is saved in browser local storage so that
refreshing the page does not remove the user's progress.

No account or email address is required to calculate savings.

### AI extraction

The description is submitted to POST /api/parse-workload.

The endpoint checks its rate limit, request size and input
schema. Before calling Gemini, it reserves an amount from
the daily AI budget.

Gemini receives extraction instructions and the supported
model catalogue.

The response is validated using Zod. Unknown model IDs,
invalid values and inconsistent inference references are
rejected.

Extracted values are displayed in the manual form. Inferred
fields are marked and users can edit them before calculation.

If extraction fails, the manual form remains available.

### Cost calculation

The baseline monthly cost is calculated as:

    Requests x (input tokens x input rate
              + output tokens x output rate) / 1,000,000

Prices are expressed in USD per million tokens.

The engine considers context-dependent pricing and known
model token limits where catalogue information is available.

No LLM call is required for this calculation.

### Optimization

The optimization engine evaluates the current model, eligible
lower-cost alternatives and supported routing strategies.

The calculation order is:

1. Calculate the original workload cost.
2. Evaluate model replacement or routing.
3. Apply supported batch discounts to eligible traffic.
4. Estimate caching savings on remaining non-batch traffic.
5. Select the lowest-cost eligible strategy.
6. Calculate monthly and annual savings.
7. Show committed capacity as a separate additional estimate.

Caching and batching are applied to separate traffic portions
to avoid counting both discounts on the same tokens.

Routing assumes that 30 percent of eligible requests can be
handled by a smaller model. The remaining 70 percent stays
on the current model.

This split is an illustrative assumption. Actual routing
eligibility would require workload-specific evaluation.

Committed capacity assumes a flat 20 percent discount
off the selected strategy's list-price expenditure.

The engine compares this offer with the cost after provider
caching and batch discounts. It selects the lower cost
without assuming that independent discounts can be stacked.

Only additional savings are attributed to committed
capacity. These savings remain separate from the headline
monthly and annual savings.

New reports store calculation version 2 in the result JSON.
Historical reports retain their original figures and display
an explanation of the earlier discount methodology.

This preserves existing report links without recalculating
historical results using newer pricing or assumptions.

Model quality tiers are engineering estimates informed by
the sources in MODEL_TIERS.md. They do not guarantee
equivalent performance on every production task.

### Results and lead capture

The dashboard displays current costs, optimized costs,
annual savings, individual recommendations and alternatives.

A shared savings policy determines the additional action:

- Above $1,000 monthly savings: Meterline consultation.
- Below $50 monthly savings: price-drop signup.
- At or below 5 percent potential savings: price-drop signup.
- Otherwise: standard report capture.

Consultation takes priority when conditions overlap.

The 5 percent threshold is a product assumption rather
than a benchmark-backed definition of efficiency.

Users can request a report email and optionally provide
company name, role and monthly spending information.

Consultation and price-drop preferences are stored as
separate lead purposes.

Meterline is fictional, so consultation requests do not
schedule actual appointments. Automated price monitoring
is not implemented.

### Report storage and sharing

POST /api/reports validates the workload and recalculates
the report on the server rather than trusting client-supplied
savings.

Custom workload names and line identifiers are replaced
with generic values before storage.

Each report receives a UUID-based public URL.

Public reports display model names, usage assumptions and
estimated savings without exposing lead contact details.

Dynamic Open Graph and Twitter images are generated from
the stored report.

Calculated results are stored as a snapshot rather than
recalculated every time someone visits the report.

## API endpoints

| Endpoint | Purpose |
| --- | --- |
| POST /api/parse-workload | Extract and validate workload information |
| POST /api/reports | Calculate and store a shareable report |
| POST /api/leads | Store contact details and send a report email |
| GET /reports/[id] | Display a saved public report |

## Database design

| Table | Purpose |
| --- | --- |
| reports | Sanitized workloads and calculated report snapshots |
| leads | Contact details, lead purpose and email status |
| rate_limits | Persistent request counters |
| ai_daily_usage | Daily AI spending reservations |

A lead references a saved report.

A unique constraint on report ID, normalized email and
lead purpose prevents duplicate submissions.

Row-level security is enabled on the application tables.
Application database access uses the server-side service role.

Rate limiting and AI budget reservations use atomic database
operations to prevent concurrent requests from bypassing limits.

## Security and abuse protection

Secrets are stored in server-side environment variables.

The Gemini API key, Supabase secret key and SMTP credentials
are not intentionally exposed to the client bundle.

Server-only modules prevent accidental client imports of
backend integrations.

Request bodies are size-limited before JSON parsing.

| Endpoint | Request limit | Body limit |
| --- | --- | --- |
| AI intake | 5 per minute per IP | 32 KiB |
| Report creation | 10 per minute per IP | 64 KiB |
| Lead capture | 3 per 10 minutes per IP | 8 KiB |

Production IP identification uses Vercel's forwarded
client IP header. IP identifiers are hashed with a
server-side salt before storage.

The fixed-window rate limiter can allow bursts near
window boundaries.

If the database cannot verify a rate limit or budget,
the protected operation fails rather than proceeding unchecked.

Public API activation is controlled through environment
configuration.

## Bounding AI cost and latency

AI is used only for workload extraction.

The current application limits are:

- Maximum description: 4,000 characters.
- Maximum extracted workload lines: 10.
- Maximum generated output: 4,096 tokens.
- Server-side AI timeout: 60 seconds.
- Client-side extraction timeout: 65 seconds.
- SDK attempts: 1.
- Daily reservation budget: $5.
- Reservation per request: $0.40.

The application reserves a conservative estimated maximum
request cost before calling Gemini.

Reservations are not refunded after failed or inexpensive
requests.

At $0.40 per reservation, at most 12 requests can be
admitted during a UTC day.

This protection depends on the configured model, its
pricing and all requests passing through the protected
application endpoint.

Pricing changes require reviewing the reservation amount.

When the daily budget is exhausted, users receive a clear
message and can continue using manual input.

## Email delivery

Report emails are sent using Nodemailer and Gmail SMTP.

The database records whether the sending operation succeeded
or failed. Successful SMTP acceptance does not guarantee
inbox delivery.

A failed email does not remove the saved lead.

Duplicate submissions do not automatically resend emails.

Gmail SMTP was selected because a custom sending domain
was not available during development. This differs from
the email providers named in the assignment.

A production launch should use a dedicated transactional
email provider with verified sender identity, delivery
webhooks and controlled retries.

## Performance

The landing page is rendered as a server component.

Interactive optimizer functionality is isolated in a
client component.

AI intake, results and sharing components are dynamically
loaded to reduce unnecessary initial JavaScript.

An earlier production mobile Lighthouse audit returned
100 for performance, accessibility and best practices.

This was a landing-page audit, not a guarantee for every
route or future deployment.

## Scaling to 10,000 reports per day

At 10,000 reports per day, the average creation rate would
be approximately 0.12 reports per second.

Peak traffic, database growth and external service limits
would matter more than the daily average.

Before scaling, I would:

1. Use a production database plan with connection pooling,
   backups and monitored query performance.

2. Add indexes based on actual query patterns and introduce
   retention policies for old reports and rate-limit records.

3. Move email delivery into a background queue so SMTP
   response time does not delay lead submissions.

4. Add idempotency keys to report creation and email jobs.

5. Cache public reports and social images where privacy
   and freshness requirements allow.

6. Introduce a distributed rate limiter if database
   counter traffic becomes a bottleneck.

7. Version the pricing catalogue and introduce scheduled
   verification of provider prices.

8. Monitor request latency, errors, AI usage, email delivery
   and conversion metrics.

9. Evaluate model recommendations using representative
   customer workloads and measured quality results.

10. Keep manual calculations available independently
    of AI service availability.

The current $5 daily AI budget is intentionally restrictive.
Large-scale AI intake would require a separate business
decision about funding and per-user usage limits.

## Known limitations

- Model quality tiers are estimates rather than guarantees.
- Provider pricing requires periodic verification.
- Cache hit rates and routing splits are assumptions.
- Some model limits and pricing capabilities are not fully known.
- DeepSeek currently has two catalogue entries.
- SMTP acceptance does not guarantee inbox placement.
- Automated price alerts are not implemented.
- Consultation requests do not schedule appointments.
- Public report links can be viewed by anyone who obtains them.
- Stored report results would benefit from additional runtime
  validation when retrieved from the database.
