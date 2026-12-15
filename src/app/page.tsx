
"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";

import {
  Calculator,
  ListChecks,
  BarChart3,
  ShieldCheck,
  Database,
  ArrowDown,
  Sparkles,
  Info,
} from "lucide-react";

import Header from "@/components/header";
import Hero from "@/components/hero";
import Footer from "@/components/footer";
import WorkloadForm from "@/components/workload-form";


import {
  optimizeWorkload,
} from "@/lib/optimization-engine";

import type {
  OptimizationResult,
} from "@/lib/optimization-engine";

import type {
  AIIntakeResponse,
} from "@/schemas/ai-intake";

import type {
  Workload,
} from "@/types/workload";

const AIIntakeForm = dynamic(
  () => import("@/components/ai-intake-form"),
  {
    loading: () => (
      <p role="status" className="p-6 text-sm text-muted">
        Loading AI input...
      </p>
    ),
  }
);

const ResultsDashboard = dynamic(
  () => import("@/components/results-dashboard"),
  {
    loading: () => (
      <div
        role="status"
        className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-muted"
      >
        Loading your savings report...
      </div>
    ),
  }
);

const ShareReport = dynamic(
  () => import("@/components/share-report"),
  {
    loading: () => (
      <p role="status" className="p-6 text-sm text-muted">
        Loading report sharing...
      </p>
    ),
  }
);

type InputMode = "manual" | "ai";

const steps = [
  {
    number: "01",
    title: "Describe your workload",
    description:
      "Enter your LLM usage manually or describe your workload in plain English using AI-powered input.",
    icon: ListChecks,
  },
  {
    number: "02",
    title: "Calculate optimization opportunities",
    description:
      "Compare model pricing and estimate savings from model selection, caching, batching and routing.",
    icon: Calculator,
  },
  {
    number: "03",
    title: "Review your savings",
    description:
      "Explore estimated monthly costs, annual savings and recommendations for each workload.",
    icon: BarChart3,
  },
];

const faqs = [
  {
    question: "Is TokenPilot free to use?",
    answer:
      "Yes. You can configure workloads and calculate estimated LLM API savings without creating an account.",
  },
  {
    question: "How accurate are the cost estimates?",
    answer:
      "Estimates use the application's pricing catalogue and your workload inputs. Actual costs may differ because of provider pricing changes, token usage, cache hit rates and operational requirements.",
  },
  {
    question: "What data does TokenPilot store?",
    answer:
      "Your workload configuration is stored in your browser's local storage. AI-powered descriptions are sent to Google Gemini for extraction. Do not enter API keys, passwords, customer records or confidential prompts.",
  },
  {
    question: "Will switching models reduce answer quality?",
    answer:
      "It can. TokenPilot filters recommendations using your selected quality requirement and its model classification policy. You should evaluate recommended models against representative production workloads before switching.",
  },
  {
    question: "What is committed-use API capacity?",
    answer:
      "Committed-use capacity involves agreeing to a level of API consumption in exchange for discounted pricing. TokenPilot currently illustrates this opportunity using an assumed 20% discount.",
  },
];

export default function Home() {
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

  function handleAnalyze(workload: Workload) {
    const analysis = optimizeWorkload(workload);

    setAnalyzedWorkload(structuredClone(workload));
    setAnalysisVersion((previous) => previous + 1);
    setResult(analysis);

    window.requestAnimationFrame(() => {
      document
        .getElementById("results")
        ?.scrollIntoView({
          block: "start",
        });
    });
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:p-4 focus:text-primary"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="flex-1"
      >
        <Hero />

        {/* How it works */}

        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="border-b border-border bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                Simple workflow
              </p>

              <h2
                id="how-heading"
                className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                From API spend to actionable savings
              </h2>

              <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                Understand where your AI budget goes
                and identify opportunities to spend
                more efficiently.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <article
                    key={step.number}
                    className="rounded-2xl border border-border bg-background p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-xl bg-blue-100 p-3 text-primary">
                        <Icon
                          size={24}
                          aria-hidden="true"
                        />
                      </div>

                      <span className="font-mono text-sm font-semibold text-muted">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-muted">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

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

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">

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
                <div id="results" className="scroll-mt-28 space-y-6">
                  <ResultsDashboard result={result} />

                  {analyzedWorkload && (
                    <ShareReport
                      key={analysisVersion}
                      workload={analyzedWorkload}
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

        {/* Methodology */}

        <section
          id="methodology"
          aria-labelledby="methodology-heading"
          className="border-y border-border bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid items-start gap-10 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                  Transparent methodology
                </p>

                <h2
                  id="methodology-heading"
                  className="mt-3 text-3xl font-bold tracking-tight"
                >
                  Calculations you can understand
                </h2>

                <p className="mt-4 text-sm leading-7 text-muted">
                  TokenPilot uses AI only to extract
                  workload information. All pricing,
                  savings and recommendations are
                  calculated using deterministic logic.
                </p>

                <div className="mt-6 rounded-xl border border-border bg-background p-5">
                  <p className="text-sm font-semibold">
                    Monthly baseline formula
                  </p>

                  <p className="mt-4 break-words font-mono text-sm leading-7 text-primary">
                    Requests × (Input tokens × Input
                    rate + Output tokens × Output rate)
                    ÷ 1,000,000
                  </p>

                  <p className="mt-3 text-xs leading-5 text-muted">
                    Input and output rates are expressed
                    in USD per million tokens.
                  </p>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
                  <Info
                    size={19}
                    className="mt-0.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />

                  <p className="text-sm leading-6 text-blue-900">
                    Pricing and model quality assumptions
                    are documented separately. Estimates
                    should be validated before making
                    production changes.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  {
                    title: "Model selection",
                    description:
                      "Compare eligible lower-cost models against your task and quality requirements.",
                  },
                  {
                    title: "Prompt caching",
                    description:
                      "Estimate savings for repeated input prefixes when supported pricing and cache requirements are available.",
                  },
                  {
                    title: "Batch processing",
                    description:
                      "Apply supported batch discounts to requests that can tolerate asynchronous processing.",
                  },
                  {
                    title: "Intelligent routing",
                    description:
                      "Estimate savings by sending simpler requests to smaller models while retaining the current model for the remaining traffic.",
                  },
                  {
                    title: "Committed capacity",
                    description:
                      "Illustrate an additional committed-use discount separately from the main optimization estimate.",
                  },
                ].map((item) => (
                  <article
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-border p-5"
                  >
                    <div className="rounded-lg bg-blue-50 p-2.5 text-primary">
                      <Database
                        size={19}
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-muted">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}

        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="text-center">
            <h2
              id="faq-heading"
              className="text-3xl font-bold tracking-tight"
            >
              Frequently asked questions
            </h2>

            <p className="mt-4 text-sm leading-6 text-muted">
              Learn more about TokenPilot and how
              its estimates work.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="rounded-xl border border-border bg-white p-5"
              >
                <summary className="cursor-pointer text-sm font-semibold leading-6">
                  {faq.question}
                </summary>

                <p className="mt-4 text-sm leading-7 text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
