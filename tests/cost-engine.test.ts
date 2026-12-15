
import { describe, expect, it } from "vitest";

import {
  calculateLineCost,
  calculateBaseline,
} from "../src/lib/cost-engine";

import { getModelById } from "../src/data/models";

import type {
  Workload,
  WorkloadLine,
  ModelPricing,
} from "../src/types/workload";

const testModel: ModelPricing = {
  id: "test-model",
  name: "Test Model",
  provider: "openai",
  tier: "mid",
  inputPricePerMillion: 2,
  outputPricePerMillion: 10,
  cachedInputPricePerMillion: 0.2,
  batchDiscount: 0.5,
  supportedTasks: ["chat"],
  sourceUrl: "",
  verifiedAt: "",
};

const testLine: WorkloadLine = {
  id: "line-1",
  name: "Support chatbot",
  modelId: "gpt-6.2-sol",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0,
  batchShare: 0,
};

describe("Cost engine", () => {
  it("calculates monthly token usage correctly", () => {
    const result = calculateLineCost(
      testLine,
      testModel
    );

    expect(result.monthlyInputTokens)
      .toBe(100_000_000);

    expect(result.monthlyOutputTokens)
      .toBe(50_000_000);
  });

  it("calculates input and output costs correctly", () => {
    const result = calculateLineCost(
      testLine,
      testModel
    );

    expect(result.inputCost).toBeCloseTo(200);
    expect(result.outputCost).toBeCloseTo(500);
    expect(result.totalCost).toBeCloseTo(700);
  });

  it("calculates total monthly and annual costs", () => {
    const workload: Workload = {
      name: "Test workload",
      lines: [
        testLine,
        {
          ...testLine,
          id: "line-2",
          name: "Second chatbot",
        },
      ],
    };

    const model = getModelById(testLine.modelId);

    if (!model) {
      throw new Error("Test model not found");
    }

    const expectedCost =
      calculateLineCost(testLine, model).totalCost * 2;

    const result = calculateBaseline(workload);

    expect(result.monthlyCost)
      .toBeCloseTo(expectedCost);

    expect(result.annualCost)
      .toBeCloseTo(expectedCost * 12);
  });

  it("rejects an unknown model", () => {
    const workload: Workload = {
      name: "Invalid workload",
      lines: [
        {
          ...testLine,
          modelId: "unknown-model",
        },
      ],
    };

    expect(() => calculateBaseline(workload))
      .toThrow("Unknown model");
  });

  it("rejects invalid negative request counts", () => {
    const workload: Workload = {
      name: "Invalid workload",
      lines: [
        {
          ...testLine,
          monthlyRequests: -100,
        },
      ],
    };

    expect(() => calculateBaseline(workload))
      .toThrow();
  });
});
