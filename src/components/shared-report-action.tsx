"use client";

import SavingsAction from "@/components/savings-action";

interface SharedReportActionProps {
  reportId: string;
  monthlySavings: number;
  savingsPercentage: number;
}

export default function SharedReportAction({
  reportId,
  monthlySavings,
  savingsPercentage,
}: SharedReportActionProps) {
  return (
    <SavingsAction
      monthlySavings={monthlySavings}
        savingsPercentage={savingsPercentage}
      ensureReport={async () => reportId}
    />
  );
}
