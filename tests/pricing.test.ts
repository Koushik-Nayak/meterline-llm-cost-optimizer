
import { describe, expect, it } from "vitest";

import {
  getEffectivePricing,
  supportsTokenLimits,
  calculateTokenCost,
  estimateCacheSavings,
  estimateBatchSavings,
} from "../src/lib/pricing";

import { calculateLineCost } from "../src/lib/cost-engine";

import type {
  ModelPricing,
  WorkloadLine,
} from "../src/types/workload";

// Synthetic pricing fixture for deterministic tests.
// These values do not represent actual provider prices.
const testModel: ModelPricing = {
  id: "test-model",
  name: "Test Model",
  provider: "openai",
  tier: "mid",

  inputPricePerMillion: 2,
  outputPricePerMillion: 10,

  cachedInputPricePerMillion: 0.2,
  cacheWritePricePerMillion: 2.5,

  minimumCacheableTokens: 1024,
  cacheMode: "explicit",

  batchDiscount: 0.5,

  maxContextTokens: 200_000,
  maxOutputTokens: 16_000,

  contextPricing: [
    {
      inputTokenThreshold: 100_000,
      inputPricePerMillion: 4,
      outputPricePerMillion: 20,
      cachedInputPricePerMillion: 0.4,
      cacheWritePricePerMillion: 5,
    },
  ],

  supportedTasks: ["chat"],
  sourceUrl: "",
  verifiedAt: "2026-12-15",
};

const testLine: WorkloadLine = {
  id: "line-1",
  name: "Support chatbot",
  modelId: "test-model",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 2000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0.75,
  batchShare: 0.4,
};

describe("Pricing utility", () => {
  it("calculates token cost per million tokens", () => {
    expect(
      calculateTokenCost(500_000, 2)
    ).toBe(1);
  });

  it("uses standard pricing below the context threshold", () => {
    const pricing = getEffectivePricing(
      testModel,
      50_000
    );

    expect(pricing.inputPrice).toBe(2);
    expect(pricing.outputPrice).toBe(10);
  });

  it("uses standard pricing at the exact threshold", () => {
    const pricing = getEffectivePricing(
      testModel,
      100_000
    );

    expect(pricing.inputPrice).toBe(2);
  });

  it("uses higher rates above the context threshold", () => {
    const pricing = getEffectivePricing(
      testModel,
      100_001
    );

    expect(pricing.inputPrice).toBe(4);
    expect(pricing.outputPrice).toBe(20);
    expect(pricing.cacheReadPrice).toBe(0.4);
    expect(pricing.cacheWritePrice).toBe(5);
  });

  it("uses context pricing in the baseline engine", () => {
    const result = calculateLineCost(
      {
        ...testLine,
        monthlyRequests: 1000,
        inputTokensPerRequest: 120_000,
        outputTokensPerRequest: 1000,
      },
      testModel
    );

    expect(result.inputCost).toBe(480);
    expect(result.outputCost).toBe(20);
    expect(result.totalCost).toBe(500);
  });

  it("accepts workloads within token limits", () => {
    expect(
      supportsTokenLimits(testModel, testLine)
    ).toBe(true);
  });

  it("rejects workloads exceeding the context limit", () => {
    expect(
      supportsTokenLimits(testModel, {
        ...testLine,
        inputTokensPerRequest: 200_000,
      })
    ).toBe(false);
  });

  it("rejects workloads exceeding the output limit", () => {
    expect(
      supportsTokenLimits(testModel, {
        ...testLine,
        outputTokensPerRequest: 16_001,
      })
    ).toBe(false);
  });

  it("accounts for cache reads and writes", () => {
    const result = estimateCacheSavings(
      testLine,
      testModel
    );

    expect(result.eligible).toBe(true);

    expect(result.readTokens)
      .toBeCloseTo(120_000_000);

    expect(result.writeTokens)
      .toBeCloseTo(30_000_000);

    expect(result.savings)
      .toBeCloseTo(201);
  });

  it("rejects prefixes below the minimum cacheable length", () => {
    const result = estimateCacheSavings(
      {
        ...testLine,
        cacheShare: 0.1,
      },
      testModel
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("does not estimate cache savings for unverified pricing", () => {
    const result = estimateCacheSavings(
      testLine,
      {
        ...testModel,
        verifiedAt: "",
      }
    );

    expect(result.savings).toBe(0);
  });

  it("does not estimate explicit caching without write pricing", () => {
    const result = estimateCacheSavings(
      testLine,
      {
        ...testModel,
        cacheWritePricePerMillion: null,
      }
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("excludes caching when storage duration is unknown", () => {
    const result = estimateCacheSavings(
      testLine,
      {
        ...testModel,
        cacheStoragePricePerMillionPerHour: 4.5,
      }
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("applies batch discounts only to eligible traffic", () => {
    expect(
      estimateBatchSavings(1000, testModel, 0.4)
    ).toBe(200);
  });

  it("does not apply batch discounts to unverified models", () => {
    expect(
      estimateBatchSavings(
        1000,
        {
          ...testModel,
          verifiedAt: "",
        },
        0.4
      )
    ).toBe(0);
  });

  it("keeps cache and batch savings on separate traffic", () => {
    const baseline = calculateLineCost(
      testLine,
      testModel
    ).totalCost;

    const batchSavings = estimateBatchSavings(
      baseline,
      testModel,
      testLine.batchShare
    );

    const cacheSavings = estimateCacheSavings(
      testLine,
      testModel,
      1 - testLine.batchShare
    ).savings;

    expect(baseline).toBeCloseTo(900);
    expect(batchSavings).toBeCloseTo(180);
    expect(cacheSavings).toBeCloseTo(120.6);

    expect(
      baseline - batchSavings - cacheSavings
    ).toBeCloseTo(599.4);
  });

  it("rejects invalid batch shares", () => {
    expect(() =>
      estimateBatchSavings(
        1000,
        testModel,
        1.5
      )
    ).toThrow();
  });
});
