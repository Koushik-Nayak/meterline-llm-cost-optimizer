
import { describe, expect, it } from "vitest";

import {
  aiIntakeRequestSchema,
  aiIntakeResponseSchema,
  AI_MAX_INPUT_CHARS,
} from "../src/schemas/ai-intake";

import type {
  AIIntakeResponse,
} from "../src/schemas/ai-intake";

function createValidResponse(): AIIntakeResponse {
  return {
    workload: {
      name: "Customer Support Workload",
      lines: [
        {
          id: "line-1",
          name: "Customer Support Chatbot",
          modelId: "gpt-6.2-sol",
          monthlyRequests: 200000,
          inputTokensPerRequest: 1000,
          outputTokensPerRequest: 500,
          taskType: "chat",
          qualityRequirement: "good-enough",
          cacheShare: 0.4,
          batchShare: 0.2,
        },
      ],
    },
    inferredFields: [
      {
        lineId: "line-1",
        field: "qualityRequirement",
        reason: "Default quality requirement.",
      },
    ],
    warnings: [],
  };
}

describe("AI intake request validation", () => {
  it("accepts a valid workload description", () => {
    const result = aiIntakeRequestSchema.safeParse({
      description:
        "We use GPT-6.2 Sol for customer support.",
    });

    expect(result.success).toBe(true);
  });

  it("rejects descriptions that are too short", () => {
    const result = aiIntakeRequestSchema.safeParse({
      description: "Hi",
    });

    expect(result.success).toBe(false);
  });

  it("rejects descriptions exceeding the character limit", () => {
    const result = aiIntakeRequestSchema.safeParse({
      description: "a".repeat(
        AI_MAX_INPUT_CHARS + 1
      ),
    });

    expect(result.success).toBe(false);
  });

  it("rejects unexpected request properties", () => {
    const result = aiIntakeRequestSchema.safeParse({
      description:
        "We use GPT-6.2 Sol for customer support.",
      unexpectedField: true,
    });

    expect(result.success).toBe(false);
  });
});

describe("AI intake response validation", () => {
  it("accepts a valid structured AI response", () => {
    const result = aiIntakeResponseSchema.safeParse(
      createValidResponse()
    );

    expect(result.success).toBe(true);

    if (result.success) {
      expect(
        result.data.workload.lines[0].monthlyRequests
      ).toBe(200000);

      expect(
        result.data.workload.lines[0].cacheShare
      ).toBe(0.4);

      expect(
        result.data.inferredFields
      ).toHaveLength(1);
    }
  });

  it("rejects unsupported model IDs", () => {
    const response = createValidResponse();

    response.workload.lines[0].modelId =
      "invented-model";

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects negative request volumes", () => {
    const response = createValidResponse();

    response.workload.lines[0].monthlyRequests = -100;

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects cache shares above 100 percent", () => {
    const response = createValidResponse();

    response.workload.lines[0].cacheShare = 1.5;

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects negative batch shares", () => {
    const response = createValidResponse();

    response.workload.lines[0].batchShare = -0.2;

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects empty workload arrays", () => {
    const response = createValidResponse();

    response.workload.lines = [];

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects inferences referencing unknown workload lines", () => {
    const response = createValidResponse();

    response.inferredFields[0].lineId =
      "unknown-line";

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects duplicate inferred fields", () => {
    const response = createValidResponse();

    response.inferredFields.push({
      ...response.inferredFields[0],
    });

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects duplicate workload IDs", () => {
    const response = createValidResponse();

    response.workload.lines.push({
      ...response.workload.lines[0],
    });

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects responses containing unexpected cost calculations", () => {
    const response = {
      ...createValidResponse(),
      monthlySavings: 5000,
    };

    expect(
      aiIntakeResponseSchema.safeParse(response)
        .success
    ).toBe(false);
  });

  it("rejects responses missing required workload fields", () => {
    const response = createValidResponse();

    const invalidResponse = {
      ...response,
      workload: {
        ...response.workload,
        lines: [
          {
            ...response.workload.lines[0],
            monthlyRequests: undefined,
          },
        ],
      },
    };

    expect(
      aiIntakeResponseSchema.safeParse(
        invalidResponse
      ).success
    ).toBe(false);
  });
});
