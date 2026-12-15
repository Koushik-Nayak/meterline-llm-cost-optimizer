
import type {
  Workload,
  WorkloadLine,
  ModelPricing,
  ModelTier,
  QualityRequirement,
} from "../types/workload";

import { models, getModelById } from "../data/models";
import { workloadSchema } from "../schemas/workload";
import { calculateLineCost } from "./cost-engine";

import {
  supportsTokenLimits,
  estimateCacheSavings,
  estimateBatchSavings,
} from "./pricing";

const COMMITTED_DISCOUNT = 0.2;
const ROUTING_SHARE = 0.3;

const tierRank: Record<ModelTier, number> = {
  small: 1,
  mid: 2,
  flagship: 3,
};

const qualityRank: Record<QualityRequirement, number> = {
  "cheapest-that-works": 1,
  "good-enough": 2,
  "must-stay-frontier": 3,
};

export interface SavingsBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

export interface ModelOption {
  modelId: string;
  modelName: string;
  tier: ModelTier;
  monthlyCost: number;
  tradeOff: string;
}

export interface LineOptimization {
  lineId: string;
  lineName: string;
  currentModel: string;
  recommendedModel: string;
  strategy: "keep" | "downgrade" | "routing";
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  committedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savings: SavingsBreakdown;
  alternatives: ModelOption[];
  reason: string;
  routingShare: number;
  warnings: string[];
}

export interface OptimizationResult {
  workloadName: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  committedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  savings: SavingsBreakdown;
  lines: LineOptimization[];
  message: string;
  warnings: string[];
}

interface TrafficSegment {
  model: ModelPricing;
  share: number;
}

interface Strategy {
  type: "keep" | "downgrade" | "routing";
  segments: TrafficSegment[];
  modelName: string;
  baseCost: number;
  cachingSavings: number;
  batchSavings: number;
  finalCost: number;
  warnings: string[];
}

function emptySavings(): SavingsBreakdown {
  return {
    downgrade: 0,
    caching: 0,
    batch: 0,
    routing: 0,
    committedCapacity: 0,
  };
}

function getTaskTier(
  model: ModelPricing,
  line: WorkloadLine
): ModelTier {
  return (
    model.taskTiers?.[line.taskType] ??
    model.tier
  );
}

export function meetsQualityRequirement(
  model: ModelPricing,
  line: WorkloadLine
): boolean {
  return (
    model.supportedTasks.includes(line.taskType) &&
    tierRank[getTaskTier(model, line)] >=
      qualityRank[line.qualityRequirement]
  );
}

function getEligibleModels(
  line: WorkloadLine
): ModelPricing[] {
  return models
    .filter(
      (model) =>
        Boolean(model.verifiedAt) &&
        supportsTokenLimits(model, line) &&
        meetsQualityRequirement(model, line)
    )
    .sort(
      (a, b) =>
        calculateLineCost(line, a).totalCost -
        calculateLineCost(line, b).totalCost ||
        a.id.localeCompare(b.id)
    );
}

function getTradeOff(tier: ModelTier): string {
  switch (tier) {
    case "flagship":
      return "Higher capability; potentially higher cost.";

    case "mid":
      return "Balance between capability and cost.";

    case "small":
      return "Lower cost; validate quality on real tasks.";
  }
}

export function getModelAlternatives(
  line: WorkloadLine
): ModelOption[] {
  return getEligibleModels(line)
    .slice(0, 3)
    .map((model) => {
      const tier = getTaskTier(model, line);

      return {
        modelId: model.id,
        modelName: model.name,
        tier,
        monthlyCost:
          calculateLineCost(line, model).totalCost,
        tradeOff: getTradeOff(tier),
      };
    });
}

function evaluateStrategy(
  line: WorkloadLine,
  type: Strategy["type"],
  segments: TrafficSegment[],
  modelName: string
): Strategy {
  let baseCost = 0;
  let cachingSavings = 0;
  let batchSavings = 0;

  const warnings: string[] = [];

  for (const segment of segments) {
    const { model, share } = segment;

    const segmentCost =
      calculateLineCost(line, model).totalCost *
      share;

    baseCost += segmentCost;

    const batchFraction =
      model.verifiedAt && model.batchDiscount > 0
        ? line.batchShare
        : 0;

    const onlineFraction = 1 - batchFraction;

    // Apply batch discounts only to eligible traffic.
    batchSavings += estimateBatchSavings(
      segmentCost,
      model,
      batchFraction
    );

    // Cache savings apply only to non-batch traffic.
    const cacheEstimate = estimateCacheSavings(
      line,
      model,
      share * onlineFraction
    );

    cachingSavings += cacheEstimate.savings;

    if (
      line.cacheShare > 0 &&
      onlineFraction > 0
    ) {
      warnings.push(
        `${model.name}: ${cacheEstimate.reason}`
      );
    }

    if (!model.verifiedAt) {
      warnings.push(
        `${model.name}: Pricing is provisional.`
      );
    }

    if (
      (
        model.maxContextTokens === undefined &&
        model.maxInputTokens === undefined
      ) ||
      model.maxOutputTokens === undefined
    ) {
      warnings.push(
        `${model.name}: Token limits are not fully verified.`
      );
    }

    if (
      model.taskTiers?.[line.taskType] === undefined
    ) {
      warnings.push(
        `${model.name}: Quality uses a general model tier.`
      );
    } else {
      warnings.push(
        `${model.name}: Task quality is an engineering estimate. Validate against representative workloads before switching.`
      );
    }
  }

  const finalCost = Math.max(
    0,
    baseCost - cachingSavings - batchSavings
  );

  return {
    type,
    segments,
    modelName,
    baseCost,
    cachingSavings,
    batchSavings,
    finalCost,
    warnings: [...new Set(warnings)],
  };
}

export function optimizeLine(
  line: WorkloadLine
): LineOptimization {
  const currentModel = getModelById(line.modelId);

  if (!currentModel) {
    throw new Error(
      `Unknown model: ${line.modelId}`
    );
  }

  const currentMonthlyCost =
    calculateLineCost(line, currentModel).totalCost;

  const eligibleModels = getEligibleModels(line);

  const strategies: Strategy[] = [
    evaluateStrategy(
      line,
      "keep",
      [{ model: currentModel, share: 1 }],
      currentModel.name
    ),
  ];

  // Compare full replacements using eligible models.
  for (const candidate of eligibleModels) {
    if (candidate.id === currentModel.id) {
      continue;
    }

    const candidateCost =
      calculateLineCost(line, candidate).totalCost;

    if (candidateCost >= currentMonthlyCost) {
      continue;
    }

    strategies.push(
      evaluateStrategy(
        line,
        "downgrade",
        [{ model: candidate, share: 1 }],
        candidate.name
      )
    );
  }

  const routingTasks = [
    "chat",
    "classification-extraction",
    "summarization",
  ];

  // Routing is evaluated separately from full replacement.
  if (
    line.qualityRequirement !== "must-stay-frontier" &&
    meetsQualityRequirement(currentModel, line) &&
    routingTasks.includes(line.taskType)
  ) {
    const smallModels = models.filter(
      (model) =>
        Boolean(model.verifiedAt) &&
        model.tier === "small" &&
        model.id !== currentModel.id &&
        model.supportedTasks.includes(line.taskType) &&
        supportsTokenLimits(model, line)
    );

    for (const smallModel of smallModels) {
      const smallCost =
        calculateLineCost(line, smallModel).totalCost;

      if (smallCost >= currentMonthlyCost) {
        continue;
      }

      strategies.push(
        evaluateStrategy(
          line,
          "routing",
          [
            {
              model: currentModel,
              share: 1 - ROUTING_SHARE,
            },
            {
              model: smallModel,
              share: ROUTING_SHARE,
            },
          ],
          `${currentModel.name} + ${smallModel.name}`
        )
      );
    }
  }

  const best = strategies.sort(
    (a, b) =>
      a.finalCost - b.finalCost ||
      a.modelName.localeCompare(b.modelName)
  )[0];

  const savings = emptySavings();

  const modelSavings = Math.max(
    0,
    currentMonthlyCost - best.baseCost
  );

  if (best.type === "downgrade") {
    savings.downgrade = modelSavings;
  }

  if (best.type === "routing") {
    savings.routing = modelSavings;
  }

  savings.caching = best.cachingSavings;
  savings.batch = best.batchSavings;

  const optimizedMonthlyCost = best.finalCost;

  // Hypothetical Meterline discount on remaining spend.
  savings.committedCapacity =
    optimizedMonthlyCost * COMMITTED_DISCOUNT;

  const committedMonthlyCost =
    optimizedMonthlyCost -
    savings.committedCapacity;

  const monthlySavings = Math.max(
    0,
    currentMonthlyCost - optimizedMonthlyCost
  );

  const warnings = [...best.warnings];

  if (!currentModel.verifiedAt) {
    warnings.push(
      "The current model uses provisional pricing. Savings should be treated as illustrative."
    );
  }

  if (
    !meetsQualityRequirement(currentModel, line) &&
    best.type === "keep"
  ) {
    warnings.push(
      "The current model does not meet the configured quality classification. No cheaper qualifying replacement was selected."
    );
  }

  let reason: string;

  if (best.type === "downgrade") {
    reason =
      "Switch to a lower-cost model that meets the configured task and estimated quality tier.";
  } else if (best.type === "routing") {
    reason =
      "Route an assumed 30% of simpler requests to a small model and retain the current model for the remaining 70%.";

    warnings.push(
      "Routing requires evaluation on real requests before production use."
    );
  } else if (monthlySavings > 0) {
    reason =
      "Keep the current model and reduce spending through eligible caching or batch pricing.";
  } else {
    reason =
      "No cheaper eligible strategy was found under the current assumptions.";
  }

  return {
    lineId: line.id,
    lineName: line.name,
    currentModel: currentModel.name,
    recommendedModel: best.modelName,
    strategy: best.type,
    currentMonthlyCost,
    optimizedMonthlyCost,
    committedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savings,
    alternatives: getModelAlternatives(line),
    reason,
    routingShare:
      best.type === "routing" ? ROUTING_SHARE : 0,
    warnings: [...new Set(warnings)],
  };
}

export function optimizeWorkload(
  workload: Workload
): OptimizationResult {
  const validated = workloadSchema.parse(workload);

  const lines = validated.lines.map(optimizeLine);

  const currentMonthlyCost = lines.reduce(
    (total, line) =>
      total + line.currentMonthlyCost,
    0
  );

  const optimizedMonthlyCost = lines.reduce(
    (total, line) =>
      total + line.optimizedMonthlyCost,
    0
  );

  const committedMonthlyCost = lines.reduce(
    (total, line) =>
      total + line.committedMonthlyCost,
    0
  );

  const monthlySavings = Math.max(
    0,
    currentMonthlyCost - optimizedMonthlyCost
  );

  const savings = emptySavings();

  for (const line of lines) {
    savings.downgrade += line.savings.downgrade;
    savings.caching += line.savings.caching;
    savings.batch += line.savings.batch;
    savings.routing += line.savings.routing;
    savings.committedCapacity +=
      line.savings.committedCapacity;
  }

  const savingsPercentage =
    currentMonthlyCost > 0
      ? (monthlySavings / currentMonthlyCost) * 100
      : 0;

  const warnings = [
    ...new Set(
      lines.flatMap((line) => line.warnings)
    ),
  ];

  let message: string;

  if (monthlySavings > 1000) {
    message =
      "Your workload has significant savings potential. Explore Meterline's committed capacity and routing options.";
  } else if (monthlySavings < 50) {
    message =
      "Estimated monthly savings are below $50. Sign up to receive pricing updates for your stack.";
  } else {
    message =
      "Your workload has opportunities to reduce LLM spending.";
  }

  return {
    workloadName: validated.name,
    currentMonthlyCost,
    optimizedMonthlyCost,
    committedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercentage,
    savings,
    lines,
    message,
    warnings,
  };
}
