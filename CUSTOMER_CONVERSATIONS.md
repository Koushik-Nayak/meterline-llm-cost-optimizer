# Customer Conversations – TokenPilot

## Overview

I collected feedback from three developers working with paid LLM APIs to understand how they manage API spending, what cost-related problems they face, and what they would expect from an LLM cost optimization tool.

The participants work in backend development, AI/ML engineering, and full-stack development. Their responses helped identify some common challenges around token consumption, API usage, and controlling costs as applications grow.

---

## Participant 1 – Backend Developer

**Monthly LLM API spending:** Approximately $450

**APIs used:** OpenAI and Claude

The first participant works as a Backend Developer and uses OpenAI or Claude depending on the project requirements. Their main use cases include building chatbots and document extraction features.

They reported spending approximately $450 per month on LLM APIs. When discussing the main reasons behind this spending, they highlighted repeated prompts, long input tokens, and unnecessary API calls as some of the biggest challenges.

They already use prompt caching to avoid processing repeated information and choose smaller models for simpler tasks wherever possible. This shows that they are already making efforts to control API costs rather than relying on the default model for every request.

When asked what they would expect from a cost optimization tool, their main requirement was a detailed cost breakdown for each model. Having this information would help them understand how much they are spending across different models.

**Key feedback:** "A detailed cost breakdown for each model."

**Research takeaway:** Model-level cost visibility is an important requirement for developers who work with multiple API providers.

---

## Participant 2 – AI/ML Engineer

**Monthly LLM API spending:** Approximately $1,800

**APIs used:** Gemini and OpenAI

The second participant works as an AI/ML Engineer and uses Gemini or OpenAI for projects involving RAG applications and document summarization.

Their reported monthly LLM API spending is approximately $1,800. One of the main challenges they identified was the cost associated with large context windows and high token consumption.

They currently try to control spending through prompt optimization. They also route simpler tasks to cheaper models instead of using more expensive models for every operation.

An important point from this response was that choosing a model is not only about finding the lowest API price. Output quality also matters. The participant specifically wanted a way to compare different models based on both cost and quality.

**Key feedback:** "Model comparison based on both cost and quality."

**Research takeaway:** Cost savings are useful, but developers also need confidence that choosing a cheaper model will not compromise the quality of their application's output.

---

## Participant 3 – Full Stack Developer

**Monthly LLM API spending:** Approximately $750

**APIs used:** OpenAI and Gemini

The third participant works as a Full Stack Developer and uses OpenAI or Gemini to implement AI-powered features in web applications.

They reported spending approximately $750 per month on LLM APIs. Their biggest concern was that API expenses increase as application traffic grows. As an application gets more usage, controlling the associated API expenses becomes increasingly important.

They currently use response caching and try to limit unnecessary API requests to reduce repeated API calls.

When asked what they would expect from an LLM cost optimization tool, they highlighted the importance of simple workload configuration and clear savings estimates. They would like to understand the potential cost of their workload and how much they could save through different optimization approaches without dealing with complicated configuration.

**Key feedback:** "Simple workload configuration and clear savings estimates."

**Research takeaway:** An optimization tool should be easy to use and should communicate potential savings clearly, rather than overwhelming developers with technical details.

---

## Common Findings

Across the three responses, a few patterns became clear:

1. **Token consumption matters:** Repeated prompts, large context windows, and unnecessary API requests contribute to higher costs.
2. **Developers already optimize:** All three participants mentioned using techniques such as caching, prompt optimization, smaller models, or reducing unnecessary requests.
3. **Cost visibility is important:** Developers want to understand where their API spending goes and compare the available options.
4. **Quality cannot be ignored:** Choosing a cheaper model is useful only when the output quality remains suitable for the task.
5. **Simplicity matters:** Developers want understandable workload configuration and savings estimates.

## Surprising Insight

One interesting finding was that all three participants were already using cost optimization techniques. Their problem was not a complete lack of awareness about optimization. Instead, they wanted better visibility into costs, easier comparisons, and a clearer understanding of potential savings.

## Product Decisions Informed by the Research

These responses support prioritizing the following capabilities in TokenPilot:

- Model-wise cost breakdowns to improve spending visibility.
- Cost and quality comparisons when evaluating model alternatives.
- Simple workload configuration.
- Clear estimates of potential savings.
- Optimization recommendations involving caching, model selection, and unnecessary API usage.

These findings provide direction for future improvements and help validate the importance of TokenPilot's existing cost analysis and optimization workflow.

---

*Note: Monthly spending figures are approximate amounts reported by the participants. These summaries are based on their written responses. The key feedback excerpts preserve their supplied wording; the surrounding paragraphs are research summaries, not verbatim transcripts.*