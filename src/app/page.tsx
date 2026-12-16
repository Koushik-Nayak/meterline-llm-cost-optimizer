import Header from "@/components/header";
import Hero from "@/components/hero";
import Footer from "@/components/footer";
import {
  Info,
  Database,
  ListChecks,
  Calculator,
  BarChart3,
  Layers,
  Layers3,
  GitBranch,
  Wallet,
  ChevronDown,
} from "lucide-react";
import OptimizerClient from "@/components/optimizer-client";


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
      "Your workload configuration is stored in your browser's local storage. AI-powered descriptions are sent to Google Gemini for extraction. Generated shareable reports and submitted contact details are stored on our backend. Public reports exclude contact details and custom workload names. Do not enter API keys, passwords, customer records or confidential prompts.",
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
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:p-4 focus:text-primary"
      >
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Hero />

        <section
          aria-label="Supported model providers"
          className="border-b border-border bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted">
              Compare models across six provider categories
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                "OpenAI",
                "Anthropic",
                "Google Gemini",
                "Mistral AI",
                "DeepSeek",
                "Together AI",
              ].map((provider) => (
                <div
                  key={provider}
                  className="rounded-xl border border-border bg-background px-3 py-4 text-center text-sm font-semibold"
                >
                  {provider}
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-xs text-muted">
              Together AI represents hosted open-weight models.
              Provider names are for comparison, not endorsement.
            </p>
          </div>
        </section>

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

        <OptimizerClient />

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
                    icon: Layers,
                    description:
                      "Compare eligible lower-cost models against your task and quality requirements.",
                  },
                  {
                    title: "Prompt caching",
                    icon: Database,
                    description:
                      "Estimate savings for repeated input prefixes when supported pricing and cache requirements are available.",
                  },
                  {
                    title: "Batch processing",
                    icon: Layers3,
                    description:
                      "Apply supported batch discounts to requests that can tolerate asynchronous processing.",
                  },
                  {
                    title: "Intelligent routing",
                    icon: GitBranch,
                    description:
                      "Estimate savings by sending simpler requests to smaller models while retaining the current model for the remaining traffic.",
                  },
                  {
                    title: "Committed capacity",
                    icon: Wallet,
                    description:
                      "Illustrate an additional committed-use discount separately from the main optimization estimate.",
                  },
                ].map((item) => (
                  <article
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-border p-5"
                  >
                    <div className="rounded-lg bg-blue-50 p-2.5 text-primary">
                      <item.icon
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
                className="group rounded-xl border border-border bg-white p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold leading-6 [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-muted transition-transform group-open:rotate-180"
                  />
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
