import { describe, expect, it } from "vitest";
import { models, getModelById } from "../src/data/models";
import { meetsQualityRequirement } from "../src/lib/optimization-engine";
import type { WorkloadLine } from "../src/types/workload";

const line: WorkloadLine = {
  id: "quality-test",
  name: "Quality test",
  modelId: "gpt-6.2-sol",
  monthlyRequests: 1000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0,
  batchShare: 0,
};

describe("Task-specific quality policy", () => {
  it("classifies every supported model task", () => {
    for (const model of models) {
      for (const task of model.supportedTasks) {
        expect(model.taskTiers?.[task]).toBeDefined();
      }
    }
  });

  it("allows mid-tier models for routine chat", () => {
    const model = getModelById("gpt-6.2-sol")!;

    expect(meetsQualityRequirement(model, line)).toBe(true);
  });

  it("uses stricter classifications for coding", () => {
    const model = getModelById("gpt-6.2-sol")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "code-generation",
      })
    ).toBe(false);
  });

  it("uses stricter classifications for agentic tasks", () => {
    const model = getModelById("gpt-6.2-sol")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "agentic-multi-step",
      })
    ).toBe(false);
  });

  it("allows flagship models for frontier coding", () => {
    const model = getModelById("gpt-6.3-astra")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "code-generation",
        qualityRequirement: "must-stay-frontier",
      })
    ).toBe(true);
  });

  it("rejects unsupported tasks regardless of price", () => {
    const model = getModelById("gpt-6-luna")!;

    expect(
      meetsQualityRequirement(model, {
        ...line,
        taskType: "agentic-multi-step",
        qualityRequirement: "cheapest-that-works",
      })
    ).toBe(false);
  });
});