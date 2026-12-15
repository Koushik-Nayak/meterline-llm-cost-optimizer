
import type {
  Workload,
  WorkloadLine,
  ModelPricing,
} from "../types/workload";

import { getModelById } from "../data/models";
import { workloadSchema } from "../schemas/workload";

const TOKENS_PER_MILLION = 1_000_000;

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
  const monthlyInputTokens =
    line.monthlyRequests * line.inputTokensPerRequest;

  const monthlyOutputTokens =
    line.monthlyRequests * line.outputTokensPerRequest;

  const inputCost =
    (monthlyInputTokens / TOKENS_PER_MILLION) *
    model.inputPricePerMillion;

  const outputCost =
    (monthlyOutputTokens / TOKENS_PER_MILLION) *
    model.outputPricePerMillion;

  return {
    lineId: line.id,
    lineName: line.name,
    modelId: model.id,
    modelName: model.name,
    monthlyInputTokens,
    monthlyOutputTokens,
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function calculateBaseline(
  workload: Workload
): BaselineResult {
  const validatedWorkload = workloadSchema.parse(workload);

  const lines = validatedWorkload.lines.map((line) => {
    const model = getModelById(line.modelId);

    if (!model) {
      throw new Error(`Unknown model: ${line.modelId}`);
    }

    return calculateLineCost(line, model);
  });

  const monthlyCost = lines.reduce(
    (total, line) => total + line.totalCost,
    0
  );

  return {
    workloadName: validatedWorkload.name,
    lines,
    monthlyCost,
    annualCost: monthlyCost * 12,
  };
}
