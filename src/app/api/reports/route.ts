import { arePublicApisEnabled } from "@/lib/api-config";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";

import { saveReport } from "@/lib/report-service";
import { workloadSchema } from "@/schemas/workload";
import { getModelById } from "@/data/models";
import { supportsTokenLimits } from "@/lib/pricing";
import {
  readJsonBody,
  RequestBodyError,
} from "@/lib/request-body";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 65536;

export async function POST(request: NextRequest) {
  if (!arePublicApisEnabled()) {
    return NextResponse.json(
      {
        success: false,
        error: "Report creation is temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  try {
    const rateLimit = await checkRateLimit(
      request,
      "reports"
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

    const validated = workloadSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            validated.error.issues[0]?.message ??
            "Invalid workload data.",
        },
        { status: 400 }
      );
    }

    for (const line of validated.data.lines) {
      const model = getModelById(line.modelId);

      if (!model) {
        return NextResponse.json(
          {
            success: false,
            error: "Unsupported model.",
          },
          { status: 400 }
        );
      }

      if (!supportsTokenLimits(model, line)) {
        return NextResponse.json(
          {
            success: false,
            error: "Workload exceeds model token limits.",
          },
          { status: 400 }
        );
      }
    }

    const report = await saveReport(validated.data);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: report.id,
          sharePath: `/reports/${report.id}`,
          result: report.result,
          createdAt: report.createdAt,
        },
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof RequestBodyError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: error.status }
      );
    }

    console.error("Report creation failed.");

    return NextResponse.json(
      {
        success: false,
        error: "Unable to save the report. Please try again.",
      },
      { status: 500 }
    );
  }
}