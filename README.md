# TokenPilot — LLM Cost Optimizer

TokenPilot helps developers, engineering teams and founders reduce their LLM API costs through workload analysis and model recommendations. It combines AI-powered workload extraction with a deterministic cost engine to generate actionable savings estimates and shareable reports.

Built for the Credex Web Development Internship assignment — Meterline.

[Live Application](https://tokenpilot-black.vercel.app/) | [Demo Video – Credex Assignment](https://www.loom.com/share/8cdf2512e7f7470589a1070d1967def9)

- **Live URL:** https://tokenpilot-black.vercel.app/
- **Demo video:** https://www.loom.com/share/8cdf2512e7f7470589a1070d1967def9


![TokenPilot](docs/screenshots/landing-page.png)

## Features

- Manual workload configuration with browser persistence.
- AI-powered workload extraction with editable review.
- 19 models across six provider categories.
- Model recommendations based on task, quality and pricing.
- Prompt caching, batch processing and routing optimization.
- Separate committed-capacity discount comparison.
- Monthly and annual savings estimates with interactive charts.
- Email reports, consultation requests and price-drop interest capture.
- Anonymized public reports with dynamic social previews.
- Persistent rate limiting and daily AI budget protection.

## Screenshots

### Workload Configuration

![Workload input](docs/screenshots/workload-input.png)

### Optimization Dashboard

![Optimization results](docs/screenshots/optimization-results.png)

<details>
<summary>View model recommendations</summary>

![Model recommendations](docs/screenshots/model-recommendations.png)

</details>

<details>
<summary>View AI workload extraction</summary>

![AI extraction](docs/screenshots/ai-extraction.png)

</details>

<details>
<summary>View lead capture and public reports</summary>

![Lead capture](docs/screenshots/lead-capture.png)

![Shared report](docs/screenshots/shared-report.png)

</details>

<details>
<summary>View mobile experience</summary>

<p align="center">
  <img src="docs/screenshots/mobile-landing.png" alt="Mobile landing page" width="280">
  <img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="280">
</p>

</details>

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, Lucide React |
| Charts | Recharts |
| AI | Google Gemini API |
| Validation | Zod |
| Database | Supabase PostgreSQL |
| Email | Nodemailer, Gmail SMTP |
| Testing | Vitest |
| CI/CD | GitHub Actions, Vercel |

## Getting Started

### 1. Clone and install

Requires Node.js 24 (recommended), npm and Git.

    git clone https://github.com/Koushik-Nayak/meterline-llm-cost-optimizer.git
    cd meterline-llm-cost-optimizer
    npm ci

### 2. Configure environment variables

    cp .env.example .env.local

| Variable | Purpose |
| --- | --- |
| GEMINI_API_KEY | AI extraction API key |
| GEMINI_MODEL | Gemini extraction model |
| SUPABASE_URL | Database project URL |
| SUPABASE_SECRET_KEY | Server-side database key |
| SMTP_HOST | Email server hostname |
| SMTP_PORT | Email server port |
| SMTP_USER | Email account |
| SMTP_APP_PASSWORD | SMTP application password |
| EMAIL_FROM | Report sender address |
| APP_URL | Application base URL |
| RATE_LIMIT_SALT | Rate-limit hashing secret |
| ENABLE_PUBLIC_APIS | Production API activation |

Generate a rate-limit salt using:

    openssl rand -hex 32

For Gmail SMTP, use smtp.gmail.com, port 465 and a Google application password.

Keep all credentials server-side. Never commit `.env.local`.

### 3. Database setup

Create a Supabase project and execute the migrations in `supabase/migrations/` in chronological order:

1. 202612150001_initial_schema.sql
2. 202612160001_api_security.sql
3. 202612160002_unique_leads.sql
4. 202612160003_lead_purpose.sql

### 4. Run locally

    npm run dev

Open http://localhost:3000.

Manual optimization works without an LLM API key. AI extraction, report sharing and email delivery require their respective backend credentials.

## Deployment

1. Import the repository into Vercel.
2. Select the Next.js framework preset.
3. Configure the environment variables.
4. Set APP_URL to the production URL.
5. Set ENABLE_PUBLIC_APIS=true and enable Vercel system environment variables.
6. Complete the Supabase migrations and deploy.

## Decisions

| Decision | Reason and trade-off |
| --- | --- |
| Next.js full-stack architecture | Simplifies deployment and shared TypeScript code, but introduces framework and serverless dependencies. |
| Deterministic cost engine | Keeps calculations reproducible and testable instead of relying on LLM arithmetic, but requires maintaining pricing data. |
| Conservative optimization | Avoids unsupported discounts and double-counting, although some potential savings may be underestimated. |
| Database-backed security controls | Provides consistent rate limits and atomic budget reservations across serverless instances, at the cost of additional database requests. |
| Gmail SMTP | Enables working email delivery without purchasing a domain, but has deliverability and sending-limit constraints. This differs from the dedicated transactional providers suggested in the brief. |

## Testing

194 automated tests across 13 test files cover pricing, optimization, model eligibility, AI validation, request limits, budget protection and lead handling.

    npm run lint
    npx next typegen
    npx tsc --noEmit
    npm test
    npm run build

GitHub Actions automatically runs lint, type checking and tests.

[View CI runs](https://github.com/Koushik-Nayak/meterline-llm-cost-optimizer/actions)

## Performance

Mobile Lighthouse audit — December 17, 2026.

| Category | Required | Achieved |
| --- | ---: | ---: |
| Performance | 85 | 99 |
| Accessibility | 90 | 100 |
| Best Practices | 90 | 100 |
| SEO | - | 100 |

<details>
<summary>View Lighthouse audit</summary>

![Lighthouse mobile audit](docs/screenshots/lighthouse-mobile.png)

</details>

## Security

Server-side secrets, schema validation, request size limits, database-backed rate limiting, duplicate lead protection and anonymized public reports are implemented.

AI extraction uses a $5 daily reservation budget, with $0.40 reserved per request and a maximum of 12 accepted reservations per UTC day.

## Known Limitations

- Pricing is maintained in a versioned catalogue rather than fetched live.
- Model quality tiers and routing assumptions require workload-specific validation.
- DeepSeek has two verified model entries rather than three distinct tiers.
- Unverified caching opportunities are excluded.
- Gmail SMTP is a demonstration-stage email solution.
- Consultation and price-drop preferences capture interest; automated scheduling and price alerts are not implemented.
- Meterline's assumed 20% committed-capacity discount is illustrative.

## Documentation

| Document | Description |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design and scaling |
| [BUILD_LOG.md](BUILD_LOG.md) | Daily development progress |
| [TESTS.md](TESTS.md) | Test inventory |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Official pricing references |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Model quality classifications |
| [PROMPTS.md](PROMPTS.md) | AI prompts and validation |
| [GTM.md](GTM.md) | Go-to-market strategy |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | Business economics |
| [LANDING_COPY.md](LANDING_COPY.md) | Product messaging |
| [METRICS.md](METRICS.md) | Product measurement strategy |

## Author

Koushik Y R — [GitHub](https://github.com/Koushik-Nayak)
