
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
| GLM-5.3 Flash | M | M | M | S | M | M |
| Qwen3.5 9B | S | S | S | X | X | X |

An X does not mean a model is technically incapable
of performing the task. It means the current policy
does not recommend it for that workload.

## Evidence Sources

### Reviewed Sources

#### OpenAI Model Documentation

https://developers.openai.com/api/docs/models

Reviewed: 2026-12-16

| Model | Published positioning | General tier |
|---|---|---|
| GPT-6.3 Astra | Flagship for complex reasoning and coding | Flagship |
| GPT-6.2 Sol | Everyday work, coding and agents at scale | Mid |
| GPT-6 Luna | Focused, cost-sensitive, high-volume tasks | Small |

All three models have a published 1.05M context window
and 128K maximum output. The provider also lists function
calling, web search, file search and computer use.

Task-level interpretation:

- Astra: flagship coding and reasoning classifications
  follow its published positioning. Flagship chat,
  extraction, summarisation, RAG and agentic placements
  are engineering judgments based on general capabilities.
- Sol: mid-tier chat, extraction, summarisation and RAG
  reflect its balanced general-purpose positioning.
  Coding and agentic tasks use a stricter small-tier
  policy until workload-specific quality is established.
  This does not imply that Sol lacks coding capabilities.
- Luna: small-tier chat, extraction and summarisation
  reflect its focused high-volume positioning.
  Complex tasks are excluded by conservative policy.

#### Anthropic Model Documentation

https://platform.claude.com/docs/en/about-claude/models/overview

Reviewed: 2026-12-16

| Model | Published positioning | General tier |
|---|---|---|
| Claude Fable 5.2 | Demanding reasoning and long-horizon agentic work | Flagship |
| Claude Opus 5.5 | Long-running agentic coding and knowledge work | Flagship |
| Claude Sonnet 5.5 | Balance of speed and intelligence | Mid |
| Claude Haiku 5.5 | High-volume classification, extraction and routing | Small |

All four models have a published 1M context window
and 128K maximum output. Current Claude models
support text output, vision and tool use.

Task-level interpretation:

- Fable: flagship agentic classification follows its
  published positioning. Other flagship placements
  are engineering judgments based on general capabilities.
- Opus: flagship coding and agentic classifications
  follow its published positioning. Other flagship
  placements reflect its knowledge-work capabilities
  and engineering judgment.
- Sonnet: mid-tier routine tasks reflect its balanced
  positioning. Coding and agentic tasks use a stricter
  small-tier policy pending workload-specific evaluation.
- Haiku: small-tier extraction follows its published
  positioning. Chat and summarisation are conservative
  engineering estimates for focused workloads.
  Complex tasks are excluded by policy.

Provider positioning supports relative model selection.
It does not establish measured quality equivalence
across all six workload categories.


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

#### Google Gemini Model Documentation

https://ai.google.dev/gemini-api/docs/models

Reviewed: 2026-12-16

| Model | Published positioning | Application tier |
|---|---|---|
| Gemini 4 Carbon | Advanced reasoning and software engineering | Flagship |
| Gemini 3.1 Pro Preview | Listed Gemini 3 API endpoint | Flagship |
| Gemini 4 Hydrogen | Efficient coding and agentic workflows | Mid |
| Gemini 3.1 Flash-Lite | Cost-efficient high-performance model | Small |

Carbon's coding classification is supported by its
published software engineering positioning.

Hydrogen supports coding and agentic workflows.
The application applies a stricter quality policy
to these tasks pending workload-specific evaluation.

Flash-Lite is positioned as a cost-efficient model.
Its small-tier classification is an application
policy, not a claim of inferior benchmark performance.

The reviewed catalogue confirms the Pro Preview
endpoint but does not establish its task-level quality.
Its flagship placement remains provisional.

Carbon and Hydrogen list a 1M context window and
64K / 1M output limits. The application conservatively
uses 64K output for ordinary workload estimates.

#### Mistral Model-Specific Evidence

https://docs.mistral.ai/models

Reviewed: 2026-12-16

| Model | Published positioning | Application tier |
|---|---|---|
| Mistral Large 4 | Advanced agentic coding | Flagship |
| Mistral Small 4 | Efficient instruction following, reasoning and coding | Mid |
| Ministral 3 3B | Compact and efficient text and vision model | Small |

Large 4's coding and agentic placements follow
the provider's published positioning.

Small 4 supports coding and reasoning, but the
application currently excludes complex workloads
from its recommendations as a conservative policy.

Ministral 3 3B is positioned as a compact model.
Its routine-task classifications are engineering
estimates based on its intended use.

The overview does not establish individual context
limits, output limits or task benchmark scores.

#### DeepSeek Model Documentation

https://api-docs.deepseek.com/quick_start/pricing/

https://api-docs.deepseek.com/news/news261214/

Reviewed: 2026-12-16

| Model | Published capabilities | Application tier |
|---|---|---|
| DeepSeek V4 Pro | Thinking, JSON output and tool calling | Flagship |
| DeepSeek V4.1 Flash | Thinking, JSON output, vision and agentic workflows | Mid |

Both models list a 1M context window and maximum
output of 384K tokens.

The Flash model's current version is
DeepSeek-V4.1-Flash-1214.

JSON output supports extraction use cases.
Tool calling and thinking capabilities support
agentic use cases. These capabilities do not
independently establish task-specific quality tiers.

The application retains conservative classifications
for Flash coding and agentic workloads.

Only two distinct first-party language models are
listed in the reviewed pricing documentation.

Older Flash aliases route to the current model.
They are not counted as independent models.

#### Together AI Hosted Model Evidence

https://www.together.ai/pricing

Reviewed: 2026-12-16

| Model | Published serverless availability | Application tier |
|---|---|---|
| GLM-5.3 | Listed | Flagship |
| GLM-5.3 Flash | Listed | Mid |
| Qwen3.5 9B | Listed | Small |

The official pricing table confirms availability
and standard serverless token prices.

It does not establish task-specific model quality.

The current classifications remain provisional
engineering estimates. Model-specific capability
documentation and benchmark results are required
for stronger quality validation.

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

### Mistral individual model specification review

Reviewed on 2026-12-16.

Source: https://docs.mistral.ai/models

- Mistral Large 4: hybrid instruction and reasoning
  model with multimodal input and agentic capabilities.
  Its published context window is 1M tokens.
- Mistral Small 4: combines instruction following,
  reasoning and coding capabilities. Its published
  context window is 256K tokens.
- Ministral 3 3B: compact model designed for efficient
  deployment, with a published 256K context window.

All three model specifications list structured outputs,
function calling and batch processing.

These capabilities support the general catalogue tiers
but do not establish equivalent task-specific accuracy.

The current conservative task eligibility rules remain
unchanged until stronger task-level evidence is available.


## Together AI Individual Model Review

Reviewed: 2026-12-17

Official references:

- https://docs.together.ai/docs/serverless/models.md
- https://docs.together.ai/docs/inference/recommended-models.md
- https://docs.together.ai/docs/glm-5.3-quickstart.md

### GLM-5.3

Together recommends this model for coding agents and
lists it as an alternative for chat and reasoning.

Its documented long-horizon coding, function calling,
structured outputs and agentic capabilities support
its flagship coding and agentic classifications.

Other flagship task classifications remain engineering
estimates rather than measured benchmark results.

### GLM-5.3 Flash

Together recommends this model for function calling
and lists it as a mid-size general-purpose alternative.

Chat, classification, summarisation, RAG and agentic
tasks receive mid-tier engineering classifications.

Coding receives a conservative small-tier classification.

Function calling supports agentic use but does not
establish quality across every multi-step workload.

### Qwen3.5 9B

Together recommends this model for small and fast
workloads.

Structured output support provides evidence for routine
extraction use cases.

Chat, classification and summarisation retain small-tier
engineering classifications.

Coding, RAG and agentic recommendations remain excluded
under the current conservative policy.

These classifications are recommendation policies,
not independently measured quality guarantees.
