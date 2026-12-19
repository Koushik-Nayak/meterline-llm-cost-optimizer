
# Pricing Sources

Last catalogue update: 2026-12-16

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

The configured minimum cacheable prefix is 1,024 tokens.

For inputs above 272,000 tokens, the catalogue uses
the following long-context rates:

| Model | Input | Output | Cache read | Cache write |
|---|---:|---:|---:|---:|
| GPT-6.3 Astra | 16.00 | 60.00 | 0.80 | 20.00 |
| GPT-6.2 Sol | 4.00 | 15.00 | 0.20 | 5.00 |
| GPT-6 Luna | 0.20 | 0.75 | 0.02 | 0.25 |

Checked: 2026-12-16.

Standard and Batch/Flex pricing were reviewed for both
short and long context configurations. All three models
have a 50% batch discount at the applicable context rate.

Additional sources:
https://developers.openai.com/api/docs/guides/prompt-caching
https://developers.openai.com/api/docs/guides/batch

The cache estimate assumes 30-minute retention pricing.
Actual cache hits depend on prefix matching and reuse.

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

The minimum cacheable prefix is 512 tokens for all
four configured Claude models.

Official prompt caching documentation:
https://platform.claude.com/docs/en/build-with-claude/prompt-caching

Checked: 2026-12-16.

Claude Haiku 5.5 uses higher prices when the input
exceeds 100,000 tokens:

| Input | Output | Cache read | Cache write |
|---:|---:|---:|---:|
| 0.50 | 2.50 | 0.05 | 0.625 |

The pricing utility selects the applicable context rate.

Batch and cache eligibility checked: 2026-12-16.

All four configured Claude models support prompt caching
and a 50% batch discount. Anthropic requires caching to
be enabled through cache_control.

Anthropic supports combining batch and cache discounts.
OpenAI also publishes discounted batch cache rates.
TokenPilot conservatively estimates caching only on
non-batched traffic. This avoids assuming overlapping
eligibility and may underestimate achievable savings.

### Google Gemini

Source:
https://ai.google.dev/gemini-api/docs/pricing

| Model | Input | Output | Cache read | Batch configured |
|---|---:|---:|---:|---:|
| Gemini 4 Carbon | 4.00 | 20.00 | 0.20 | 50% |
| Gemini 3.1 Pro Preview | 2.00 | 12.00 | 0.20 | 50% |
| Gemini 4 Hydrogen | 1.50 | 7.50 | 0.075 | 50% |
| Gemini 3.1 Flash-Lite | 0.25 | 1.50 | 0.025 | 50% |

All four configured Gemini models were checked on
2026-12-16 against official paid-tier text pricing.

Official source:
https://aistudio.google.com/docs/pricing#gemini-4-carbon

Carbon supports implicit caching with a minimum
cacheable prefix of 4,096 tokens.

The catalogue enables implicit caching for Carbon,
Hydrogen and Gemini 3.1 Pro Preview.

Cache savings use the assumed 80% hit rate.
Implicit cache misses use standard input pricing.

Official caching documentation:
https://ai.google.dev/gemini-api/docs/caching

Gemini 4 cache pricing changes on January 12, 2027.
Cache writes will cost 1.25 times the base input rate,
with a default minimum retention window of five minutes.
Cached reads retain their 95% discount.

Batch processing is excluded from the announced
cache-write charges for now.

The current catalogue uses December 2026 pricing.
Future cache-write charges are not applied prematurely.
The catalogue must be reviewed before January 12, 2027.

The Gemini entries are enabled for replacement
recommendations in the current catalogue.

Gemini 3.1 Pro uses higher rates above 200,000
input tokens:

| Input | Output | Cache read |
|---:|---:|---:|
| 4.00 | 18.00 | 0.40 |

Published explicit cache storage rates:

| Model | USD per million tokens per hour |
|---|---:|
| Gemini 3.1 Pro Preview | 4.50 |
| Gemini 3.1 Flash-Lite | 1.00 |

Explicit caching savings remain excluded because
storage duration cannot be estimated reliably.

Gemini 3.1 Pro Preview uses implicit caching in the
optimization engine instead of explicit cache storage.

Hydrogen uses a minimum cacheable prefix of 4,096 tokens.

Flash-Lite caching savings remain disabled because
the implicit caching table does not individually
confirm its eligibility threshold.

Explicit cache storage costs are not assumed to apply
to implicit caching.

Batch API documentation:
https://ai.google.dev/gemini-api/docs/batch-api

The Batch API offers a 50% discount with a target
turnaround time of 24 hours.

Gemini 4 models support a 95% implicit cache discount
across service tiers. Gemini 3.1 Pro Preview supports
90% on Standard and Priority, and 80% on Batch and Flex.

TokenPilot estimates caching only on non-batched
traffic to avoid assuming overlapping eligibility.
This may underestimate achievable savings.

Flash-Lite has separate input and output limits:

- Maximum input: 1,048,576 tokens.
- Maximum output: 65,536 tokens.

Model reference:
https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite

The application now validates separate input limits,
output limits and combined context limits when known.

Catalogue values require periodic provider verification.
Passing automated tests does not verify external prices.

### Mistral

Source:
https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cache read | Batch discount |
|---|---:|---:|---:|---:|
| Mistral Large 4 | 0.70 | 2.10 | 0.07 | 50% |
| Mistral Small 4 | 0.15 | 0.60 | - | 50% |
| Ministral 3 3B | 0.10 | 0.10 | - | 50% |

Standard global inference rates are used.
Regional inference surcharges and priority pricing
are outside the current calculation scope.

All three individual model specifications list
batch processing support.

Official batch documentation:
https://docs.mistral.ai/inference/batch-processing

Published model specifications:

| Model | Official API ID | Context window |
|---|---|---:|
| Mistral Large 4 | mistral-large-4-0 | 1,000,000 |
| Mistral Small 4 | mistral-small-2603 | 256,000 |
| Ministral 3 3B | ministral-3b-2512 | 256,000 |

Model reference:
https://docs.mistral.ai/models

The engine interprets 1M and 256K using decimal
token counts as a conservative configuration.

Existing internal catalogue IDs are preserved
for compatibility with saved workloads and reports.

Separate maximum output limits were not established
by the reviewed model specifications.

Mistral Large 4 publishes a cached-input price
of USD 0.07 per million tokens.

The official Prompt caching documentation was
subsequently reviewed on 2026-12-16 through the
Mistral documentation navigation.

Documentation index:
https://docs.mistral.ai/

Navigate to Models & inference > Prompt caching.

Mistral Large 4 caching is now enabled using:

- Minimum cacheable prefix: 64 tokens.
- Cache block size: 64 tokens.
- Cached input price: USD 0.07 per million tokens.
- Standard input price: USD 0.70 per million tokens.
- Cached input discount: 90%.

The provider documents cache reuse through shared
prompt prefixes and a stable prompt_cache_key.

Cache hits are not guaranteed. TokenPilot assumes
an illustrative 80% cache-hit rate.

The engine rounds repeated prefixes down to complete
64-token blocks before estimating savings.

Uncached tokens use standard input pricing.
No separate cache-write surcharge is assumed because
none is specified in the reviewed billing example.

Caching is estimated only on non-batched traffic.
This avoids assuming overlapping discount eligibility.

The application estimates potential savings rather
than performing Mistral inference or managing cache keys.

Small 4 and Ministral 3 3B have no cached-input
rate in the reviewed standard pricing table.

Checked: 2026-12-16.

### DeepSeek

Official pricing:
https://api-docs.deepseek.com/quick_start/pricing/

Official context caching:
https://api-docs.deepseek.com/guides/kv_cache/

| Model | Peak input | Peak output | Peak cache read |
|---|---:|---:|---:|
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 |

| Model | Off-peak input | Off-peak output | Off-peak cache read |
|---|---:|---:|---:|
| DeepSeek V4 Pro | 0.66 | 1.98 | 0.022 |
| DeepSeek V4.1 Flash | 0.15 | 0.60 | 0.003 |

All prices are USD per million tokens.

Peak hours are 01:00-04:00 and 06:00-10:00 UTC
on weekdays, excluding Chinese public holidays.

All other hours receive the 50% off-peak discount.

Peak rates remain the conservative baseline because
the application does not collect workload schedules.

Off-peak pricing is not a batch discount.
Batch savings remain disabled.

#### Model specifications

| API model ID | Model version | Context | Maximum output |
|---|---|---:|---:|
| deepseek-v4-pro | V4-Pro-0813 | 1,000,000 | 384,000 |
| deepseek-flash | V4.1-Flash-1214 | 1,000,000 | 384,000 |

Both models support thinking, JSON output and tool calls.
Flash also supports vision.

#### Context caching

Automatic disk-based context caching is enabled
by default for all API users.

A cache hit requires a complete match against a
previously persisted prefix unit.

Prefix units may be created at request boundaries,
through common-prefix detection or at fixed token
intervals for long inputs and outputs.

Cache construction takes seconds. Unused cache entries
are typically cleared within hours to days.

Actual cache usage can be measured through:

- prompt_cache_hit_tokens
- prompt_cache_miss_tokens

The reviewed documentation does not publish a numerical
minimum prefix length or fixed interval size.

Cached-input prices are recorded, but the current
engine conservatively excludes DeepSeek cache savings
until minimum eligibility can be established.

This may underestimate potential savings.

#### Model availability exception

The official first-party API lists two distinct models.

Legacy Flash and Flash Vision aliases resolve to
the same V4.1-Flash-1214 model.

A third distinct model has not been fabricated to
satisfy the three-tier catalogue requirement.

This remains an assignment coverage limitation.

Search, fetch, OCR, speech and other non-token
service charges are outside the calculation scope.

Checked: 2026-12-17.

### Hosted Open-Weight Models

Source:
https://www.together.ai/pricing

| Model | Input | Output | Cache read |
|---|---:|---:|---:|
| GLM-5.3 | 1.26 | 3.96 | 0.234 |
| GLM-5.3 Flash | 0.15 | 0.50 | 0.03 |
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

The engine applies the 20% discount to the selected
strategy's list-price expenditure before provider
caching and batch discounts.

Committed capacity is treated as an alternative to
provider discounts, not an automatically stackable
discount.

The calculation is:

    committed offer = selected strategy list cost * 0.8

    best available cost = min(optimized cost, committed offer)

    additional savings = optimized cost - best available cost

Additional savings are reported separately and excluded
from headline monthly and annual savings.

This conservative interpretation avoids double counting.
Actual commercial discount compatibility would require
confirmation from Meterline.

Meterline is fictional, and the discount is an assignment
assumption rather than a verified commercial offer.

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
- Some provider rates and eligibility rules require further confirmation.
- Some context limits and cache thresholds are incomplete.
- Storage-based cache costs require additional inputs.
- Task-specific model quality evidence is incomplete.
- DeepSeek has only two distinct first-party API models
  in the current catalogue.
- Routing and cache hit rates are assumptions.
- Committed capacity is compared with provider discounts.
  Commercial discount stacking is not assumed.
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
    tests/cost-engine.test.ts
    tests/optimization-engine.test.ts
    tests/model-catalogue.test.ts
    tests/token-limits.test.ts
    tests/model-quality.test.ts

When updating prices:

1. Review the official provider documentation.
2. Update the applicable catalogue entries.
3. Record the source and verification date.
4. Update this document.
5. Run tests, type checking and linting.

Model quality classifications are maintained separately
in MODEL_TIERS.md.

## Verified Model Token Limits

Reviewed: 2026-12-16

| Model | Context window | Maximum output |
|---|---:|---:|
| GPT-6.3 Astra | 1,050,000 | 128,000 |
| GPT-6.2 Sol | 1,050,000 | 128,000 |
| GPT-6 Luna | 1,050,000 | 128,000 |
| Claude Fable 5.2 | 1,000,000 | 128,000 |
| Claude Opus 5.5 | 1,000,000 | 128,000 |
| Claude Sonnet 5.5 | 1,000,000 | 128,000 |
| Claude Haiku 5.5 | 1,000,000 | 128,000 |

Official sources:

- https://developers.openai.com/api/docs/models
- https://platform.claude.com/docs/en/about-claude/models/overview

The catalogue uses the published rounded token limits.
The engine checks combined input and output against
the context window and checks maximum output separately.

These specifications do not independently verify
cache pricing, cache eligibility or batch discounts.

## Additional Provider Verification

Reviewed: 2026-12-16

### Google

Source: https://ai.google.dev/gemini-api/docs/models

Gemini 4 Carbon and Hydrogen list a 1M context
window and 64K / 1M maximum output.

The application uses a conservative 64,000-token
output limit for ordinary workloads until the
conditions for extended output are established.

### DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing/

| Model | Peak input | Peak output | Peak cached input |
|---|---:|---:|---:|
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 |
| DeepSeek V4.1 Flash | $0.30 | $1.20 | $0.006 |

Prices are USD per million tokens.

Both models list a 1M context window and 384K
maximum output.

Off-peak prices are 50% lower. The calculator uses
peak prices because workload timing is not collected.

Legacy Flash aliases are excluded because they
route to the same underlying model.

### Together AI

Source: https://www.together.ai/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| GLM-5.3 | $1.26 | $3.96 | $0.234 |
| GLM-5.3 Flash | $0.15 | $0.50 | $0.03 |
| Qwen3.5 9B | $0.17 | $0.25 | Not listed |

Prices are USD per million tokens using standard
serverless inference rather than dedicated or
geo-pinned pricing.

Cache and batch savings remain disabled where
eligibility requirements have not been verified.

### Remaining verification

The reviewed Google and Mistral model overview
pages do not independently confirm their token
prices or every caching and batching condition.

Further pricing and capability verification
is required before final submission.


## Together AI Final Pricing Review

Reviewed: 2026-12-17

Official sources:

- https://www.together.ai/pricing
- https://docs.together.ai/docs/serverless/models.md
- https://docs.together.ai/docs/inference/chat/prompt-caching.md
- https://docs.together.ai/docs/inference/batch/overview.md
- https://docs.together.ai/docs/glm-5.3-quickstart.md

All prices are USD per million tokens.

| Model | Input | Output | Cached input | Context |
|---|---:|---:|---:|---:|
| GLM-5.3 | 1.26 | 3.96 | 0.234 | 1,048,575 |
| GLM-5.3 Flash | 0.15 | 0.50 | 0.03 | 1,048,575 |
| Qwen3.5 9B | 0.17 | 0.25 | Not listed | 262,144 |

API model identifiers:

- zai-org/GLM-5.3
- zai-org/GLM-5.3-Flash
- Qwen/Qwen3.5-9B

Separate maximum output limits remain unverified.

### Model replacement

Qwen3.7 Plus was listed on the pricing page but absent
from the reviewed serverless model catalogue.

GLM-5.3 Flash replaces it because its availability,
pricing and capabilities are better documented.

Existing workloads using the removed model require
explicit model reselection.

### Prompt caching

Caching is automatic, with no separate cache write
surcharge. Cache retention is approximately one hour
on a best-effort basis.

Minimum cacheable prefix lengths and cache granularity
vary by model and are not specified.

The calculator records published cached input prices
but excludes caching savings when eligibility cannot
be reliably established.

Models without a cached input price receive no
cached-token billing discount.

Stable prompt_cache_key values may improve cache reuse
but do not guarantee cache hits.

### Batch inference

The documented 50% discount applies only to selected
audio models. The three selected text models receive
no batch discount.

The 24-hour completion window is a best-effort target.

Dedicated inference, geo-pinned inference and provisioned
throughput are outside the calculation scope.

## Price list (assignment format)

All prices are USD per 1M tokens. Standard short-context rates.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $10.00 / $2.50 / $0.125 (Astra / Sol / Luna), read $0.40 / $0.10 / $0.01 per 1M tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: 50% discount — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-16

## Anthropic
- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching (5-minute): write $10.00 / $5.00 / $2.50 / $0.125 (Fable / Opus / Sonnet / Haiku), read $0.20 / $0.20 / $0.10 / $0.01 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: 50% discount — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google Gemini
- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.1 Pro Preview: input $2.00 / output $12.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Context caching: read $0.20 / $0.20 / $0.075 / $0.025 (Carbon / 3.1 Pro / Hydrogen / Flash-Lite) per 1M tokens — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: 50% discount — https://ai.google.dev/gemini-api/docs/batch-api — checked 2026-12-16

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 3B: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching: read $0.07 per 1M tokens (Mistral Large 4 only; no cache write surcharge) — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch: 50% discount — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16

## DeepSeek (peak / off-peak)
- DeepSeek V4 Pro: input $1.32 peak, $0.66 off-peak / output $3.96 peak, $1.98 off-peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- DeepSeek V4.1 Flash: input $0.30 peak, $0.15 off-peak / output $1.20 peak, $0.60 off-peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Context caching: read $0.044 / $0.006 peak, $0.022 / $0.003 off-peak (V4 Pro / V4.1 Flash) per 1M tokens — https://api-docs.deepseek.com/guides/kv_cache/ — checked 2026-12-17

## Hosted open-weight (Together AI)
- GLM-5.3: input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-17
- GLM-5.3 Flash: input $0.15 / output $0.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-17
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-17
- Prompt caching: read $0.234 (GLM-5.3), $0.03 (GLM-5.3 Flash) per 1M tokens — https://www.together.ai/pricing — checked 2026-12-17

## Committed capacity (Meterline, assumed)
- Flat 20% off list price is an assumption stated in the brief, not a published price.
