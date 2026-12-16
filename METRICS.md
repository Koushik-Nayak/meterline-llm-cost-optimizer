# Product Metrics

## North star metric

My north star metric would be weekly qualified savings
reports.

A qualified report is a completed workload analysis with
at least one valid workload and more than $1,000 in
estimated monthly savings.

This metric connects the value delivered by TokenPilot
with potential business opportunities for Meterline.

Raw website traffic alone would not indicate whether
the product attracts customers with meaningful API spending.

## Three input metrics

### 1. Workload completion rate

Completed workload analyses divided by visitors who
start the optimizer.

This measures whether users can successfully configure
their workloads and understand the input requirements.

An initial target would be at least 60 percent.

### 2. Qualified report rate

Qualified reports divided by completed workload analyses.

This measures whether acquisition channels attract
companies with commercially meaningful savings potential.

An initial target would be at least 20 percent.

### 3. Consultation conversion rate

Unique qualified reports associated with a consultation
request divided by all qualified reports.

This measures whether the recommendations generate
enough trust and perceived value for further discussion.

An initial target would be at least 10 percent.

## Instrumentation priorities

I would first instrument the following events:

- landing_view
- optimizer_started
- ai_extraction_started
- ai_extraction_succeeded
- ai_extraction_failed
- analysis_completed
- qualified_report_generated
- report_shared
- report_email_requested
- consultation_requested
- price_drop_registered

Each event would include a timestamp, anonymous session
identifier and relevant non-sensitive metadata.

Raw prompts, email addresses and company details should
not be included in general analytics events.

The existing reports and leads tables provide some
server-side conversion information.

Full event analytics and anonymous session tracking
are proposed improvements, not implemented features.

## Decision thresholds

If fewer than 40 percent of optimizer starters complete
an analysis after observing at least 100 starts, I would
prioritize simplifying workload entry.

If fewer than 10 percent of completed reports qualify
after 100 analyses, I would reconsider acquisition
channels and customer targeting.

If fewer than 5 percent of qualified reports generate
consultation requests after observing at least 50
qualified reports, I would interview users to investigate
trust, recommendation quality and commercial relevance.

These thresholds are initial hypotheses rather than
measured product benchmarks.

The objective is to use actual customer behavior to
decide whether to improve onboarding, change targeting
or refine the Meterline value proposition.
