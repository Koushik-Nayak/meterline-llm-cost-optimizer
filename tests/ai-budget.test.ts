import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { rpc } = vi.hoisted(() => ({
  rpc: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => ({
    rpc,
  }),
}));

import {
  reserveAIBudget,
  AIBudgetExceededError,
  AI_REQUEST_RESERVATION_USD,
  SUPPORTED_AI_MODEL,
} from "@/lib/ai-budget";

describe("AI budget protection", () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it("reserves budget before allowing an AI request", async () => {
    rpc.mockResolvedValue({
      data: true,
      error: null,
    });

    await expect(
      reserveAIBudget(SUPPORTED_AI_MODEL)
    ).resolves.toBeUndefined();

    expect(rpc).toHaveBeenCalledWith(
      "reserve_ai_budget",
      {
        p_estimated_cost: AI_REQUEST_RESERVATION_USD,
      }
    );
  });

  it("blocks requests when the daily budget is exhausted", async () => {
    rpc.mockResolvedValue({
      data: false,
      error: null,
    });

    await expect(
      reserveAIBudget(SUPPORTED_AI_MODEL)
    ).rejects.toBeInstanceOf(AIBudgetExceededError);
  });

  it("blocks requests when the database is unavailable", async () => {
    rpc.mockResolvedValue({
      data: null,
      error: {
        message: "Database unavailable",
      },
    });

    await expect(
      reserveAIBudget(SUPPORTED_AI_MODEL)
    ).rejects.toThrow(
      "Unable to verify available AI budget."
    );
  });

  it("rejects models without approved budget configuration", async () => {
    await expect(
      reserveAIBudget("unsupported-model")
    ).rejects.toThrow(
      "AI model does not have an approved budget configuration."
    );

    expect(rpc).not.toHaveBeenCalled();
  });

  it("rejects unexpected database responses", async () => {
    rpc.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(
      reserveAIBudget(SUPPORTED_AI_MODEL)
    ).rejects.toThrow(
      "Unable to verify available AI budget."
    );
  });

  it("keeps the maximum daily reservation within five dollars", () => {
    const dailyRequests = Math.floor(
      5 / AI_REQUEST_RESERVATION_USD
    );

    expect(dailyRequests).toBe(12);

    expect(
      dailyRequests * AI_REQUEST_RESERVATION_USD
    ).toBeLessThanOrEqual(5);

    expect(
      (dailyRequests + 1) * AI_REQUEST_RESERVATION_USD
    ).toBeGreaterThan(5);
  });
});