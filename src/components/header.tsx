
import Link from "next/link";
import { Layers3, ArrowUpRight } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="TokenPilot home"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <Layers3 size={23} aria-hidden="true" />
          </div>

          <div>
            <span className="block text-lg font-bold tracking-tight">
              TokenPilot
            </span>

            <span className="block text-xs text-muted">
              by Meterline
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#how-it-works"
            className="text-sm font-medium text-muted transition hover:text-primary"
          >
            How it works
          </a>

          <a
            href="#methodology"
            className="text-sm font-medium text-muted transition hover:text-primary"
          >
            Methodology
          </a>

          <a
            href="#faq"
            className="text-sm font-medium text-muted transition hover:text-primary"
          >
            FAQ
          </a>
        </div>

        <a
          href="#optimizer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          Get started
          <ArrowUpRight
            size={16}
            aria-hidden="true"
          />
        </a>
      </nav>
    </header>
  );
}
