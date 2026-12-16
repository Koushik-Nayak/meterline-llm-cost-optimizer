
# Model Quality Tiers

Last policy update: 2026-12-16

## Purpose

The application recommends lower-cost LLM models
while respecting workload quality requirements.

Model quality is evaluated independently of price.

The classifications in this document are engineering
estimates, not guarantees of equivalent performance.

## Quality Tiers

### Flagship

High-capability models intended for complex reasoning,
coding, instruction following and multi-step workflows.

### Mid-tier

Models intended to balance quality, latency and cost
for routine production workloads.

### Small

Lower-cost models intended for simpler, well-defined
tasks with limited reasoning requirements.

## User Quality Requirements

| Requirement | Eligible tiers |
|---|---|
| Must stay frontier | Flagship |
| Good enough is fine | Flagship, Mid |
| Cheapest that works | Flagship, Mid, Small |

The engine also checks task compatibility and known
token limits before recommending a replacement.

## Task-Specific Evaluation Criteria

| Task | Evaluation criteria |
|---|---|
| Chat | Instruction following, relevance, coherence |
| Classification / Extraction | Accuracy, structured output, schema compliance |
| Summarisation | Factual consistency, information retention |
| Code generation | Functional correctness, test pass rate |
| RAG / Q&A | Grounded answers, context utilization |
| Agentic / Multi-step | Tool calling, reasoning, task completion |

## Current Model Classification Matrix

Legend:

- F: Flagship
- M: Mid-tier
- S: Small
- X: Not currently recommended for this task

The matrix reflects the task-specific policy
implemented in the model catalogue.

Mid-tier models receive a conservative small-tier
classification for supported coding and agentic tasks.

This is an engineering decision intended to reduce
overconfident recommendations for complex workloads.

It is not a measured benchmark result.

| Model | Chat | Extraction | Summary | Code | RAG | Agentic |
|---|---|---|---|---|---|---|
| GPT-6.3 Astra | F | F | F | F | F | F |
| GPT-6.2 Sol | M | M | M | S | M | S |
| GPT-6 Luna | S | S | S | X | X | X |
| Claude Fable 5.2 | F | F | F | F | F | F |
| Claude Opus 5.5 | F | F | F | F | F | F |
| Claude Sonnet 5.5 | M | M | M | S | M | S |
| Claude Haiku 5.5 | S | S | S | X | X | X |
| Gemini 4 Carbon | F | F | F | F | F | F |
| Gemini 3.1 Pro Preview | F | F | F | F | F | F |
| Gemini 4 Hydrogen | M | M | M | S | M | S |
| Gemini 3.1 Flash-Lite | S | S | S | X | X | X |
| Mistral Large 4 | F | F | F | F | F | F |
| Mistral Small 4 | M | M | M | X | X | X |
| Ministral 3 3B | S | S | S | X | X | X |
| DeepSeek V4 Pro | F | F | F | F | F | F |
| DeepSeek V4.1 Flash | M | M | M | S | M | S |
| GLM-5.3 | F | F | F | F | F | F |
| Qwen3.7 Plus | M | M | M | X | X | X |
| Qwen3.5 9B | S | S | S | X | X | X |

An X does not mean a model is technically incapable
of performing the task. It means the current policy
does not recommend it for that workload.

## Evidence Sources

### Reviewed Sources

#### Mistral Model Documentation

https://docs.mistral.ai/models

https://docs.mistral.ai/inference/model-selection

Reviewed: 2026-12-15

The provider positions Mistral Large 4 for advanced
agentic coding tasks, Mistral Small 4 as an efficient
general-purpose reasoning and coding model, and
Ministral 3 3B as a compact model.

This supports the relative family positioning.

It does not independently establish every task-level
classification in the matrix.

#### Public Model Benchmark Leaderboard

https://llmbenchmark.ai/

Reviewed: 2026-12-15

The leaderboard publishes model comparisons across
coding, reasoning, knowledge and agentic capabilities.

GPT-6.3 Astra appears among the highest-ranked models
in the reviewed overall leaderboard.

This supports its provisional flagship classification,
but does not establish equivalent quality across
all six workload categories.

#### Gemini 4 Carbon

https://aistudio.google.com/docs/pricing#gemini-4-carbon

Reviewed: 2026-12-16

Google positions Carbon as its highest-capability
reasoning model for complex engineering, factual
accuracy and multi-step agent workloads.

Its flagship classification is based on provider
positioning. Individual task classifications remain
engineering estimates pending benchmark validation.

## Additional Evidence References

The following sources are intended for completing
model-specific and task-specific verification.

| Source | URL | Intended use |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/models | Model capabilities |
| Anthropic | https://platform.claude.com/docs/en/about-claude/models/overview | Model positioning |
| Google | https://ai.google.dev/gemini-api/docs/models | Model capabilities |
| DeepSeek | https://api-docs.deepseek.com/ | Model capabilities |
| Together AI | https://docs.together.ai/ | Hosted model availability |
| Artificial Analysis | https://artificialanalysis.ai/leaderboards/models | Comparative performance |
| Arena | https://arena.ai/leaderboard | Chat and coding evaluation |
| SWE-bench | https://www.swebench.com/ | Software engineering |
| BFCL | https://gorilla.cs.berkeley.edu/leaderboard.html | Function calling |
| IFEval | https://arxiv.org/abs/2311.07911 | Instruction following |
| RAGBench | https://arxiv.org/abs/2407.11005 | RAG evaluation |

Listing a reference does not imply that every model
has been evaluated against that benchmark.

## Recommendation Policy

1. Identify the workload task.
2. Identify the required quality level.
3. Exclude unsupported tasks.
4. Exclude known incompatible token limits.
5. Exclude models with unverified pricing.
6. Compare eligible model costs.
7. Present the recommended strategy and alternatives.

Every supported task in the current catalogue has
an explicit task-specific classification.

The engine uses these classifications when checking
quality requirements and ranking alternatives.

A general-tier fallback remains available for future
catalogue entries without task-specific classifications.

Recommendations display a warning explaining that
quality classifications are engineering estimates
and require validation on representative workloads.

Automated tests verify classification coverage,
unsupported task exclusion and quality eligibility.

Tests do not establish real-world model quality.

## Routing Assumptions

Routing assumes that 30% of requests within eligible
workloads are sufficiently simple for a small model.

The remaining 70% continue using the current model.

This is an illustrative traffic split, not a measured
production distribution.

Before production adoption, teams should validate
routing accuracy and quality on representative inputs.

## Production Validation

Before replacing a production model:

- Collect representative workload examples.
- Define acceptable quality thresholds.
- Compare the existing and proposed models.
- Measure accuracy, latency and cost.
- Review failures and edge cases.
- Introduce the replacement gradually.
- Monitor quality and retain a fallback strategy.

## Known Limitations

- Task-specific classifications are derived from
  general model tiers and conservative policy rules.
- Individual model benchmark evidence is incomplete.
- Task-specific benchmark evidence is incomplete.
- Benchmark performance does not guarantee equivalent
  performance on private production workloads.
- Model versions and provider capabilities can change.
- Some provider pricing and eligibility rules require further confirmation.
- DeepSeek currently has two first-party API entries
  in the application catalogue.
- No independent production quality evaluation has
  been conducted by this application.

## Implementation

Model definitions:

    src/data/models.ts

Quality and workload types:

    src/types/workload.ts

Recommendation logic:

    src/lib/optimization-engine.ts

Pricing documentation:

    PRICING_SOURCES.md

Quality policy tests:

    tests/model-quality.test.ts

Quality classifications must be reviewed whenever
the model catalogue changes.
