
import { NextRequest, NextResponse } from "next/server";
import { extractWorkload } from "@/lib/ai-intake";
import { aiIntakeRequestSchema } from "@/schemas/ai-intake";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  // Temporary development-only access.
  // Public access requires persistent rate and budget limits.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      {
        success: false,
        error: "AI intake is temporarily unavailable. Please use manual input.",
      },
      { status: 503 }
    );
  }

  try {
    const rawBody = await request.text();

    if (Buffer.byteLength(rawBody, "utf8") > 32768) {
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

    const validated = aiIntakeRequestSchema.safeParse(body);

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
  } catch {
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
