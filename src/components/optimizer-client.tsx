"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

import {
  Calculator,
  ListChecks,
  BarChart3,
  ShieldCheck,
  ArrowDown,
  Sparkles,
} from "lucide-react";

import WorkloadForm from "@/components/workload-form";
import { optimizeWorkload } from "@/lib/optimization-engine";
import type { OptimizationResult } from "@/lib/optimization-engine";
import type { AIIntakeResponse } from "@/schemas/ai-intake";
import type { Workload } from "@/types/workload";

const AIIntakeForm = dynamic(
  () => import("@/components/ai-intake-form")
);

const ResultsDashboard = dynamic(
  () => import("@/components/results-dashboard")
);

const ShareReport = dynamic(
  () => import("@/components/share-report")
);

type InputMode = "manual" | "ai";

export default function OptimizerClient() {
  const [inputMode, setInputMode] =
    useState<InputMode>("manual");

  const [aiResult, setAIResult] =
    useState<AIIntakeResponse | null>(null);

  const [result, setResult] =
    useState<OptimizationResult | null>(null);

  const [formVersion, setFormVersion] =
    useState(0);

  const [aiVersion, setAIVersion] =
    useState(0);

  const activeAISession = useRef(0);

  function changeInputMode(mode: InputMode) {
    if (mode === inputMode) return;

    activeAISession.current += 1;
    setInputMode(mode);

    if (mode === "ai") {
      setAIVersion(activeAISession.current);
    }
  }

  function handleAIExtracted(
    extracted: AIIntakeResponse,
    sessionId: number
  ) {
    if (sessionId !== activeAISession.current) {
      return;
    }

    activeAISession.current += 1;

    setAIResult(extracted);
    setResult(null);
    setFormVersion((previous) => previous + 1);
    setInputMode("manual");

    window.requestAnimationFrame(() => {
      document
        .getElementById("workload-review")
        ?.scrollIntoView({
          block: "start",
        });
    });
  }

  const [analyzedWorkload, setAnalyzedWorkload] =
    useState<Workload | null>(null);

  const [analysisVersion, setAnalysisVersion] =
    useState(0);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result || !resultsRef.current) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    resultsRef.current.focus({
      preventScroll: true,
    });

    resultsRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }, [result, analysisVersion]);

  function handleAnalyze(workload: Workload) {
    const analysis = optimizeWorkload(workload);

    setAnalyzedWorkload(structuredClone(workload));
    setAnalysisVersion((previous) => previous + 1);
    setResult(analysis);
  }

  return (
    <>
        {/* Optimizer */}

        <section
          id="optimizer"
          aria-labelledby="optimizer-heading"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-800">
              <Calculator
                size={16}
                aria-hidden="true"
              />
              Interactive calculator
            </div>

            <h2
              id="optimizer-heading"
              className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Optimize your LLM spending
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              Configure one or more workloads manually
              or use AI-powered input to explore
              lower-cost alternatives.
            </p>
          </div>

          <div
            className={`mt-10 grid items-start gap-8 ${
              result
                ? "grid-cols-1"
                : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
            }`}
          >

            {/* Workload input */}

            <div className="min-w-0">
              <div
                role="group"
                aria-label="Workload input method"
                className="mb-5 grid grid-cols-2 gap-3"
              >
                <button
                  type="button"
                  aria-pressed={inputMode === "manual"}
                  onClick={() =>
                    changeInputMode("manual")
                  }
                  className={`flex min-h-16 items-center justify-center gap-2 rounded-xl border-2 p-3 text-center text-sm font-semibold transition ${
                    inputMode === "manual"
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-border bg-white text-muted hover:border-primary"
                  }`}
                >
                  <ListChecks
                    size={20}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  Manual input
                </button>

                <button
                  type="button"
                  aria-pressed={inputMode === "ai"}
                  onClick={() =>
                    changeInputMode("ai")
                  }
                  className={`flex min-h-16 items-center justify-center gap-2 rounded-xl border-2 p-3 text-center text-sm font-semibold transition ${
                    inputMode === "ai"
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-border bg-white text-muted hover:border-primary"
                  }`}
                >
                  <Sparkles
                    size={20}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  AI-powered input
                </button>
              </div>

              {inputMode === "ai" && (
                <AIIntakeForm
                  key={aiVersion}
                  onExtracted={(extracted) => {
                    handleAIExtracted(extracted, aiVersion);
                  }}
                  onManualInput={() =>
                    changeInputMode("manual")
                  }
                />
              )}

              <div
                id="workload-review"
                hidden={inputMode !== "manual"}
                className="scroll-mt-28"
              >
                <WorkloadForm
                  key={formVersion}
                  aiResult={aiResult}
                  onAnalyze={handleAnalyze}
                  onChange={() => setResult(null)}
                />
              </div>
            </div>

            {/* Results */}

            <div className="min-w-0">
              {result ? (
                <div
                  id="results"
                  ref={resultsRef}
                  tabIndex={-1}
                  role="region"
                  aria-label="Optimization results"
                  className="min-w-0 scroll-mt-28 space-y-6"
                >
                  <ResultsDashboard result={result} />

                  {analyzedWorkload && (
                    <ShareReport
                      key={analysisVersion}
                      workload={analyzedWorkload}
                      monthlySavings={result.monthlySavings}
                      savingsPercentage={result.savingsPercentage}
                    />
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center sm:px-10">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-primary">
                    <BarChart3
                      size={38}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-6 text-xl font-bold">
                    Your savings report awaits
                  </h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">
                    Configure your workload, review
                    your values and calculate costs
                    to generate your personalized report.
                  </p>

                  <div className="mx-auto mt-8 max-w-sm space-y-3 text-left">
                    {[
                      "Current and optimized monthly costs",
                      "Potential annual savings",
                      "Model recommendations",
                      "Savings by optimization lever",
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-3 rounded-lg bg-background p-3 text-sm text-muted"
                      >
                        <ShieldCheck
                          size={17}
                          className="shrink-0 text-success"
                          aria-hidden="true"
                        />

                        {item}
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted lg:hidden">
                    <ArrowDown
                      size={15}
                      className="rotate-180"
                      aria-hidden="true"
                    />

                    Complete the form above
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

    </>
  );
}
