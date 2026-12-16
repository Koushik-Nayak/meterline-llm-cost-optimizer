"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  CalendarDays,
  Bell,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { z } from "zod";
import { getSavingsAction } from "@/lib/savings-policy";

interface SavingsActionProps {
  monthlySavings: number;
  savingsPercentage: number;
  ensureReport: () => Promise<string>;
}

const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    leadId: z.uuid(),
    reportId: z.uuid(),
    emailSent: z.boolean(),
    duplicate: z.boolean(),
  }),
});

export default function SavingsAction({
  monthlySavings,
  savingsPercentage,
  ensureReport,
}: SavingsActionProps) {
  const emailId = useId();
  const headingId = useId();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState("");

  const pending = useRef(false);

  const action = getSavingsAction(
    monthlySavings,
    savingsPercentage
  );

  const isConsultation = action === "meterline-call";
  const isPriceDrop = action === "price-drop";

  if (!isConsultation && !isPriceDrop) {
    return null;
  }

  const purpose = isConsultation
    ? "meterline-call"
    : "price-drop";

  const ActionIcon = isConsultation
    ? CalendarDays
    : Bell;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (pending.current || submitted) return;

    pending.current = true;
    setLoading(true);
    setError("");

    try {
      const reportId = await ensureReport();

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reportId,
          email: email.trim(),
          purpose,
        }),
        signal: AbortSignal.timeout(60000),
      });

      if (response.status === 429) {
        setError(
          "Too many requests. Please try again later."
        );
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to save request.");
      }

      const body: unknown = await response.json();
      const validated = responseSchema.parse(body);

      setDuplicate(validated.data.duplicate);
      setEmailSent(validated.data.emailSent);
      setSubmitted(true);
    } catch {
      setError(
        "Could not complete your request. Please try again."
      );
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-2xl border p-5 sm:p-6 ${
        isConsultation
          ? "border-blue-200 bg-blue-50"
          : "border-border bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white p-3 text-primary">
          <ActionIcon size={24} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h3
            id={headingId}
            className="text-lg font-semibold"
          >
            {isConsultation
              ? "Talk to Meterline"
              : "Get notified when prices drop"}
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            {isConsultation
              ? "Explore committed-use capacity and intelligent routing for your LLM workload."
              : "Your workload has limited immediate savings. Register your interest in future price reductions for your stack."}
          </p>
        </div>
      </div>

      {submitted ? (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <CheckCircle2
            size={24}
            className="mb-2 text-success"
            aria-hidden="true"
          />

          <h4 className="font-semibold text-emerald-900">
            {duplicate
              ? "You have already registered"
              : isConsultation
                ? "Consultation request saved"
                : "Price-drop preference saved"}
          </h4>

          <p className="mt-2 text-sm leading-6 text-emerald-800">
            {isConsultation
              ? "Your interest has been recorded. No actual appointment has been booked."
              : "Your email and report have been linked to your price-drop preference. Automated alerts are not enabled in this demo."}
          </p>

          {emailSent && (
            <p className="mt-2 text-sm text-emerald-800">
              Your report email was accepted for delivery.
            </p>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-5 grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div>
            <label
              htmlFor={emailId}
              className="text-sm font-medium"
            >
              Email address *
            </label>

            <input
              id={emailId}
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              disabled={loading}
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              className="mt-2 w-full rounded-lg border border-border bg-white px-3 py-3 text-sm"
            />
          </div>

          <p className="order-3 text-xs leading-5 text-muted lg:col-span-2">
            {isConsultation
              ? "By submitting, you register interest in a consultation and receive your report by email. Meterline is a fictional company; no real appointment is scheduled."
              : "By submitting, you register your price-drop preference and request a report email. Automated price alerts are not currently enabled."}
            {" "}Your email will not appear in the public report.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
          >
            {loading ? (
              <Loader2
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <ActionIcon size={18} aria-hidden="true" />
            )}

            {loading
              ? "Saving your request..."
              : isConsultation
                ? "Request a consultation"
                : "Tell me when prices drop"}
          </button>

          {error && (
            <p
              role="alert"
              className="order-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 lg:col-span-2"
            >
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
