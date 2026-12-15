import { NextResponse } from "next/server";
import { leadSchema } from "@/schemas/lead";
import { createLead } from "@/lib/lead-service";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 8192;

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      {
        success: false,
        error: "Email delivery is temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  try {
    const reader = request.body?.getReader();

    if (!reader) {
      return NextResponse.json(
        { success: false, error: "Request body is required." },
        { status: 400 }
      );
    }

    const decoder = new TextDecoder();
    let body = "";
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > MAX_REQUEST_BYTES) {
        await reader.cancel();

        return NextResponse.json(
          { success: false, error: "Request is too large." },
          { status: 413 }
        );
      }

      body += decoder.decode(value, { stream: true });
    }

    body += decoder.decode();

    let input: unknown;

    try {
      input = JSON.parse(body);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const validated = leadSchema.safeParse(input);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide valid contact details.",
        },
        { status: 400 }
      );
    }

    const result = await createLead(validated.data);

    return NextResponse.json(
      {
        success: true,
        data: result,
        message: result.emailSent
          ? "Your report email was accepted for delivery."
          : "Your details were saved, but email sending failed.",
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "REPORT_NOT_FOUND"
    ) {
      return NextResponse.json(
        { success: false, error: "Report not found." },
        { status: 404 }
      );
    }

    console.error("Lead capture request failed.");

    return NextResponse.json(
      {
        success: false,
        error: "Unable to process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}