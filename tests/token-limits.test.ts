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


describe("Published catalogue token limits", () => {
  const specifications = [
    ["gpt-6.3-astra", 1_050_000, 128_000],
    ["gpt-6.2-sol", 1_050_000, 128_000],
    ["gpt-6-luna", 1_050_000, 128_000],
    ["claude-fable-5-2", 1_000_000, 128_000],
    ["claude-opus-5-5", 1_000_000, 128_000],
    ["claude-sonnet-5-5", 1_000_000, 128_000],
    ["claude-haiku-5-5", 1_000_000, 128_000],
    ["gemini-4-carbon", 1_000_000, 64_000],
    ["gemini-4-hydrogen", 1_000_000, 64_000],
  ] as const;

  it.each(specifications)(
    "preserves configured limits for %s",
    async (modelId, context, output) => {
      const { getModelById } = await import(
        "../src/data/models"
      );

      const model = getModelById(modelId);

      expect(model).toBeDefined();
      expect(model?.maxContextTokens).toBe(context);
      expect(model?.maxOutputTokens).toBe(output);
    }
  );
});

describe("Mistral verified context limits", () => {
  const cases = [
    ["mistral-large-4", 1_000_000],
    ["mistral-small-2603", 256_000],
    ["ministral-3-3b", 256_000],
  ] as const;

  it.each(cases)(
    "accepts the exact context boundary for %s",
    (modelId, context) => {
      const model = getModelById(modelId)!;

      expect(model.maxContextTokens).toBe(context);

      expect(
        supportsTokenLimits(model, {
          ...line,
          modelId,
          inputTokensPerRequest: context - 500,
          outputTokensPerRequest: 500,
        })
      ).toBe(true);
    }
  );

  it.each(cases)(
    "rejects workloads above the context boundary for %s",
    (modelId, context) => {
      const model = getModelById(modelId)!;

      expect(
        supportsTokenLimits(model, {
          ...line,
          modelId,
          inputTokensPerRequest: context - 499,
          outputTokensPerRequest: 500,
        })
      ).toBe(false);
    }
  );
});
