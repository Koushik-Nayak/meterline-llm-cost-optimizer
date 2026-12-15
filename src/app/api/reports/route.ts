
import { NextRequest, NextResponse } from "next/server";

import { saveReport } from "@/lib/report-service";
import { workloadSchema } from "@/schemas/workload";
import { getModelById } from "@/data/models";
import { supportsTokenLimits } from "@/lib/pricing";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 65536;

export async function POST(request: NextRequest) {
  // Keep report creation development-only until
  // persistent rate limiting is implemented.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      {
        success: false,
        error: "Report creation is temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  try {
    const rawBody = await request.text();

    if (
      Buffer.byteLength(rawBody, "utf8") >
      MAX_REQUEST_BYTES
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Request is too large.",
        },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request.",
        },
        { status: 400 }
      );
    }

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
  } catch {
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
