
"use client";

import { getSavingsAction, getSavingsMessage } from "@/lib/savings-policy";

import {
  TrendingDown,
  Wallet,
  CalendarDays,
  ArrowRight,
  Info,
  AlertTriangle,
  CheckCircle2,
  Layers3,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type {
  OptimizationResult,
} from "@/lib/optimization-engine";

interface ResultsDashboardProps {
  result: OptimizationResult;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatTier(tier: string): string {
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}

export default function ResultsDashboard({
  result,
}: ResultsDashboardProps) {
  const chartData = [
    {
      name: "Downgrade",
      savings: result.savings.downgrade,
    },
    {
      name: "Caching",
      savings: result.savings.caching,
    },
    {
      name: "Batch",
      savings: result.savings.batch,
    },
    {
      name: "Routing",
      savings: result.savings.routing,
    },
  ];

  const metrics = [
    {
      label: "Current monthly cost",
      value: result.currentMonthlyCost,
      icon: Wallet,
      highlight: false,
    },
    {
      label: "Optimized monthly cost",
      value: result.optimizedMonthlyCost,
      icon: TrendingDown,
      highlight: true,
    },
    {
      label: "Potential annual savings",
      value: result.annualSavings,
      icon: CalendarDays,
      highlight: true,
    },
  ];

  const comparison = [
    {
      label: "Current monthly cost",
      value: result.currentMonthlyCost,
      color: "bg-slate-500",
    },
    {
      label: "Optimized monthly cost",
      value: result.optimizedMonthlyCost,
      color: "bg-emerald-600",
    },
    {
      label:
        result.calculationVersion === 2
          ? "Best cost with Meterline option"
          : "With committed capacity (historical estimate)",
      value: result.committedMonthlyCost,
      color: "bg-blue-600",
    },
  ];

  const maxCost = Math.max(
    ...comparison.map((item) => item.value),
    1
  );

  return (
    <section
      aria-labelledby="results-heading"
      className="space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-success">
            <CheckCircle2
              size={18}
              aria-hidden="true"
            />
            Analysis complete
          </div>

          <h2
            id="results-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            Your optimization report
          </h2>

          <p className="mt-2 break-words text-sm text-muted">
            {result.workloadName}
          </p>
        </div>

        <span className="rounded-full bg-success-light px-4 py-2 text-sm font-semibold text-success">
          {result.savingsPercentage.toFixed(1)}%
          {" potential savings"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              key={metric.label}
              className={`min-w-0 rounded-2xl border p-5 ${
                metric.highlight
                  ? "border-emerald-200 bg-success-light"
                  : "border-border bg-white"
              }`}
            >
              <div
                className={`mb-4 inline-flex rounded-lg p-2.5 ${
                  metric.highlight
                    ? "bg-emerald-100 text-success"
                    : "bg-slate-100 text-muted"
                }`}
              >
                <Icon
                  size={21}
                  aria-hidden="true"
                />
              </div>

              <p className="text-sm font-medium text-muted">
                {metric.label}
              </p>

              <p
                className={`mt-2 overflow-x-auto whitespace-nowrap text-2xl font-bold tabular-nums tracking-tight ${
                  metric.highlight
                    ? "text-success"
                    : "text-foreground"
                }`}
              >
                {formatCurrency(metric.value)}
              </p>
            </article>
          );
        })}
      </div>

      <div className="grid items-stretch gap-6 lg:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6">
        <h3 className="text-lg font-semibold">
          Monthly cost comparison
        </h3>

        <p className="mt-1 text-sm text-muted">
          Compare your existing spend with estimated
          optimization opportunities.
        </p>

        <div className="mt-6 space-y-6">
          {comparison.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-muted">
                  {item.label}
                </span>

                <span className="font-semibold">
                  {formatCurrency(item.value)}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="h-3 overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{
                    width: `${Math.max(
                      0,
                      (item.value / maxCost) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
          <Info
            size={19}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p>
            {result.calculationVersion === 2 ? (
              <>
                Meterline committed capacity assumes a
                flat 20% discount off the selected models&apos;
                list prices. It is compared against provider
                caching and batch discounts rather than
                stacked with them. Additional savings are
                shown only when Meterline is cheaper and
                are excluded from headline annual savings.
              </>
            ) : (
              <>
                This historical report uses an earlier
                calculation method that assumed a 20%
                discount on remaining optimized spend.
                Discount stacking was not verified.
                Create a new report for the updated
                list-price comparison.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6">
        <h3 className="text-lg font-semibold">
          Savings by optimization lever
        </h3>

        <p className="mt-1 text-sm text-muted">
          Estimated monthly savings in USD.
        </p>

        <div
          aria-hidden="true"
          className="mt-6 h-64 min-w-0 sm:h-72"
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                bottom: 10,
                left: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 11,
                  fill: "#475569",
                }}
                interval={0}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                width={65}
                tick={{
                  fontSize: 11,
                  fill: "#475569",
                }}
                tickFormatter={(value) =>
                  `$${Number(value).toLocaleString("en-US", {
                    notation: "compact",
                  })}`
                }
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  formatCurrency(Number(value ?? 0))
                }
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#e2e8f0",
                }}
              />

              <Bar
                dataKey="savings"
                name="Monthly savings"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
                maxBarSize={70}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {chartData.map((item) => (
            <div
              key={item.name}
              className="rounded-lg bg-surface-muted p-3"
            >
              <p className="text-xs text-muted">
                {item.name}
              </p>

              <p className="mt-1 overflow-x-auto whitespace-nowrap text-sm font-semibold tabular-nums">
                {formatCurrency(item.savings)}
              </p>
            </div>
          ))}
        </div>
      </div>

      </div>

      <div>
        <h3 className="text-xl font-bold tracking-tight">
          Workload recommendations
        </h3>

        <p className="mt-2 text-sm text-muted">
          Review the proposed strategy and alternative
          models for each workload.
        </p>
      </div>

      {result.lines.map((line, index) => (
        <article
          key={line.lineId}
          className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Workload {index + 1}
              </p>

              <h4 className="mt-2 break-words text-lg font-semibold">
                {line.lineName}
              </h4>
            </div>

            <span className="rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success">
              Save {formatCurrency(line.monthlySavings)}/mo
            </span>
          </div>

          <div className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div className="min-w-0 rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted">
                Current model
              </p>

              <p className="mt-2 break-words text-sm font-semibold">
                {line.currentModel}
              </p>

              <p className="mt-3 overflow-x-auto whitespace-nowrap text-xl font-bold tabular-nums">
                {formatCurrency(line.currentMonthlyCost)}
              </p>

              <p className="text-xs text-muted">
                per month
              </p>
            </div>

            <ArrowRight
              size={20}
              className="mx-auto rotate-90 text-muted sm:rotate-0"
              aria-hidden="true"
            />

            <div className="min-w-0 rounded-xl border border-emerald-200 bg-success-light p-4">
              <p className="text-xs font-medium text-success">
                Recommended strategy
              </p>

              <p className="mt-2 break-words text-sm font-semibold">
                {line.recommendedModel}
              </p>

              <p className="mt-3 overflow-x-auto whitespace-nowrap text-xl font-bold tabular-nums text-success">
                {formatCurrency(line.optimizedMonthlyCost)}
              </p>

              <p className="text-xs text-success">
                per month
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-surface-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Why this recommendation?
            </p>

            <p className="mt-2 text-sm leading-6">
              {line.reason}
            </p>

            {line.routingShare > 0 && (
              <p className="mt-2 text-xs leading-5 text-muted">
                Estimated routing split:{" "}
                {Math.round(line.routingShare * 100)}%
                {" small model and "}
                {Math.round((1 - line.routingShare) * 100)}%
                {" current model."}
              </p>
            )}
          </div>

          <div className="mt-5">
            <h5 className="text-sm font-semibold">
              Top eligible alternatives — list prices
            </h5>

            {line.alternatives.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                No verified alternatives meet the
                current recommendation policy.
              </p>
            ) : (
              <div className="mt-3 grid gap-3 lg:grid-cols-3">
                {line.alternatives.map((option, rank) => (
                  <div
                    key={option.modelId}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">
                          {rank + 1}. {option.modelName}
                        </p>

                        <span className="mt-2 inline-block rounded-md bg-surface-muted px-2 py-1 text-xs font-medium text-muted">
                          {formatTier(option.tier)}
                        </span>
                      </div>

                      <p className="overflow-x-auto whitespace-nowrap text-sm font-semibold tabular-nums">
                        {formatCurrency(option.monthlyCost)}
                        <span className="text-xs font-normal text-muted">
                          /mo
                        </span>
                      </p>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-muted">
                      {option.tradeOff}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-3 text-xs leading-5 text-muted">
              Alternatives are ranked by estimated list-price cost.
              The recommended strategy includes eligible
              optimization discounts and may therefore cost less.
            </p>
          </div>

          {line.warnings.length > 0 && (
            <details className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-amber-900">
                Assumptions and limitations
                ({line.warnings.length})
              </summary>

              <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-5 text-amber-900">
                {line.warnings.map((warning, i) => (
                  <li key={i}>{warning}</li>
                ))}
              </ul>
            </details>
          )}
        </article>
      ))}

      <div
        className={`rounded-2xl border p-5 sm:p-6 ${
          getSavingsAction(result.monthlySavings, result.savingsPercentage) === "meterline-call"
            ? "border-slate-800 bg-slate-900 text-white"
            : "border-border bg-white"
        }`}
      >
        <div className="flex items-start gap-4">
          <Layers3
            size={26}
            className="shrink-0"
            aria-hidden="true"
          />

          <div>
            <h3 className="text-lg font-semibold">
              {getSavingsAction(result.monthlySavings, result.savingsPercentage) === "meterline-call"
                ? "Unlock more savings with Meterline"
                : getSavingsAction(result.monthlySavings, result.savingsPercentage) === "price-drop"
                  ? "Limited optimization opportunity"
                  : "Your next steps"}
            </h3>

            <p className="mt-3 text-sm leading-6">
              {getSavingsMessage(result.monthlySavings, result.savingsPercentage)}
            </p>

            {getSavingsAction(result.monthlySavings, result.savingsPercentage) === "meterline-call" && (
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Meterline offers committed-use API
                capacity and intelligent model routing
                for teams looking to reduce AI spending.
              </p>
            )}

            {getSavingsAction(result.monthlySavings, result.savingsPercentage) === "price-drop" && (
              <p className="mt-3 text-sm leading-6 text-muted">
                Further optimization may offer limited financial
                benefit under the selected quality requirements
                and pricing assumptions.
              </p>
            )}
          </div>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <details className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-amber-900">
            Report-wide assumptions and limitations
          </summary>

          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-5 text-amber-900">
            {result.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-border bg-white p-4">
        <AlertTriangle
          size={18}
          className="mt-0.5 shrink-0 text-muted"
          aria-hidden="true"
        />

        <p className="text-xs leading-6 text-muted">
          All results are estimates based on the
          application pricing catalogue, workload inputs
          and optimization assumptions. Validate model
          quality, provider pricing and operational
          requirements before changing production systems.
        </p>
      </div>
    </section>
  );
}
