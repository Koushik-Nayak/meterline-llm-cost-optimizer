import "server-only";

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { getSupabaseClient } from "@/lib/supabase";

const RATE_LIMITS = {
  "parse-workload": {
    limit: 5,
    windowSeconds: 60,
  },
  reports: {
    limit: 10,
    windowSeconds: 60,
  },
  leads: {
    limit: 3,
    windowSeconds: 600,
  },
} as const;

export type RateLimitedEndpoint =
  keyof typeof RATE_LIMITS;

export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number;
}

function getClientIdentifier(
  request: Request
): string {
  let ip: string;

  if (process.env.VERCEL === "1") {
    const forwarded = request.headers.get(
      "x-vercel-forwarded-for"
    );

    const candidate = forwarded?.trim() ?? "";

    if (!isIP(candidate)) {
      throw new Error(
        "Trusted client IP is unavailable."
      );
    }

    ip = candidate;
  } else if (
    process.env.NODE_ENV === "development"
  ) {
    ip = "development-client";
  } else {
    throw new Error(
      "Trusted proxy configuration is unavailable."
    );
  }

  const salt = process.env.RATE_LIMIT_SALT;

  if (!salt || salt.length < 32) {
    throw new Error(
      "Rate limit salt is missing or invalid."
    );
  }

  return createHash("sha256")
    .update(`${salt}:${ip}`)
    .digest("hex");
}

export async function checkRateLimit(
  request: Request,
  endpoint: RateLimitedEndpoint
): Promise<RateLimitResult> {
  const identifier = getClientIdentifier(request);
  const config = RATE_LIMITS[endpoint];

  const supabase = getSupabaseClient();

  const { data, error } = await supabase.rpc(
    "consume_rate_limit",
    {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_limit: config.limit,
      p_window_seconds: config.windowSeconds,
    }
  );

  if (error || typeof data !== "boolean") {
    console.error("Rate limit verification failed.");

    throw new Error(
      "Unable to verify request limit."
    );
  }

  return {
    allowed: data,
    retryAfter: config.windowSeconds,
  };
}