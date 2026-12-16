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
    expect(pricing.outputPrice).toBe(15);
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

describe("Provider tier coverage", () => {
  it("covers all three tiers for five provider categories", () => {
    const providers = [
      "openai",
      "anthropic",
      "google",
      "mistral",
      "open-weight",
    ];

    for (const provider of providers) {
      const tiers = new Set(
        models
          .filter((model) => model.provider === provider)
          .map((model) => model.tier)
      );

      expect(tiers.has("flagship")).toBe(true);
      expect(tiers.has("mid")).toBe(true);
      expect(tiers.has("small")).toBe(true);
    }
  });

  it("documents the current DeepSeek coverage exception", () => {
    const deepseekModels = models.filter(
      (model) => model.provider === "deepseek"
    );

    expect(deepseekModels).toHaveLength(2);

    expect(
      deepseekModels.some(
        (model) => model.tier === "flagship"
      )
    ).toBe(true);

    expect(
      deepseekModels.some(
        (model) => model.tier === "mid"
      )
    ).toBe(true);
  });

  it("contains Gemini 4 Carbon with standard pricing", () => {
    const model = getModelById("gemini-4-carbon");

    expect(model).toBeDefined();
    expect(model?.provider).toBe("google");
    expect(model?.tier).toBe("flagship");
    expect(model?.inputPricePerMillion).toBe(4);
    expect(model?.outputPricePerMillion).toBe(20);
    expect(model?.cachedInputPricePerMillion).toBe(0.2);
    expect(model?.batchDiscount).toBe(0.5);
  });

  it("rejects Carbon caching below the minimum prefix", () => {
    const model = getModelById("gemini-4-carbon")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        inputTokensPerRequest: 4095,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("calculates Carbon caching at the minimum prefix", () => {
    const model = getModelById("gemini-4-carbon")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        monthlyRequests: 100_000,
        inputTokensPerRequest: 4096,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.readTokens).toBeCloseTo(327_680_000);
    expect(result.writeTokens).toBeCloseTo(81_920_000);
    expect(result.savings).toBeCloseTo(1245.184);
  });

  it("configures implicit caching for eligible Gemini models", () => {
    const modelIds = [
      "gemini-4-carbon",
      "gemini-4-hydrogen",
      "gemini-3.1-pro-preview",
    ];

    for (const id of modelIds) {
      const model = getModelById(id)!;

      expect(model.cacheMode).toBe("automatic");
      expect(model.minimumCacheableTokens).toBe(4096);
      expect(model.cacheStoragePricePerMillionPerHour)
        .toBeUndefined();
    }
  });
});


describe("OpenAI verified long-context pricing", () => {
  const cases = [
    ["gpt-6.3-astra", 40, 60],
    ["gpt-6.2-sol", 10, 15],
    ["gpt-6-luna", 0.5, 0.75],
  ] as const;

  it.each(cases)(
    "preserves verified context prices for %s",
    (modelId, shortOutput, longOutput) => {
      const model = getModelById(modelId)!;

      expect(
        getEffectivePricing(model, 272_000).outputPrice
      ).toBe(shortOutput);

      expect(
        getEffectivePricing(model, 272_001).outputPrice
      ).toBe(longOutput);

      expect(model.batchDiscount).toBe(0.5);
    }
  );
});

describe("Gemini verified pricing", () => {
  const cases = [
    ["gemini-4-carbon", 4, 20, 0.2],
    ["gemini-4-hydrogen", 1.5, 7.5, 0.075],
    ["gemini-3.1-pro-preview", 2, 12, 0.2],
    ["gemini-3.1-flash-lite", 0.25, 1.5, 0.025],
  ] as const;

  it.each(cases)(
    "preserves standard pricing for %s",
    (id, input, output, cached) => {
      const model = getModelById(id)!;

      expect(model.inputPricePerMillion).toBe(input);
      expect(model.outputPricePerMillion).toBe(output);
      expect(model.cachedInputPricePerMillion).toBe(cached);
      expect(model.batchDiscount).toBe(0.5);
    }
  );

  it("applies Pro Preview long-context pricing above 200k", () => {
    const model = getModelById("gemini-3.1-pro-preview")!;

    const standard = getEffectivePricing(model, 200_000);
    const extended = getEffectivePricing(model, 200_001);

    expect(standard.inputPrice).toBe(2);
    expect(standard.outputPrice).toBe(12);
    expect(standard.cacheReadPrice).toBe(0.2);

    expect(extended.inputPrice).toBe(4);
    expect(extended.outputPrice).toBe(18);
    expect(extended.cacheReadPrice).toBe(0.4);
  });

  it("calculates Hydrogen implicit caching savings", () => {
    const model = getModelById("gemini-4-hydrogen")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        monthlyRequests: 100_000,
        inputTokensPerRequest: 4096,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.savings).toBeCloseTo(466.944);
  });

  it("excludes unverified Flash-Lite caching savings", () => {
    const model = getModelById("gemini-3.1-flash-lite")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        inputTokensPerRequest: 8192,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });
});

describe("Mistral verified pricing", () => {
  const cases = [
    ["mistral-large-4", 0.7, 2.1, 0.07],
    ["mistral-small-2603", 0.15, 0.6, null],
    ["ministral-3-3b", 0.1, 0.1, null],
  ] as const;

  it.each(cases)(
    "preserves verified standard prices for %s",
    (id, input, output, cached) => {
      const model = getModelById(id)!;

      expect(model.inputPricePerMillion).toBe(input);
      expect(model.outputPricePerMillion).toBe(output);
      expect(model.cachedInputPricePerMillion).toBe(cached);
      expect(model.batchDiscount).toBe(0.5);
    }
  );

  it("configures verified Large 4 caching", () => {
    const model = getModelById("mistral-large-4")!;

    expect(model.cacheMode).toBe("automatic");
    expect(model.minimumCacheableTokens).toBe(64);
    expect(model.cacheBlockSize).toBe(64);
  });

  it("rejects prefixes shorter than one cache block", () => {
    const model = getModelById("mistral-large-4")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        inputTokensPerRequest: 63,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });

  it("accepts exactly one cache block", () => {
    const model = getModelById("mistral-large-4")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        monthlyRequests: 100_000,
        inputTokensPerRequest: 64,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.readTokens).toBeCloseTo(5_120_000);
    expect(result.savings).toBeCloseTo(3.2256);
  });

  it("rounds incomplete prefixes down to full blocks", () => {
    const model = getModelById("mistral-large-4")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        monthlyRequests: 100_000,
        inputTokensPerRequest: 150,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.readTokens).toBeCloseTo(10_240_000);
    expect(result.writeTokens).toBeCloseTo(2_560_000);
    expect(result.savings).toBeCloseTo(6.4512);
  });

  it("applies block rounding after repeated prefix share", () => {
    const model = getModelById("mistral-large-4")!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: model.id,
        monthlyRequests: 100_000,
        inputTokensPerRequest: 300,
        cacheShare: 0.5,
      },
      model
    );

    expect(result.eligible).toBe(true);
    expect(result.savings).toBeCloseTo(6.4512);
  });

  it("rejects invalid cache block configurations", () => {
    const model = getModelById("mistral-large-4")!;

    expect(() =>
      estimateCacheSavings(
        {
          ...line,
          modelId: model.id,
          cacheShare: 1,
        },
        {
          ...model,
          cacheBlockSize: 0,
        }
      )
    ).toThrow("Invalid cache block size.");
  });

  it.each([
    "mistral-small-2603",
    "ministral-3-3b",
  ])("excludes unpublished cache rates for %s", (id) => {
    const model = getModelById(id)!;

    const result = estimateCacheSavings(
      {
        ...line,
        modelId: id,
        inputTokensPerRequest: 8192,
        cacheShare: 1,
      },
      model
    );

    expect(result.eligible).toBe(false);
    expect(result.savings).toBe(0);
  });
});
