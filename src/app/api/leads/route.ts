import { arePublicApisEnabled } from "@/lib/api-config";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { leadSchema } from "@/schemas/lead";
import { createLead } from "@/lib/lead-service";
import {
  readJsonBody,
  RequestBodyError,
} from "@/lib/request-body";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 8192;

export async function POST(request: Request) {
  if (!arePublicApisEnabled()) {
    return NextResponse.json(
      {
        success: false,
        error: "Lead capture is temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  try {
    const rateLimit = await checkRateLimit(
      request,
      "leads"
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

    const input = await readJsonBody(
      request,
      MAX_REQUEST_BYTES
    );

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
    const purpose = validated.data.purpose;

    let message: string;

    if (purpose === "meterline-call") {
      message = result.duplicate
        ? "A consultation request already exists."
        : "Your consultation request has been saved.";
    } else if (purpose === "price-drop") {
      message = result.duplicate
        ? "You have already signed up for this report."
        : "Your price-drop preference has been saved.";
    } else {
      message = result.duplicate
        ? "A report email has already been requested."
        : result.emailSent
          ? "Your report email was accepted for delivery."
          : "Your details were saved, but email sending failed.";
    }

    return NextResponse.json(
      {
        success: true,
        data: result,
        message,
      },
      {
        status: result.duplicate ? 200 : 201,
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

    if (error instanceof Error) {
      if (error.message === "REPORT_NOT_FOUND") {
        return NextResponse.json(
          {
            success: false,
            error: "Report not found.",
          },
          { status: 404 }
        );
      }

      if (error.message === "LEAD_PURPOSE_NOT_ELIGIBLE") {
        return NextResponse.json(
          {
            success: false,
            error: "This option is not available for your savings report.",
          },
          { status: 400 }
        );
      }
    }

    console.error("Lead capture request failed.");

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
