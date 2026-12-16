import { describe, expect, it } from "vitest";
import {
  getSavingsAction,
  getSavingsMessage,
} from "@/lib/savings-policy";

describe("Savings recommendation policy", () => {
  it.each([
    [1000.01, 20, "meterline-call"],
    [1000, 20, "report"],
    [49.99, 80, "price-drop"],
    [50, 20, "report"],
    [0, 0, "price-drop"],
    [100, 5, "price-drop"],
    [100, 5.01, "report"],
    [500, 2, "price-drop"],
    [1500, 3, "meterline-call"],
    [1000, 5, "price-drop"],
  ] as const)(
    "returns the correct action for $%s savings at %s percent",
    (monthlySavings, percentage, expected) => {
      expect(
        getSavingsAction(monthlySavings, percentage)
      ).toBe(expected);
    }
  );

  it("explains low absolute savings", () => {
    expect(getSavingsMessage(20, 80))
      .toContain("below $50");
  });

  it("explains already-efficient workloads", () => {
    expect(getSavingsMessage(100, 4))
      .toContain("already relatively efficient");
  });

  it("prioritizes consultation for high savings", () => {
    expect(getSavingsMessage(1500, 3))
      .toContain("Meterline");
  });
});
