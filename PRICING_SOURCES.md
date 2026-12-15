
# Pricing Sources

Last reviewed: 2026-12-15

## Overview

The application estimates LLM API expenditure using a
locally maintained pricing catalogue.

All calculations are deterministic. The AI-powered intake
feature does not generate prices or calculate savings.

All monetary values are in USD per one million tokens
unless otherwise specified.

## Official Provider Sources

| Provider | Official source | Accessed |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-15 |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Mistral | https://docs.mistral.ai/inference/pricing | 2026-12-15 |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-15 |
| Together AI | https://www.together.ai/pricing | 2026-12-15 |

## Model-Level Pricing

The following tables reflect the current application
catalogue.

A dash indicates an unavailable or unconfigured rate.
It does not indicate that the operation is free.

### OpenAI

Source:
https://developers.openai.com/api/docs/pricing

| Model | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---:|
| GPT-6.3 Astra | 8.00 | 40.00 | 0.40 | 10.00 | 50% |
| GPT-6.2 Sol | 2.00 | 10.00 | 0.10 | 2.50 | 50% |
| GPT-6 Luna | 0.10 | 0.50 | 0.01 | 0.125 | 50% |

The catalogue uses standard short-context rates and
30-minute cache-write pricing.

Long-context pricing and cache eligibility thresholds
require additional configuration.

### Anthropic

Source:
https://platform.claude.com/docs/en/about-claude/pricing

| Model | Input | Output | Cache read | Cache write | Batch configured |
|---|---:|---:|---:|---:|---:|
| Claude Fable 5.2 | 8.00 | 40.00 | 0.20 | 10.00 | 50% |
| Claude Opus 5.5 | 4.00 | 20.00 | 0.20 | 5.00 | 50% |
| Claude Sonnet 5.5 | 2.00 | 10.00 | 0.10 | 2.50 | 50% |
| Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 | 0.125 | 50% |

Cache-write rates use five-minute retention.

Claude Haiku 5.5 uses higher prices when the input
exceeds 100,000 tokens:

| Input | Output | Cache read | Cache write |
|---:|---:|---:|---:|
| 0.50 | 2.50 | 0.05 | 0.625 |

The pricing utility selects the applicable context rate.

Model-specific batch and cache eligibility must be
confirmed before final release.

### Google Gemini

Source:
https://ai.google.dev/gemini-api/docs/pricing

| Model | Input | Output | Cache read | Batch configured |
|---|---:|---:|---:|---:|
| Gemini 3.1 Pro Preview | 2.00 | 12.00 | 0.20 | 50% |
| Gemini 3.5 Flash | 1.50 | 9.00 | 0.15 | 50% |
| Gemini 3.1 Flash-Lite | 0.25 | 1.50 | 0.025 | 50% |

Verification status: provisional.

These entries reflect the current development catalogue,
not finalized pricing verification.

The optimization engine excludes these models from
replacement recommendations until verification is complete.

Explicit cache storage charges are not estimated without
a defensible storage-duration assumption.

### Mistral

Source:
https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cache read | Cache write |
|---|---:|---:|---:|---:|
| Mistral Large 4 | 0.70 | 2.10 | 0.07 | - |
| Mistral Small 4 | 0.15 | 0.60 | - | - |
| Ministral 3 3B | 0.10 | 0.10 | - | - |

Standard global inference rates are used.

Batch savings are disabled in the current catalogue
pending model-specific eligibility verification.

### DeepSeek

Source:
https://api-docs.deepseek.com/quick_start/pricing/

| Model | Input | Output | Cache read |
|---|---:|---:|---:|
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 |

Peak-hour rates are used as a conservative baseline.

Off-peak rates are 50% lower, but time-based discounts
are not included in the current savings calculation.

The provider documents a context length of one million
tokens and a maximum output length of 384,000 tokens.

#### Model availability exception

The official first-party API currently lists two
distinct models.

Older Flash aliases resolve to the same underlying model.

A third distinct model has not been fabricated to satisfy
the three-tier catalogue requirement.

This remains an assignment coverage limitation.

### Hosted Open-Weight Models

Source:
https://www.together.ai/pricing

| Model | Input | Output | Cache read |
|---|---:|---:|---:|
| GLM-5.3 | 1.26 | 3.96 | 0.234 |
| Qwen3.7 Plus | 0.32 | 1.28 | - |
| Qwen3.5 9B | 0.17 | 0.25 | - |

Together AI serverless inference prices are used.

Dedicated infrastructure and provisioned throughput
charges are outside the current estimation scope.

Batch savings remain disabled pending verification.

## Calculation Methodology

### Baseline Cost

Monthly input tokens:

    monthly requests * input tokens per request

Monthly output tokens:

    monthly requests * output tokens per request

Monthly cost:

    (monthly input tokens / 1,000,000) * input price
    +
    (monthly output tokens / 1,000,000) * output price

Context-dependent rates are selected before calculating
token charges.

### Model Replacement

The engine compares lower-cost models against the
configured task and quality requirements.

Models with known incompatible token limits are excluded.

Models without a verification date are excluded from
replacement recommendations.

Task-specific classifications are preferred when available.

### Prompt Caching

Repeated prefix tokens are estimated from the input
token count and repeated prefix share.

The current estimation assumptions are:

- Cache hit rate: 80%.
- Cache miss or write rate: 20%.
- Cache reads use the configured cached-input price.
- Cache writes use the configured write price.
- Automatic cache misses use standard input pricing
  when no separate write price applies.

Savings equal the original prefix cost minus the
estimated cache-read and cache-write costs.

Cache savings are disabled when eligibility, minimum
prefix length or required write pricing is unknown.

Storage-based caching is excluded when storage duration
cannot be estimated.

The assumed cache hit rate is illustrative and is not
a provider guarantee.

### Batch Processing

Batch savings are calculated as:

    model cost * eligible batch share * batch discount

Only configured and eligible batch discounts are applied.

Batch and cache discounts are applied to separate
traffic portions to avoid unsupported discount stacking.

### Routing

The current routing assumption is:

- 30% of simpler requests use a lower-cost small model.
- 70% remain on the current model.

Routing is considered for chat, classification,
extraction and summarisation workloads.

The split is an estimation assumption and requires
validation against real production requests.

Full replacement and routing are evaluated as separate
strategies rather than combined discounts.

### Committed Capacity

The assignment specifies a hypothetical 20% discount
for Meterline committed capacity.

The current implementation applies this discount to
remaining optimized expenditure and reports it separately.

This is an implementation assumption, not a verified
commercial offer.

The list-price interpretation and interaction with
other discounts require final review.

## Savings Calculation Order

1. Calculate the original monthly expenditure.
2. Evaluate model replacement and routing independently.
3. Calculate the selected strategy's token expenditure.
4. Apply eligible batch discounts.
5. Apply eligible cache savings to non-batch traffic.
6. Select the lowest-cost evaluated strategy.
7. Calculate monthly and annual savings.
8. Present hypothetical committed capacity separately.

This ordering prevents counting the same traffic
under both full replacement and routing.

It also prevents unsupported cache and batch stacking.

## Known Limitations

- Provider prices can change after the recorded date.
- Google pricing remains provisional.
- Some context limits and cache thresholds are incomplete.
- Storage-based cache costs require additional inputs.
- Task-specific model quality evidence is incomplete.
- DeepSeek has only two distinct first-party API models
  in the current catalogue.
- Routing and cache hit rates are assumptions.
- The committed-capacity discount methodology requires
  final review.
- Taxes, network charges, retries and infrastructure
  expenses are excluded.
- Estimates are not guaranteed production savings.

## Pricing Maintenance

Pricing data is maintained in:

    src/data/models.ts

Shared pricing calculations are implemented in:

    src/lib/pricing.ts

Baseline and optimization calculations are implemented in:

    src/lib/cost-engine.ts
    src/lib/optimization-engine.ts

Automated pricing tests are maintained in:

    tests/pricing.test.ts

When updating prices:

1. Review the official provider documentation.
2. Update the applicable catalogue entries.
3. Record the source and verification date.
4. Update this document.
5. Run tests, type checking and linting.

Model quality classifications are maintained separately
in MODEL_TIERS.md.
