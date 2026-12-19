# Automated Testing

## Overview

TokenPilot uses Vitest to test deterministic calculations,
input validation, security helpers and business rules.

As of December 18, 2026, the project has 194 passing
automated tests across 13 test files.

## Running the tests

Install dependencies:

    npm ci

Run the complete suite:

    npm test

Run tests in watch mode:

    npm run test:watch

Run a specific test file:

    npx vitest run tests/optimization-engine.test.ts

Run lint and TypeScript verification:

    npm run lint
    npx next typegen
    npx tsc --noEmit

## Test inventory

| Test file | Tests | Coverage |
| --- | ---: | --- |
| tests/cost-engine.test.ts | 10 | Baseline calculations, token costs, workload totals, invalid inputs, token limits, boundary values and zero output tokens |
| tests/optimization-engine.test.ts | 19 | Optimization strategies, routing and prevention of double-counting |
| tests/pricing.test.ts | 17 | Token pricing, context pricing, caching and batch calculations |
| tests/model-catalogue.test.ts | 35 | Catalogue structure, provider tier coverage, model lookup, context pricing and cache eligibility |
| tests/model-quality.test.ts | 6 | Task compatibility and quality eligibility |
| tests/token-limits.test.ts | 21 | Input, output and context limits |
| tests/ai-intake.test.ts | 15 | Structured AI output, inferred fields and invalid responses |
| tests/request-body.test.ts | 8 | Request size, content type and JSON parsing |
| tests/ai-budget.test.ts | 6 | Budget reservations, unsupported models and failure handling |
| tests/lead-service.test.ts | 20 | Lead storage, duplicate protection, email failures and eligibility |
| tests/savings-policy.test.ts | 13 | Savings thresholds and overlapping recommendation conditions |
| tests/deepseek-pricing.test.ts | 8 | Peak pricing, cache eligibility, batch restrictions and token limits |
| tests/together-pricing.test.ts | 16 | Published prices, context limits, cache and batch eligibility, quality policy |
| Total | 194 | |

## Cost engine coverage

The calculation and optimization tests verify that:

- Token prices are converted correctly from per-million rates.
- Multiple workload lines contribute to the overall cost.
- Invalid workloads and unknown models are rejected.
- Recommendations respect task and quality requirements.
- Caching and batching apply to separate traffic portions.
- Savings are not counted twice.
- Committed capacity remains separate from headline savings.

These tests validate calculation logic. They do not prove
that external provider prices or quality estimates are correct.

Pricing and benchmark accuracy require independent
source verification.

## AI validation coverage

AI intake tests exercise the validation schema without
making paid external LLM requests.

They check structured workload data, model identifiers,
numeric constraints and inference metadata.

Invalid AI responses must not reach the cost engine as
trusted workload data.

## Security and failure coverage

Request-body tests verify that oversized or malformed
requests are rejected.

AI budget tests verify that requests are blocked when
budget reservation fails or the database returns an
unexpected result.

Lead-service tests use mocked database and email
integrations to verify submission and failure behavior.

Error messages printed during intentional failure tests
are expected and do not indicate failing tests.

## Manual integration testing

| Flow | Observed result |
| --- | --- |
| Manual workload calculation | Dashboard generated |
| AI workload extraction | Editable structured workload returned |
| Report creation | Report stored and shareable URL generated |
| Public report | Saved results displayed without contact details |
| Dynamic social images | Open Graph and Twitter images generated |
| Report email | Email received and report link opened |
| Duplicate lead submission | Existing lead reused without another email |
| Rate limiting | Excess requests rejected |
| Concurrent rate limiting | Configured database limit respected |
| Concurrent AI reservations | Daily reservation limit respected in isolated database test |
| Consultation request | Lead stored with meterline-call purpose |
| Price-drop signup | Lead stored with price-drop purpose |
| Shared report price-drop form | Form displayed correctly |
| Custom favicon | Displayed correctly in browser |

Manual integration checks are separate from the automated
test count.

The current automated suite does not provide full browser
end-to-end coverage or continuous external provider testing.

## Continuous integration

GitHub Actions runs the verification workflow on pushes
to main and pull requests targeting main.

The workflow installs dependencies, runs ESLint,
generates Next.js types, performs TypeScript checking
and executes the Vitest suite.

The latest submission commit should have a successful
CI run.


## Together AI Pricing Regression Tests

File: `tests/together-pricing.test.ts`

Total: 16 tests.

Coverage:

- Published token prices for all three models.
- Exact context-window boundaries.
- Unknown minimum cacheable prefix lengths.
- Models without published cached input prices.
- Exclusion of unsupported batch discounts.
- Three distinct hosted model quality tiers.
- Explicit handling of the removed Qwen3.7 Plus model.
- Mid-tier agentic workload eligibility.
- Conservative coding quality classification.

These tests verify the deterministic implementation
against the reviewed pricing configuration and
recommendation policy. They do not measure actual
model quality or production cache hit rates.
