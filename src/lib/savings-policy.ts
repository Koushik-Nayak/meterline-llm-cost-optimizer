export const CONSULTATION_THRESHOLD = 1000;
export const LOW_SAVINGS_THRESHOLD = 50;
export const EFFICIENT_SAVINGS_PERCENTAGE = 5;

export type SavingsActionType =
  | "meterline-call"
  | "price-drop"
  | "report";

export function getSavingsAction(
  monthlySavings: number,
  savingsPercentage: number
): SavingsActionType {
  if (monthlySavings > CONSULTATION_THRESHOLD) {
    return "meterline-call";
  }

  if (
    monthlySavings < LOW_SAVINGS_THRESHOLD ||
    savingsPercentage <= EFFICIENT_SAVINGS_PERCENTAGE
  ) {
    return "price-drop";
  }

  return "report";
}

export function getSavingsMessage(
  monthlySavings: number,
  savingsPercentage: number
): string {
  const action = getSavingsAction(
    monthlySavings,
    savingsPercentage
  );

  if (action === "meterline-call") {
    return "Your workload has significant savings potential. Explore Meterline's committed capacity and routing options.";
  }

  if (action === "price-drop") {
    if (monthlySavings < LOW_SAVINGS_THRESHOLD) {
      return "Estimated monthly savings are below $50. Register your interest in future pricing updates for your stack.";
    }

    return "Your workload is already relatively efficient, with estimated savings of 5% or less. Register your interest in future pricing updates.";
  }

  return "Review the recommended models and optimization strategies before making changes to your production workload.";
}
