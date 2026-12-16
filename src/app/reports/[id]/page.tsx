import SharedReportAction from "@/components/shared-report-action";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ShieldCheck } from "lucide-react";

import { getReport } from "@/lib/report-service";
import { getModelById } from "@/data/models";
import { TASK_LABELS } from "@/types/workload";
import ResultsDashboard from "@/components/results-dashboard";

export const dynamic = "force-dynamic";

interface ReportPageProps {
  params: Promise<{
    id: string;
  }>;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat("en-US");

export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return {
      title: "Report not found | TokenPilot",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const savings = currency.format(
    report.result.annualSavings
  );

  const title = `${savings} in estimated annual savings | TokenPilot`;

  const description =
    "Explore this LLM cost optimization report, including model recommendations and estimated savings.";

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "TokenPilot",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ReportPage({
  params,
}: ReportPageProps) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    notFound();
  }

  const createdDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(report.createdAt));

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="text-xl font-bold text-slate-900"
          >
            Token<span className="text-blue-600">Pilot</span>
          </Link>

          <Link
            href="/#optimizer"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create your report
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to TokenPilot
        </Link>

        <section className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            Shared savings report
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            LLM cost optimization report
          </h1>

          <p className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays size={16} />
            Created on {createdDate}
          </p>

          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <ShieldCheck size={20} className="shrink-0" />
            <p>
              This shared report does not include customer
              contact details or custom workload names.
              Anyone with the link can view the report.
            </p>
          </div>
        </section>

        <ResultsDashboard result={report.result} />

        <SharedReportAction
          reportId={report.id}
          monthlySavings={report.result.monthlySavings}
          savingsPercentage={report.result.savingsPercentage}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Workload details
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Usage assumptions used to calculate this report.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th scope="col" className="p-3">
                    Model
                  </th>
                  <th scope="col" className="p-3">
                    Task
                  </th>
                  <th scope="col" className="p-3">
                    Requests/month
                  </th>
                  <th scope="col" className="p-3">
                    Input tokens/request
                  </th>
                  <th scope="col" className="p-3">
                    Output tokens/request
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {report.workload.lines.map((line) => (
                  <tr key={line.id}>
                    <td className="p-3 font-medium text-slate-900">
                      {getModelById(line.modelId)?.name ??
                        line.modelId}
                    </td>
                    <td className="p-3 text-slate-600">
                      {TASK_LABELS[line.taskType]}
                    </td>
                    <td className="p-3 tabular-nums">
                      {number.format(line.monthlyRequests)}
                    </td>
                    <td className="p-3 tabular-nums">
                      {number.format(line.inputTokensPerRequest)}
                    </td>
                    <td className="p-3 tabular-nums">
                      {number.format(line.outputTokensPerRequest)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">
            How much could you save?
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-600">
            Analyze your own LLM workload and discover
            potential savings across models and providers.
          </p>

          <Link
            href="/#optimizer"
            className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Analyze my workload
          </Link>
        </section>

        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          TokenPilot by Meterline. All savings are estimates
          based on the pricing catalogue used at report creation.
        </footer>
      </div>
    </main>
  );
}
