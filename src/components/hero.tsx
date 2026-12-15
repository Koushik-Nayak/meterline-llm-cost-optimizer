
import {
  ArrowRight,
  CheckCircle2,
  TrendingDown,
  ShieldCheck,
  Calculator,
  Zap,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-120 w-120 rounded-full bg-blue-100/60 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800">
            <Zap size={15} aria-hidden="true" />
            Free LLM cost optimizer
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Spend less on LLMs.
            <span className="block text-primary">
              Build more.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
            Analyze your AI workloads, compare model costs,
            and discover potential savings through smarter
            model selection, caching, batching and routing.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#optimizer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-primary-hover"
            >
              Analyze my workload
              <ArrowRight
                size={19}
                aria-hidden="true"
              />
            </a>

            <a
              href="#how-it-works"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-white px-6 py-3 font-semibold transition hover:bg-surface-muted"
            >
              How it works
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted">
            <span className="flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="text-success"
                aria-hidden="true"
              />
              No signup required
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="text-success"
                aria-hidden="true"
              />
              Six provider categories
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="text-success"
                aria-hidden="true"
              />
              Transparent calculations
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5 shadow-xl shadow-slate-200/50 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                Workload overview
              </p>

              <p className="mt-1 text-xs text-muted">
                Illustrative example
              </p>
            </div>

            <span className="rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success">
              60% savings
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-white p-4">
              <p className="text-xs font-medium text-muted">
                Current monthly cost
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                $2,400
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-success-light p-4">
              <p className="text-xs font-medium text-success">
                Optimized monthly
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-success sm:text-3xl">
                $960
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-border bg-white p-5">
            <div className="flex items-center gap-2">
              <TrendingDown
                size={19}
                className="text-success"
                aria-hidden="true"
              />

              <p className="text-sm font-semibold">
                Monthly cost comparison
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-xs font-medium text-muted">
                  <span>Current spend</span>
                  <span>$2,400</span>
                </div>

                <div className="h-3 rounded-full bg-slate-100">
                  <div className="h-full w-full rounded-full bg-slate-500" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-xs font-medium text-muted">
                  <span>Optimized spend</span>
                  <span>$960</span>
                </div>

                <div className="h-3 rounded-full bg-slate-100">
                  <div className="h-full w-[40%] rounded-full bg-emerald-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-xl bg-slate-900 p-5 text-white">
            <div className="rounded-xl bg-white/10 p-3">
              <Calculator
                size={24}
                aria-hidden="true"
              />
            </div>

            <div>
              <p className="text-xs text-slate-300">
                Potential annual savings
              </p>

              <p className="mt-1 text-2xl font-bold sm:text-3xl">
                $17,280
              </p>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs leading-5 text-muted">
            <ShieldCheck
              size={15}
              className="shrink-0"
              aria-hidden="true"
            />
            Example figures only. Actual savings depend
            on your workload.
          </p>
        </div>
      </div>
    </section>
  );
}
