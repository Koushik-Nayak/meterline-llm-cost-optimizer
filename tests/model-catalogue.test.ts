import { describe, expect, it } from "vitest";

import {
  models,
  getModelById,
} from "../src/data/models";

import {
  getEffectivePricing,
  estimateCacheSavings,
} from "../src/lib/pricing";

import type { WorkloadLine } from "../src/types/workload";

const line: WorkloadLine = {
  id: "cache-test",
  name: "Repeated prompt",
  modelId: "gpt-6.2-sol",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 4_000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0.5,
  batchShare: 0,
};

describe("Model catalogue", () => {
  it("contains unique model IDs", () => {
    const ids = models.map((model) => model.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers all six providers", () => {
    const providers = new Set(
      models.map((model) => model.provider)
    );

    expect(providers.size).toBe(6);
  });

  it("contains non-negative token prices", () => {
    for (const model of models) {
      expect(model.inputPricePerMillion)
        .toBeGreaterThanOrEqual(0);

      expect(model.outputPricePerMillion)
        .toBeGreaterThanOrEqual(0);
    }
  });

  it("uses standard pricing at the context threshold", () => {
    const model = getModelById("gpt-6.2-sol")!;

    const pricing = getEffectivePricing(
      model,
      272_000
    );

    expect(pricing.inputPrice).toBe(2);
    expect(pricing.outputPrice).toBe(10);
  });

  it("uses higher pricing above the context threshold", () => {
    const model = getModelById("gpt-6.2-sol")!;

    const pricing = getEffectivePricing(
      model,
      272_001
    );

    expect(pricing.inputPrice).toBe(4);
    expect(pricing.outputPrice).toBe(20);
  });

  it("calculates savings for an eligible cached prefix", () => {
    const model = getModelById("gpt-6.2-sol")!;

    const result = estimateCacheSavings(
      line,
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.savings).toBeCloseTo(284);
  });

  it("rejects prefixes below the caching threshold", () => {
    const model = getModelById("gpt-6.2-sol")!;

    const result = estimateCacheSavings(
      {
        ...line,
        inputTokensPerRequest: 1_000,
      },
      model
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("contains the replacement Gemini model", () => {
    const model = getModelById(
      "gemini-4-hydrogen"
    );

    expect(model).toBeDefined();
    expect(model?.provider).toBe("google");
    expect(model?.tier).toBe("mid");
  });
});