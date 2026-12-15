import "server-only";

import { getSupabaseClient } from "@/lib/supabase";

export const AI_DAILY_BUDGET_USD = 5;

export const AI_REQUEST_RESERVATION_USD = 0.4;

export const SUPPORTED_AI_MODEL =
  "gemini-3.1-flash-lite";

export class AIBudgetExceededError extends Error {
  constructor() {
    super(
      "Daily AI usage limit reached. Please use manual input."
    );

    this.name = "AIBudgetExceededError";
  }
}

export async function reserveAIBudget(
  model: string
): Promise<void> {
  if (model !== SUPPORTED_AI_MODEL) {
    throw new Error(
      "AI model does not have an approved budget configuration."
    );
  }

  const supabase = getSupabaseClient();

  const { data, error } = await supabase.rpc(
    "reserve_ai_budget",
    {
      p_estimated_cost: AI_REQUEST_RESERVATION_USD,
    }
  );

  if (error || typeof data !== "boolean") {
    console.error("AI budget verification failed.");

    throw new Error(
      "Unable to verify available AI budget."
    );
  }

  if (!data) {
    throw new AIBudgetExceededError();
  }
}