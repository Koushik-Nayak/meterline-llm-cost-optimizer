"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import { z } from "zod";

interface LeadCaptureProps {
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

const spendOptions = [
  { value: "under-100", label: "Under $100" },
  { value: "100-500", label: "$100 - $500" },
  { value: "500-1000", label: "$500 - $1,000" },
  { value: "1000-5000", label: "$1,000 - $5,000" },
  { value: "5000-10000", label: "$5,000 - $10,000" },
  { value: "over-10000", label: "Over $10,000" },
  { value: "not-sure", label: "Not sure" },
];

const inputClass =
  "mt-2 w-full rounded-lg border border-border bg-white px-3 py-3 text-sm";

export default function LeadCapture({
  ensureReport,
}: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [error, setError] = useState("");

  const pending = useRef(false);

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
          company: company.trim() || undefined,
          role: role.trim() || undefined,
          monthlySpendBand: spendBand || undefined,
        }),
        signal: AbortSignal.timeout(60000),
      });

      if (!response.ok) {
        throw new Error("Lead submission failed.");
      }

      const body: unknown = await response.json();
      const validated = responseSchema.parse(body);

      setEmailSent(validated.data.emailSent);
      setDuplicate(validated.data.duplicate);
      setSubmitted(true);
    } catch {
      setError(
        "Could not complete the request. Check your inbox before trying again."
      );
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="lead-heading"
      className="rounded-2xl border border-border bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-primary">
          <Mail size={22} aria-hidden="true" />
        </div>

        <div>
          <h3
            id="lead-heading"
            className="text-lg font-semibold"
          >
            Get your savings report by email
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            Keep a copy of your results and revisit your
            optimization recommendations anytime.
          </p>
        </div>
      </div>

      {submitted ? (
        <div
          role="status"
          className="mt-5 rounded-xl border border-border bg-background p-4"
        >
          <CheckCircle2
            size={24}
            className="mb-3 text-success"
            aria-hidden="true"
          />

          <h4 className="font-semibold">
            {duplicate
              ? "Report already requested"
              : emailSent
                ? "Your report email is on its way"
                : "Your details have been saved"}
          </h4>

          <p className="mt-2 text-sm leading-6 text-muted">
            {duplicate
              ? emailSent
                ? "A report email has already been sent. Check your inbox and spam folder."
                : "An email was previously requested. No additional email was sent. You can access your report using the share link below."
              : emailSent
                ? "Check your inbox and spam folder for your TokenPilot report."
                : "Email delivery failed. You can still access your report using the share link below."}
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4"
        >
          <fieldset
            disabled={loading}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="lead-email"
                className="text-sm font-medium"
              >
                Email address *
              </label>

              <input
                id="lead-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="text-sm font-medium"
              >
                Company (optional)
              </label>

              <input
                id="lead-company"
                type="text"
                maxLength={150}
                autoComplete="organization"
                value={company}
                onChange={(event) =>
                  setCompany(event.target.value)
                }
                placeholder="Company name"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-role"
                className="text-sm font-medium"
              >
                Job role (optional)
              </label>

              <input
                id="lead-role"
                type="text"
                maxLength={150}
                autoComplete="organization-title"
                value={role}
                onChange={(event) =>
                  setRole(event.target.value)
                }
                placeholder="Engineer, Founder, etc."
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-spend"
                className="text-sm font-medium"
              >
                Monthly LLM spend (optional)
              </label>

              <select
                id="lead-spend"
                value={spendBand}
                onChange={(event) =>
                  setSpendBand(event.target.value)
                }
                className={inputClass}
              >
                <option value="">
                  Select spending range
                </option>

                {spendOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          <p className="text-xs leading-5 text-muted">
            Your contact details will be stored to process
            your report request. They will not appear in
            your public savings report.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Mail size={18} aria-hidden="true" />
            )}

            {loading
              ? "Preparing your email..."
              : "Email my report"}
          </button>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}