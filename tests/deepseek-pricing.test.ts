import { describe, expect, it } from "vitest";

import { getModelById } from "../src/data/models";

import {
  estimateCacheSavings,
  estimateBatchSavings,
  supportsTokenLimits,
} from "../src/lib/pricing";

import type { WorkloadLine } from "../src/types/workload";

const line: WorkloadLine = {
  id: "deepseek-test",
  name: "DeepSeek workload",
  modelId: "deepseek-v4-pro",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 8192,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0.8,
  batchShare: 0.5,
};

describe("DeepSeek pricing verification", () => {
  it.each([
    ["deepseek-v4-pro", 1.32, 3.96, 0.044],
    ["deepseek-flash", 0.3, 1.2, 0.006],
  ])("uses verified peak rates for %s", (id, input, output, cache) => {
    const model = getModelById(id)!;

    expect(model.inputPricePerMillion).toBe(input);
    expect(model.outputPricePerMillion).toBe(output);
    expect(model.cachedInputPricePerMillion).toBe(cache);
  });

  it.each([
    "deepseek-v4-pro",
    "deepseek-flash",
  ])("does not treat off-peak rates as batch discounts for %s", (id) => {
    const model = getModelById(id)!;

    expect(model.batchDiscount).toBe(0);
    expect(estimateBatchSavings(1000, model, 1)).toBe(0);
  });

  it.each([
    "deepseek-v4-pro",
    "deepseek-flash",
  ])("excludes unverified cache eligibility for %s", (id) => {
    const model = getModelById(id)!;

    const result = estimateCacheSavings(
      { ...line, modelId: id },
      model
    );

    expect(model.cacheMode).toBe("automatic");
    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
    expect(result.reason).toContain("unverified");
  });

  it.each([
    "deepseek-v4-pro",
    "deepseek-flash",
  ])("enforces published token limits for %s", (id) => {
    const model = getModelById(id)!;

    expect(model.maxContextTokens).toBe(1_000_000);
    expect(model.maxOutputTokens).toBe(384_000);

    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: 616_000,
        outputTokensPerRequest: 384_000,
      })
    ).toBe(true);

    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: 616_001,
        outputTokensPerRequest: 384_000,
      })
    ).toBe(false);

    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: 1000,
        outputTokensPerRequest: 384_001,
      })
    ).toBe(false);
  });
});
