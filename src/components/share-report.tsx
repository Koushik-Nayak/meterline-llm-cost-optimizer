"use client";

import { useRef, useState } from "react";
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { z } from "zod";

import LeadCapture from "@/components/lead-capture";
import SavingsAction from "@/components/savings-action";
import type { Workload } from "@/types/workload";

interface ShareReportProps {
  workload: Workload;
  monthlySavings: number;
  savingsPercentage: number;
}

interface CreatedReport {
  id: string;
  url: string;
}

const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.uuid(),
    sharePath: z.string(),
  }),
});

export default function ShareReport({
  workload,
  monthlySavings,
  savingsPercentage,
}: ShareReportProps) {
  const [shareUrl, setShareUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const savedReport = useRef<CreatedReport | null>(null);

  const pendingReport =
    useRef<Promise<CreatedReport> | null>(null);

  async function ensureReport(): Promise<string> {
    if (savedReport.current) {
      return savedReport.current.id;
    }

    if (pendingReport.current) {
      const report = await pendingReport.current;
      return report.id;
    }

    setLoading(true);
    setError("");

    const request = (async (): Promise<CreatedReport> => {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(workload),
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        throw new Error("Report creation failed.");
      }

      const body: unknown = await response.json();
      const validated = responseSchema.parse(body);

      const expectedPath =
        `/reports/${validated.data.id}`;

      if (validated.data.sharePath !== expectedPath) {
        throw new Error("Invalid report link.");
      }

      return {
        id: validated.data.id,
        url: new URL(
          expectedPath,
          window.location.origin
        ).toString(),
      };
    })();

    pendingReport.current = request;

    try {
      const report = await request;

      savedReport.current = report;
      setShareUrl(report.url);

      return report.id;
    } finally {
      pendingReport.current = null;
      setLoading(false);
    }
  }

  async function createShareLink() {
    try {
      await ensureReport();
    } catch {
      setError(
        "Could not create the share link. Please try again."
      );
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setError("");
    } catch {
      setError(
        "Could not copy automatically. Select and copy the link manually."
      );
    }
  }

  return (
    <div className="space-y-6">
      <SavingsAction
        monthlySavings={monthlySavings}
        savingsPercentage={savingsPercentage}
        ensureReport={ensureReport}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
      <LeadCapture ensureReport={ensureReport} />

      <section
        aria-labelledby="share-heading"
        className="rounded-2xl border border-border bg-white p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-primary">
            <Share2 size={22} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3
              id="share-heading"
              className="text-lg font-semibold"
            >
              Share your savings report
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              Generate a link to share your results
              with your team.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-muted">
          Anyone with the link can view the model names,
          usage volumes and estimated savings. Custom
          workload names and contact details are excluded.
        </p>

        {!shareUrl ? (
          <button
            type="button"
            onClick={createShareLink}
            disabled={loading}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Share2 size={18} aria-hidden="true" />
            )}

            {loading ? "Creating link..." : "Share report"}
          </button>
        ) : (
          <div className="mt-5 space-y-3">
            <label
              htmlFor="share-url"
              className="block text-sm font-medium"
            >
              Your shareable link
            </label>

            <input
              id="share-url"
              type="url"
              value={shareUrl}
              readOnly
              onFocus={(event) =>
                event.currentTarget.select()
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                {copied ? (
                  <Check size={17} aria-hidden="true" />
                ) : (
                  <Copy size={17} aria-hidden="true" />
                )}

                {copied ? "Copied!" : "Copy link"}
              </button>

              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-semibold hover:bg-background"
              >
                <ExternalLink
                  size={17}
                  aria-hidden="true"
                />
                Open report
              </a>
            </div>

            <p
              role="status"
              className="text-xs font-medium text-success"
            >
              {copied
                ? "Link copied to clipboard."
                : "Your shareable report is ready."}
            </p>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </section>
      </div>
    </div>
  );
}