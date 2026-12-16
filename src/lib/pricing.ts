
import type {
  ModelPricing,
  WorkloadLine,
} from "../types/workload";

export const TOKENS_PER_MILLION = 1_000_000;

export interface EffectivePricing {
  inputPrice: number;
  outputPrice: number;
  cacheReadPrice: number | null;
  cacheWritePrice: number | null;
}

export function getEffectivePricing(
  model: ModelPricing,
  inputTokens: number
): EffectivePricing {
  const contextRate = [...(model.contextPricing ?? [])]
    .sort(
      (a, b) =>
        b.inputTokenThreshold - a.inputTokenThreshold
    )
    .find(
      (rate) =>
        inputTokens > rate.inputTokenThreshold
    );

  if (contextRate) {
    return {
      inputPrice: contextRate.inputPricePerMillion,
      outputPrice: contextRate.outputPricePerMillion,
      cacheReadPrice:
        contextRate.cachedInputPricePerMillion,
      cacheWritePrice:
        contextRate.cacheWritePricePerMillion ?? null,
    };
  }

  return {
    inputPrice: model.inputPricePerMillion,
    outputPrice: model.outputPricePerMillion,
    cacheReadPrice: model.cachedInputPricePerMillion,
    cacheWritePrice:
      model.cacheWritePricePerMillion ?? null,
  };
}

export function supportsTokenLimits(
  model: ModelPricing,
  line: WorkloadLine
): boolean {
  if (
    model.maxInputTokens !== undefined &&
    line.inputTokensPerRequest > model.maxInputTokens
  ) {
    return false;
  }

  const totalTokens =
    line.inputTokensPerRequest +
    line.outputTokensPerRequest;

  if (
    model.maxContextTokens !== undefined &&
    totalTokens > model.maxContextTokens
  ) {
    return false;
  }

  if (
    model.maxOutputTokens !== undefined &&
    line.outputTokensPerRequest > model.maxOutputTokens
  ) {
    return false;
  }

  return true;
}

export function calculateTokenCost(
  tokens: number,
  pricePerMillion: number
): number {
  return (
    (tokens / TOKENS_PER_MILLION) *
    pricePerMillion
  );
}

export interface CacheEstimate {
  eligible: boolean;
  savings: number;
  readTokens: number;
  writeTokens: number;
  reason: string;
}

function noCacheSavings(
  reason: string
): CacheEstimate {
  return {
    eligible: false,
    savings: 0,
    readTokens: 0,
    writeTokens: 0,
    reason,
  };
}

export function estimateCacheSavings(
  line: WorkloadLine,
  model: ModelPricing,
  trafficShare = 1
): CacheEstimate {
  if (
    !Number.isFinite(trafficShare) ||
    trafficShare < 0 ||
    trafficShare > 1
  ) {
    throw new Error(
      "Traffic share must be between 0 and 1."
    );
  }

  if (line.cacheShare <= 0 || trafficShare === 0) {
    return noCacheSavings(
      "No repeated prefix traffic."
    );
  }

  if (!model.verifiedAt) {
    return noCacheSavings(
      "Model pricing has not been verified."
    );
  }

  if (
    model.cacheMode === "unsupported" ||
    model.cacheMode === undefined
  ) {
    return noCacheSavings(
      "Cache eligibility has not been established."
    );
  }

  const pricing = getEffectivePricing(
    model,
    line.inputTokensPerRequest
  );

  if (pricing.cacheReadPrice === null) {
    return noCacheSavings(
      "No published cache read price."
    );
  }

  if (model.minimumCacheableTokens === undefined) {
    return noCacheSavings(
      "Minimum cacheable prefix length is unverified."
    );
  }

  const rawPrefixTokens = Math.floor(
    line.inputTokensPerRequest * line.cacheShare
  );

  const blockSize = model.cacheBlockSize ?? 1;

  if (!Number.isInteger(blockSize) || blockSize < 1) {
    throw new Error("Invalid cache block size.");
  }

  const prefixTokens =
    Math.floor(rawPrefixTokens / blockSize) * blockSize;

  if (prefixTokens < model.minimumCacheableTokens) {
    return noCacheSavings(
      "Repeated prefix is below the minimum cacheable length."
    );
  }

  if (
    model.cacheStoragePricePerMillionPerHour !==
      undefined &&
    model.cacheStoragePricePerMillionPerHour > 0
  ) {
    return noCacheSavings(
      "Cache storage duration is required for an accurate estimate."
    );
  }

  if (
    model.cacheMode === "explicit" &&
    pricing.cacheWritePrice === null
  ) {
    return noCacheSavings(
      "Explicit cache write pricing is unavailable."
    );
  }

  const requests =
    line.monthlyRequests * trafficShare;

  // Illustrative assumption:
  // 80% cache hits and 20% misses or writes.
  const hitRate = 0.8;

  const repeatedTokens =
    requests * prefixTokens;

  const readTokens =
    repeatedTokens * hitRate;

  const writeTokens =
    repeatedTokens * (1 - hitRate);

  const originalCost = calculateTokenCost(
    repeatedTokens,
    pricing.inputPrice
  );

  const readCost = calculateTokenCost(
    readTokens,
    pricing.cacheReadPrice
  );

  const writeCost = calculateTokenCost(
    writeTokens,
    pricing.cacheWritePrice ??
      pricing.inputPrice
  );

  const savings = Math.max(
    0,
    originalCost - readCost - writeCost
  );

  return {
    eligible: true,
    savings,
    readTokens,
    writeTokens,
    reason:
      "Estimated using an assumed 80% cache hit rate and 20% cache misses or writes.",
  };
}

export function estimateBatchSavings(
  monthlyCost: number,
  model: ModelPricing,
  batchShare: number
): number {
  if (
    !Number.isFinite(monthlyCost) ||
    monthlyCost < 0
  ) {
    throw new Error("Invalid monthly cost.");
  }

  if (
    !Number.isFinite(batchShare) ||
    batchShare < 0 ||
    batchShare > 1
  ) {
    throw new Error(
      "Batch share must be between 0 and 1."
    );
  }

  if (!model.verifiedAt) {
    return 0;
  }

  if (
    model.batchDiscount < 0 ||
    model.batchDiscount > 1
  ) {
    throw new Error("Invalid batch discount.");
  }

  return (
    monthlyCost *
    batchShare *
    model.batchDiscount
  );
}
