import { describe, expect, it } from "vitest";

import {
  getModelById,
  getModelsByProvider,
} from "../src/data/models";

import {
  estimateCacheSavings,
  estimateBatchSavings,
  supportsTokenLimits,
} from "../src/lib/pricing";

import {
  meetsQualityRequirement,
} from "../src/lib/optimization-engine";

import type { WorkloadLine } from "../src/types/workload";

const line: WorkloadLine = {
  id: "together-test",
  name: "Together AI workload",
  modelId: "together-glm-5.3",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 8192,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0.8,
  batchShare: 0.5,
};

describe("Together AI pricing verification", () => {
  it.each([
    ["together-glm-5.3", 1.26, 3.96, 0.234],
    ["together-glm-5.3-flash", 0.15, 0.50, 0.03],
    ["together-qwen3.5-9b", 0.17, 0.25, null],
  ])("matches published prices for %s", (id, input, output, cached) => {
    const model = getModelById(id)!;

    expect(model).toBeDefined();
    expect(model.inputPricePerMillion).toBe(input);
    expect(model.outputPricePerMillion).toBe(output);
    expect(model.cachedInputPricePerMillion).toBe(cached);
    expect(model.verifiedAt).toBe("2026-12-17");
  });

  it.each([
    ["together-glm-5.3", 1_048_575],
    ["together-glm-5.3-flash", 1_048_575],
    ["together-qwen3.5-9b", 262_144],
  ])("enforces the context limit for %s", (id, limit) => {
    const model = getModelById(id)!;

    expect(model.maxContextTokens).toBe(limit);

    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: limit - 500,
      })
    ).toBe(true);

    expect(
      supportsTokenLimits(model, {
        ...line,
        inputTokensPerRequest: limit - 499,
      })
    ).toBe(false);
  });

  it.each([
    "together-glm-5.3",
    "together-glm-5.3-flash",
  ])("does not invent cache thresholds for %s", (id) => {
    const model = getModelById(id)!;

    expect(model.cacheMode).toBe("automatic");
    expect(model.minimumCacheableTokens).toBeUndefined();

    const result = estimateCacheSavings(line, model);

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
    expect(result.reason).toContain("unverified");
  });

  it("excludes cache discounts for Qwen3.5 9B", () => {
    const model = getModelById("together-qwen3.5-9b")!;

    expect(model.cachedInputPricePerMillion).toBeNull();
    expect(estimateCacheSavings(line, model).savings).toBe(0);
  });

  it.each([
    "together-glm-5.3",
    "together-glm-5.3-flash",
    "together-qwen3.5-9b",
  ])("does not apply unsupported batch discounts to %s", (id) => {
    const model = getModelById(id)!;

    expect(model.batchDiscount).toBe(0);
    expect(estimateBatchSavings(1000, model, 1)).toBe(0);
  });

  it("maintains three distinct hosted model tiers", () => {
    const models = getModelsByProvider("open-weight");

    expect(models).toHaveLength(3);

    expect(new Set(models.map((model) => model.tier))).toEqual(
      new Set(["flagship", "mid", "small"])
    );
  });

  it("does not silently resolve the removed Qwen model", () => {
    expect(getModelById("together-qwen3.7-plus")).toBeUndefined();
  });

  it("allows GLM-5.3 Flash for mid-tier agentic workloads", () => {
    const model = getModelById("together-glm-5.3-flash")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "agentic-multi-step",
      })
    ).toBe(true);
  });

  it("does not classify Flash coding as frontier quality", () => {
    const model = getModelById("together-glm-5.3-flash")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "code-generation",
        qualityRequirement: "must-stay-frontier",
      })
    ).toBe(false);
  });
});
