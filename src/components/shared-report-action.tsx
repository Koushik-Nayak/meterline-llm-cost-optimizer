"use client";

import SavingsAction from "@/components/savings-action";

interface SharedReportActionProps {
  reportId: string;
  monthlySavings: number;
}

export default function SharedReportAction({
  reportId,
  monthlySavings,
}: SharedReportActionProps) {
  return (
    <SavingsAction
      monthlySavings={monthlySavings}
      ensureReport={async () => reportId}
    />
  );
}
