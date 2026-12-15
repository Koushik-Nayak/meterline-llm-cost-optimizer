
BEGIN;

-- ==========================================
-- TokenPilot database schema
-- ==========================================

-- 1. Shareable savings reports

CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    workload JSONB NOT NULL,
    result JSONB NOT NULL,

    current_monthly_cost NUMERIC(20, 6) NOT NULL
        CHECK (current_monthly_cost >= 0),

    optimized_monthly_cost NUMERIC(20, 6) NOT NULL
        CHECK (optimized_monthly_cost >= 0),

    monthly_savings NUMERIC(20, 6) NOT NULL
        CHECK (monthly_savings >= 0),

    annual_savings NUMERIC(20, 6) NOT NULL
        CHECK (annual_savings >= 0),

    currency VARCHAR(3) NOT NULL DEFAULT 'USD',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_optimized_cost
        CHECK (
            optimized_monthly_cost <= current_monthly_cost
        ),

    CONSTRAINT valid_workload_json
        CHECK (jsonb_typeof(workload) = 'object'),

    CONSTRAINT valid_result_json
        CHECK (jsonb_typeof(result) = 'object')
);


-- 2. Customer lead information

CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    report_id UUID NOT NULL
        REFERENCES public.reports(id)
        ON DELETE CASCADE,

    email VARCHAR(254) NOT NULL,

    company VARCHAR(150),

    role VARCHAR(150),

    monthly_spend_band VARCHAR(100),

    email_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            email_status IN (
                'pending',
                'sent',
                'failed'
            )
        ),

    email_sent_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. Persistent API rate limits

CREATE TABLE public.rate_limits (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    identifier VARCHAR(128) NOT NULL,

    endpoint VARCHAR(100) NOT NULL,

    window_start TIMESTAMPTZ NOT NULL,

    request_count INTEGER NOT NULL DEFAULT 1
        CHECK (request_count >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_rate_limit_window
        UNIQUE (
            identifier,
            endpoint,
            window_start
        )
);


-- 4. Daily AI budget tracking

CREATE TABLE public.ai_daily_usage (
    usage_date DATE PRIMARY KEY,

    request_count INTEGER NOT NULL DEFAULT 0
        CHECK (request_count >= 0),

    reserved_cost_usd NUMERIC(20, 8) NOT NULL DEFAULT 0
        CHECK (reserved_cost_usd >= 0),

    actual_cost_usd NUMERIC(20, 8) NOT NULL DEFAULT 0
        CHECK (actual_cost_usd >= 0),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT daily_budget_limit
        CHECK (
            reserved_cost_usd + actual_cost_usd <= 5.00
        )
);


-- ==========================================
-- Database indexes
-- ==========================================

CREATE INDEX reports_created_at_idx
    ON public.reports(created_at DESC);

CREATE INDEX leads_report_id_idx
    ON public.leads(report_id);

CREATE INDEX leads_email_idx
    ON public.leads(email);

CREATE INDEX leads_created_at_idx
    ON public.leads(created_at DESC);

CREATE INDEX rate_limits_window_start_idx
    ON public.rate_limits(window_start);


-- ==========================================
-- Row-level security
-- ==========================================

ALTER TABLE public.reports
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leads
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.rate_limits
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ai_daily_usage
    ENABLE ROW LEVEL SECURITY;


-- ==========================================
-- Restrict direct client access
-- ==========================================

REVOKE ALL ON TABLE
    public.reports,
    public.leads,
    public.rate_limits,
    public.ai_daily_usage
FROM PUBLIC, anon, authenticated;


-- ==========================================
-- Grant trusted backend access
-- ==========================================

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.reports,
    public.leads,
    public.rate_limits,
    public.ai_daily_usage
TO service_role;

GRANT USAGE, SELECT
ON SEQUENCE public.rate_limits_id_seq
TO service_role;

COMMIT;
