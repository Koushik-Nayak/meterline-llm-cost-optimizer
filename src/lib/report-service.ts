
import "server-only";

import { getSupabaseClient } from "@/lib/supabase";
import { optimizeWorkload } from "@/lib/optimization-engine";
import { workloadSchema } from "@/schemas/workload";

import type { Workload } from "@/types/workload";
import type { OptimizationResult } from "@/lib/optimization-engine";

export interface SavedReport {
  id: string;
  result: OptimizationResult;
  createdAt: string;
}

export async function saveReport(
  workload: Workload
): Promise<SavedReport> {
  const validated = workloadSchema.parse(workload);

  // Remove user-provided names from public reports.
  const publicWorkload: Workload = {
    name: "LLM workload report",
    lines: validated.lines.map((line, index) => ({
      ...line,
      id: `line-${index + 1}`,
      name: `Workload ${index + 1}`,
    })),
  };

  // Always recalculate costs on the server.
  const result = optimizeWorkload(publicWorkload);

  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("reports")
    .insert({
      workload: publicWorkload,
      result,
      current_monthly_cost: result.currentMonthlyCost,
      optimized_monthly_cost: result.optimizedMonthlyCost,
      monthly_savings: result.monthlySavings,
      annual_savings: result.annualSavings,
      currency: "USD",
    })
    .select("id, created_at")
    .single();

  if (error || !data) {
    console.error("Failed to save report.");
    throw new Error("Unable to save the report.");
  }

  return {
    id: data.id,
    result,
    createdAt: data.created_at,
  };
}

export async function getReport(
  reportId: string
): Promise<SavedReport | null> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("reports")
    .select("id, result, created_at")
    .eq("id", reportId)
    .maybeSingle();

  if (error) {
    console.error("Failed to retrieve report.");
    throw new Error("Unable to retrieve the report.");
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    result: data.result as OptimizationResult,
    createdAt: data.created_at,
  };
}
