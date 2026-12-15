
import type {
  Workload,
  WorkloadLine,
  ModelPricing,
} from "../types/workload";

import { getModelById } from "../data/models";
import { workloadSchema } from "../schemas/workload";

import {
  getEffectivePricing,
  calculateTokenCost,
  supportsTokenLimits,
} from "./pricing";

export interface LineCost {
  lineId: string;
  lineName: string;
  modelId: string;
  modelName: string;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export interface BaselineResult {
  workloadName: string;
  lines: LineCost[];
  monthlyCost: number;
  annualCost: number;
}

export function calculateLineCost(
  line: WorkloadLine,
  model: ModelPricing
): LineCost {
  if (!supportsTokenLimits(model, line)) {
    throw new Error(
      `Workload exceeds token limits for ${model.name}`
    );
  }

  const pricing = getEffectivePricing(
    model,
    line.inputTokensPerRequest
  );

  const monthlyInputTokens =
    line.monthlyRequests *
    line.inputTokensPerRequest;

  const monthlyOutputTokens =
    line.monthlyRequests *
    line.outputTokensPerRequest;

  const inputCost = calculateTokenCost(
    monthlyInputTokens,
    pricing.inputPrice
  );

  const outputCost = calculateTokenCost(
    monthlyOutputTokens,
    pricing.outputPrice
  );

  const totalCost = inputCost + outputCost;

  return {
    lineId: line.id,
    lineName: line.name,
    modelId: model.id,
    modelName: model.name,
    monthlyInputTokens,
    monthlyOutputTokens,
    inputCost,
    outputCost,
    totalCost,
  };
}

export function calculateBaseline(
  workload: Workload
): BaselineResult {
  const validated = workloadSchema.parse(workload);

  const lines = validated.lines.map((line) => {
    const model = getModelById(line.modelId);

    if (!model) {
      throw new Error(
        `Unknown model: ${line.modelId}`
      );
    }

    return calculateLineCost(line, model);
  });

  const monthlyCost = lines.reduce(
    (total, line) => total + line.totalCost,
    0
  );

  return {
    workloadName: validated.name,
    lines,
    monthlyCost,
    annualCost: monthlyCost * 12,
  };
}
