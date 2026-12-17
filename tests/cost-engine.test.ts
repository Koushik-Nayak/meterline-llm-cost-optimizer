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

  it("rejects workloads exceeding the input token limit", () => {
    const model = {
      ...testModel,
      maxInputTokens: 999,
    };

    expect(() =>
      calculateLineCost(testLine, model)
    ).toThrow("Workload exceeds token limits");
  });

  it("rejects workloads exceeding the combined context limit", () => {
    const model = {
      ...testModel,
      maxContextTokens: 1499,
    };

    expect(() =>
      calculateLineCost(testLine, model)
    ).toThrow("Workload exceeds token limits");
  });

  it("rejects workloads exceeding the output token limit", () => {
    const model = {
      ...testModel,
      maxOutputTokens: 499,
    };

    expect(() =>
      calculateLineCost(testLine, model)
    ).toThrow("Workload exceeds token limits");
  });

  it("accepts workloads at the exact token limits", () => {
    const model = {
      ...testModel,
      maxInputTokens: 1000,
      maxOutputTokens: 500,
      maxContextTokens: 1500,
    };

    const result = calculateLineCost(
      testLine,
      model
    );

    expect(result.totalCost).toBeCloseTo(700);
  });

  it("calculates costs for workloads with zero output tokens", () => {
    const result = calculateLineCost(
      {
        ...testLine,
        outputTokensPerRequest: 0,
      },
      testModel
    );

    expect(result.monthlyOutputTokens).toBe(0);
    expect(result.inputCost).toBeCloseTo(200);
    expect(result.outputCost).toBe(0);
    expect(result.totalCost).toBeCloseTo(200);
  });
});
