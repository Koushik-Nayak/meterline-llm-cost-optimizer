
import Link from "next/link";
import { Layers3 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="TokenPilot home"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
                <Layers3
                  size={20}
                  aria-hidden="true"
                />
              </div>

              <span className="text-lg font-bold">
                TokenPilot
              </span>
            </Link>

            <p className="mt-4 text-sm leading-6 text-muted">
              A free LLM cost optimization tool by
              Meterline, designed to help engineering
              teams understand and reduce AI API spending.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-start gap-6 text-sm font-medium text-muted"
          >
            <a
              href="#optimizer"
              className="hover:text-primary"
            >
              Optimizer
            </a>

            <a
              href="#methodology"
              className="hover:text-primary"
            >
              Methodology
            </a>

            <a
              href="#faq"
              className="hover:text-primary"
            >
              FAQ
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-border pt-6 text-xs leading-5 text-muted sm:flex-row">
          <p>
            © 2026 TokenPilot by Meterline.
          </p>

          <p>
            Estimates are illustrative and do not
            guarantee production savings.
          </p>
        </div>
      </div>
    </footer>
  );
}
