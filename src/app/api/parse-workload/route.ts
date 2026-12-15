import { arePublicApisEnabled } from "@/lib/api-config";
import { checkRateLimit } from "@/lib/rate-limit";
import { AIBudgetExceededError } from "@/lib/ai-budget";
import { NextRequest, NextResponse } from "next/server";
import { extractWorkload } from "@/lib/ai-intake";
import { aiIntakeRequestSchema } from "@/schemas/ai-intake";
import {
  readJsonBody,
  RequestBodyError,
} from "@/lib/request-body";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 32768;

export async function POST(request: NextRequest) {
  if (!arePublicApisEnabled()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "AI intake is temporarily unavailable. Please use manual input.",
      },
      { status: 503 }
    );
  }

  try {
    const rateLimit = await checkRateLimit(
      request,
      "parse-workload"
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const body = await readJsonBody(
      request,
      MAX_REQUEST_BYTES
    );

    const validated =
      aiIntakeRequestSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            validated.error.issues[0]?.message ??
            "Invalid workload description.",
        },
        { status: 400 }
      );
    }

    const result = await extractWorkload(
      validated.data.description
    );

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof AIBudgetExceededError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    if (error instanceof RequestBodyError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: error.status }
      );
    }

    console.error("AI workload extraction failed.");

    return NextResponse.json(
      {
        success: false,
        error:
          "AI could not process your workload. Please try again or use manual input.",
      },
      { status: 503 }
    );
  }
}