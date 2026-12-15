
# Pricing Sources

Last reviewed: 2026-12-15

## Official Provider Sources

| Provider | Official Pricing URL |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Together AI | https://www.together.ai/pricing |

## Pricing Methodology

- All monetary values are expressed in USD.
- Token prices are normalized per one million tokens.
- Standard on-demand pricing is used as the baseline.
- Free-tier allowances and promotional credits are excluded.
- DeepSeek peak-hour pricing is used as a conservative baseline.
- Hosted open-weight models use Together AI serverless pricing.
- Cache and batch discounts are provider-specific.
- Unsupported discount combinations are not assumed.
- Meterline's committed capacity discount is a hypothetical
  flat 20% discount specified in the assignment.

## Known Limitations

- Context-dependent pricing requires additional validation.
- Cache-write and storage charges must be accounted for.
- Repeated prefixes do not guarantee cache hits.
- DeepSeek currently exposes two active first-party API models.
  A third model will not be fabricated.
- Model quality classifications are documented separately
  in MODEL_TIERS.md.

## Model-Level Pricing

Detailed model rates and discount eligibility will be
recorded alongside the finalized pricing catalogue.
