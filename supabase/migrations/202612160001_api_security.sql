BEGIN;

-- Atomic rate limiting

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
    p_identifier TEXT,
    p_endpoint TEXT,
    p_limit INTEGER,
    p_window_seconds INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_window_start TIMESTAMPTZ;
    v_request_count INTEGER;
BEGIN
    IF p_identifier IS NULL
        OR char_length(p_identifier) NOT BETWEEN 1 AND 128
        OR p_endpoint IS NULL
        OR char_length(p_endpoint) NOT BETWEEN 1 AND 100
        OR p_limit IS NULL
        OR p_limit NOT BETWEEN 1 AND 10000
        OR p_window_seconds IS NULL
        OR p_window_seconds NOT BETWEEN 1 AND 86400
    THEN
        RAISE EXCEPTION 'Invalid rate limit parameters';
    END IF;

    v_window_start := to_timestamp(
        floor(
            extract(epoch FROM clock_timestamp())
            / p_window_seconds
        ) * p_window_seconds
    );

    INSERT INTO public.rate_limits AS rl (
        identifier,
        endpoint,
        window_start,
        request_count
    )
    VALUES (
        p_identifier,
        p_endpoint,
        v_window_start,
        1
    )
    ON CONFLICT (
        identifier,
        endpoint,
        window_start
    )
    DO UPDATE
    SET request_count = rl.request_count + 1
    WHERE rl.request_count < p_limit
    RETURNING request_count
    INTO v_request_count;

    RETURN v_request_count IS NOT NULL;
END;
$$;


-- Reserve AI spending before calling the provider

CREATE OR REPLACE FUNCTION public.reserve_ai_budget(
    p_estimated_cost NUMERIC
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_usage_date DATE;
    v_reserved_cost NUMERIC(20, 8);
    v_cost NUMERIC(20, 8);
BEGIN
    IF p_estimated_cost IS NULL
        OR p_estimated_cost <= 0
        OR p_estimated_cost > 5.00
        OR p_estimated_cost = 'NaN'::NUMERIC
    THEN
        RAISE EXCEPTION 'Invalid estimated AI cost';
    END IF;

    -- Round upwards to avoid underestimating usage.
    v_cost := ceil(p_estimated_cost * 100000000)
        / 100000000;

    v_usage_date :=
        (clock_timestamp() AT TIME ZONE 'UTC')::DATE;

    INSERT INTO public.ai_daily_usage AS usage (
        usage_date,
        request_count,
        reserved_cost_usd,
        actual_cost_usd,
        updated_at
    )
    VALUES (
        v_usage_date,
        1,
        v_cost,
        0,
        now()
    )
    ON CONFLICT (usage_date)
    DO UPDATE
    SET
        request_count = usage.request_count + 1,
        reserved_cost_usd =
            usage.reserved_cost_usd + v_cost,
        updated_at = now()
    WHERE
        usage.reserved_cost_usd
        + usage.actual_cost_usd
        + v_cost <= 5.00
    RETURNING reserved_cost_usd
    INTO v_reserved_cost;

    RETURN v_reserved_cost IS NOT NULL;
END;
$$;


-- Restrict function access to the trusted backend

REVOKE ALL ON FUNCTION public.consume_rate_limit(
    TEXT, TEXT, INTEGER, INTEGER
)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.reserve_ai_budget(
    NUMERIC
)
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.consume_rate_limit(
    TEXT, TEXT, INTEGER, INTEGER
)
TO service_role;

GRANT EXECUTE ON FUNCTION public.reserve_ai_budget(
    NUMERIC
)
TO service_role;

COMMIT;