import { describe, expect, it } from "vitest";
import { getModelById } from "../src/data/models";
import { supportsTokenLimits } from "../src/lib/pricing";
import type { WorkloadLine } from "../src/types/workload";

const model = getModelById("gemini-3.1-flash-lite")!;

const line: WorkloadLine = {
  id: "token-limit-test",
  name: "Token limit test",
  modelId: model.id,
  monthlyRequests: 1000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "cheapest-that-works",
  cacheShare: 0,
  batchShare: 0,
};

describe("Model token limits", () => {
  it("accepts a normal workload", () => {
    expect(supportsTokenLimits(model, line)).toBe(true);
  });

  it("accepts the exact maximum input limit", () => {
    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: 1_048_576,
      })
    ).toBe(true);
  });

  it("rejects input above the maximum limit", () => {
    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: 1_048_577,
      })
    ).toBe(false);
  });

  it("accepts the exact maximum output limit", () => {
    expect(
      supportsTokenLimits(model, {
        ...line,
        outputTokensPerRequest: 65_536,
      })
    ).toBe(true);
  });

  it("rejects output above the maximum limit", () => {
    expect(
      supportsTokenLimits(model, {
        ...line,
        outputTokensPerRequest: 65_537,
      })
    ).toBe(false);
  });

  it("still enforces combined context limits", () => {
    const limitedModel = {
      ...model,
      maxContextTokens: 2000,
    };

    expect(
      supportsTokenLimits(limitedModel, {
        ...line,
        inputTokensPerRequest: 1500,
        outputTokensPerRequest: 501,
      })
    ).toBe(false);
  });
});
