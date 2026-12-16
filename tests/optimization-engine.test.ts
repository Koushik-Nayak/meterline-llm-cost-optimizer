
import { describe, expect, it } from "vitest";

import {
  optimizeLine,
  optimizeWorkload,
  meetsQualityRequirement,
  getModelAlternatives,
} from "../src/lib/optimization-engine";

import { getModelById } from "../src/data/models";

import type {
  WorkloadLine,
  Workload,
} from "../src/types/workload";

const testLine: WorkloadLine = {
  id: "line-1",
  name: "Customer support chatbot",
  modelId: "gpt-6.3-astra",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  cacheShare: 0.5,
  batchShare: 0.4,
};

describe("Optimization engine", () => {
  it("reduces cost for an expensive workload", () => {
    const result = optimizeLine(testLine);

    expect(result.optimizedMonthlyCost)
      .toBeLessThan(result.currentMonthlyCost);

    expect(result.monthlySavings)
      .toBeGreaterThan(0);
  });

  it("respects frontier quality requirements", () => {
    const line: WorkloadLine = {
      ...testLine,
      qualityRequirement: "must-stay-frontier",
    };

    const alternatives = getModelAlternatives(line);

    expect(alternatives.length).toBeGreaterThan(0);

    for (const alternative of alternatives) {
      expect(alternative.tier).toBe("flagship");
    }

    expect(optimizeLine(line).strategy)
      .not.toBe("routing");
  });

  it("rejects models below the required quality", () => {
    const model = getModelById("gpt-6-luna");

    if (!model) {
      throw new Error("Small model not found");
    }

    expect(
      meetsQualityRequirement(model, {
        ...testLine,
        qualityRequirement: "must-stay-frontier",
      })
    ).toBe(false);
  });

  it("returns up to three alternatives sorted by cost", () => {
    const alternatives = getModelAlternatives(testLine);

    expect(alternatives.length).toBe(3);

    for (let i = 1; i < alternatives.length; i++) {
      expect(alternatives[i].monthlyCost)
        .toBeGreaterThanOrEqual(
          alternatives[i - 1].monthlyCost
        );
    }
  });

  it("does not double-count optimization savings", () => {
    const result = optimizeLine(testLine);

    const totalSavings =
      result.savings.downgrade +
      result.savings.caching +
      result.savings.batch +
      result.savings.routing;

    expect(totalSavings)
      .toBeCloseTo(result.monthlySavings);

    expect(
      result.currentMonthlyCost - totalSavings
    ).toBeCloseTo(result.optimizedMonthlyCost);

    expect(
      result.savings.downgrade *
      result.savings.routing
    ).toBe(0);
  });

  it("applies a 20% list-price discount without provider discounts", () => {
    const result = optimizeLine({
      ...testLine,
      cacheShare: 0,
      batchShare: 0,
    });

    expect(result.savings.committedCapacity)
      .toBeCloseTo(result.optimizedMonthlyCost * 0.2);

    expect(result.committedMonthlyCost)
      .toBeCloseTo(result.optimizedMonthlyCost * 0.8);
  });

  it("counts only additional committed capacity savings", () => {
    const result = optimizeLine({
      ...testLine,
      cacheShare: 0,
      batchShare: 0.2,
    });

    const listPrice =
      result.optimizedMonthlyCost +
      result.savings.batch;

    const expectedCost = Math.min(
      result.optimizedMonthlyCost,
      listPrice * 0.8
    );

    expect(result.committedMonthlyCost)
      .toBeCloseTo(expectedCost);

    expect(result.savings.committedCapacity)
      .toBeCloseTo(
        result.optimizedMonthlyCost - expectedCost
      );
  });

  it("does not stack committed capacity with full batch discounts", () => {
    const result = optimizeLine({
      ...testLine,
      modelId: "gpt-6-luna",
      inputTokensPerRequest: 4000,
      outputTokensPerRequest: 500,
      qualityRequirement: "cheapest-that-works",
      cacheShare: 1,
      batchShare: 1,
    });

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(22.5);

    expect(result.savings.committedCapacity).toBe(0);

    expect(result.committedMonthlyCost)
      .toBeCloseTo(22.5);
  });

  it("does not calculate caching savings without a repeated prefix", () => {
    const result = optimizeLine({
      ...testLine,
      cacheShare: 0,
    });

    expect(result.savings.caching).toBe(0);
  });

  it("does not calculate batch savings without eligible requests", () => {
    const result = optimizeLine({
      ...testLine,
      batchShare: 0,
    });

    expect(result.savings.batch).toBe(0);
  });

  it("does not cache traffic already assigned to batch", () => {
    const result = optimizeLine({
      ...testLine,
      batchShare: 1,
      cacheShare: 1,
    });

    if (result.savings.batch > 0) {
      expect(result.savings.caching)
        .toBeGreaterThanOrEqual(0);
    }

    expect(
      result.savings.caching +
      result.savings.batch
    ).toBeLessThanOrEqual(
      result.currentMonthlyCost
    );
  });

  it("calculates annual savings across multiple workloads", () => {
    const workload: Workload = {
      name: "Production workload",
      lines: [
        testLine,
        {
          ...testLine,
          id: "line-2",
          name: "Internal chatbot",
        },
      ],
    };

    const result = optimizeWorkload(workload);

    expect(result.lines.length).toBe(2);

    expect(result.annualSavings)
      .toBeCloseTo(result.monthlySavings * 12);

    expect(result.monthlySavings)
      .toBeCloseTo(
        result.currentMonthlyCost -
        result.optimizedMonthlyCost
      );
  });

  it("does not produce negative optimized costs", () => {
    const result = optimizeLine({
      ...testLine,
      cacheShare: 1,
      batchShare: 1,
    });

    expect(result.optimizedMonthlyCost)
      .toBeGreaterThanOrEqual(0);

    expect(result.committedMonthlyCost)
      .toBeGreaterThanOrEqual(0);
  });
});


describe("Optimization regression tests", () => {
  it("excludes caching when all selected traffic is batched", () => {
    const result = optimizeLine({
      ...testLine,
      modelId: "gpt-6-luna",
      inputTokensPerRequest: 4000,
      outputTokensPerRequest: 500,
      qualityRequirement: "cheapest-that-works",
      cacheShare: 1,
      batchShare: 1,
    });

    expect(result.strategy).toBe("downgrade");
    expect(result.recommendedModel).toBe("Ministral 3 3B");

    expect(result.currentMonthlyCost).toBeCloseTo(65);
    expect(result.savings.downgrade).toBeCloseTo(20);
    expect(result.savings.batch).toBeCloseTo(22.5);
    expect(result.savings.caching).toBe(0);
    expect(result.savings.routing).toBe(0);

    expect(result.optimizedMonthlyCost).toBeCloseTo(22.5);
    expect(result.monthlySavings).toBeCloseTo(42.5);
  });

  it("applies eligible caching without batch traffic", () => {
    const result = optimizeLine({
      ...testLine,
      modelId: "gpt-6-luna",
      inputTokensPerRequest: 4000,
      outputTokensPerRequest: 500,
      qualityRequirement: "cheapest-that-works",
      cacheShare: 1,
      batchShare: 0,
    });

    expect(result.strategy).toBe("keep");
    expect(result.savings.caching).toBeGreaterThan(0);
    expect(result.savings.batch).toBe(0);

    expect(result.monthlySavings)
      .toBeCloseTo(result.savings.caching);
  });

  it("reconciles savings across different workload lines", () => {
    const result = optimizeWorkload({
      name: "Mixed production workload",
      lines: [
        testLine,
        {
          ...testLine,
          id: "line-2",
          modelId: "gpt-6-luna",
          inputTokensPerRequest: 4000,
          qualityRequirement: "cheapest-that-works",
          cacheShare: 0.8,
          batchShare: 0,
        },
        {
          ...testLine,
          id: "line-3",
          qualityRequirement: "must-stay-frontier",
          cacheShare: 0,
          batchShare: 1,
        },
      ],
    });

    const totalSavings =
      result.savings.downgrade +
      result.savings.caching +
      result.savings.batch +
      result.savings.routing;

    expect(totalSavings)
      .toBeCloseTo(result.monthlySavings);

    expect(result.currentMonthlyCost - totalSavings)
      .toBeCloseTo(result.optimizedMonthlyCost);

    expect(result.annualSavings)
      .toBeCloseTo(totalSavings * 12);
  });

  it("reconciles committed capacity without double counting", () => {
    const result = optimizeLine(testLine);

    const totalSavings =
      result.monthlySavings +
      result.savings.committedCapacity;

    expect(result.currentMonthlyCost - totalSavings)
      .toBeCloseTo(result.committedMonthlyCost);

    const listPrice =
      result.optimizedMonthlyCost +
      result.savings.caching +
      result.savings.batch;

    expect(result.committedMonthlyCost)
      .toBeCloseTo(
        Math.min(result.optimizedMonthlyCost, listPrice * 0.8)
      );

    expect(result.savings.committedCapacity)
      .toBeGreaterThanOrEqual(0);

    expect(result.committedMonthlyCost)
      .toBeLessThanOrEqual(result.optimizedMonthlyCost);
  });

  it("assigns calculation version 2 to new reports", () => {
    const result = optimizeWorkload({
      name: "Versioned report",
      lines: [testLine],
    });

    expect(result.calculationVersion).toBe(2);
  });

  it("produces deterministic results for identical workloads", () => {
    const workload: Workload = {
      name: "Deterministic workload",
      lines: [testLine],
    };

    const first = optimizeWorkload(workload);
    const second = optimizeWorkload(workload);

    expect(first).toEqual(second);
  });
});
