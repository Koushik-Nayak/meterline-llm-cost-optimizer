
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  Sparkles,
  LoaderCircle,
  AlertCircle,
  ListChecks,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import {
  aiIntakeResponseSchema,
  AI_MAX_INPUT_CHARS,
} from "@/schemas/ai-intake";

import type {
  AIIntakeResponse,
} from "@/schemas/ai-intake";

interface AIIntakeFormProps {
  onExtracted: (result: AIIntakeResponse) => void;
  onManualInput: () => void;
}

const EXAMPLE_DESCRIPTION =
  "We use GPT-6.2 Sol for a customer support chatbot. " +
  "We process 200000 requests per month with 1000 input " +
  "tokens and 500 output tokens per request. " +
  "Around 40 percent of input tokens are repeated prompt " +
  "prefixes, and 20 percent of requests can wait 24 hours.";

export default function AIIntakeForm({
  onExtracted,
  onManualInput,
}: AIIntakeFormProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const trimmed = description.trim();

    if (trimmed.length < 20) {
      setError(
        "Please provide more details about your workload."
      );
      return;
    }

    if (trimmed.length > AI_MAX_INPUT_CHARS) {
      setError(
        "Your description must not exceed 4000 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/parse-workload",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            description: trimmed,
          }),
          signal: AbortSignal.timeout(65000),
        }
      );

      const payload = await response.json();

      if (!response.ok || payload.success !== true) {
        throw new Error(
          typeof payload.error === "string"
            ? payload.error
            : "AI extraction is currently unavailable."
        );
      }

      const validated =
        aiIntakeResponseSchema.safeParse(payload.data);

      if (!validated.success) {
        throw new Error(
          "AI returned invalid workload data."
        );
      }

      onExtracted(validated.data);
    } catch (cause) {
      if (
        cause instanceof Error &&
        (cause.name === "TimeoutError" ||
          cause.name === "AbortError")
      ) {
        setError(
          "The AI request timed out. Please try again or use manual input."
        );
      } else {
        setError(
          "Unable to extract your workload. " +
          "Please try again or continue with manual input."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      aria-busy={loading}
    >
      <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-primary">
            <Sparkles
              size={24}
              aria-hidden="true"
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Describe your AI workload
            </h3>

            <p className="mt-1 text-sm leading-6 text-muted">
              Explain how you use LLM APIs in plain
              English. AI will extract the relevant
              workload information for you.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="ai-description"
              className="text-sm font-medium"
            >
              Workload description
            </label>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setDescription(EXAMPLE_DESCRIPTION);
                setError("");
              }}
              className="min-h-11 text-sm font-semibold text-primary hover:underline disabled:opacity-50"
            >
              Try an example
            </button>
          </div>

          <textarea
            id="ai-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setError("");
            }}
            disabled={loading}
            maxLength={AI_MAX_INPUT_CHARS}
            required
            minLength={20}
            rows={8}
            aria-describedby="ai-description-help ai-character-count"
            placeholder="We use an LLM for customer support with approximately 100,000 requests per month..."
            className="mt-2 w-full resize-y rounded-xl border border-border bg-white p-4 text-sm leading-7 focus:border-primary disabled:opacity-60"
          />

          <div className="mt-2 flex justify-between gap-3 text-xs text-muted">
            <span id="ai-description-help">
              Minimum 20 characters
            </span>

            <span id="ai-character-count">
              {description.length}/{AI_MAX_INPUT_CHARS}
            </span>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-background p-4">
          <p className="text-sm font-semibold">
            Include these details if possible:
          </p>

          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
            <li>• Current provider and model</li>
            <li>• Monthly API requests</li>
            <li>• Average input and output tokens</li>
            <li>• Task and quality requirements</li>
            <li>• Repeated prompts and batch eligibility</li>
          </ul>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="text-xs leading-6 text-blue-900">
            Your description is sent to Google Gemini
            for information extraction. Do not include
            API keys, passwords, confidential prompts
            or customer information. You can review and
            edit the extracted values before calculating
            costs.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-danger-light p-4 text-sm text-danger"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
            aria-hidden="true"
          />

          <div>
            <p className="font-semibold">
              AI extraction unsuccessful
            </p>

            <p className="mt-1 leading-6">
              {error}
            </p>

            <button
              type="button"
              onClick={onManualInput}
              className="mt-3 min-h-11 font-semibold underline"
            >
              Continue with manual input
            </button>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={
          loading || description.trim().length < 20
        }
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={21}
              className="animate-spin"
              aria-hidden="true"
            />
            Extracting workload...
          </>
        ) : (
          <>
            <Sparkles
              size={21}
              aria-hidden="true"
            />
            Extract workload with AI
            <ArrowRight
              size={18}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {loading && (
        <p
          role="status"
          className="text-center text-sm text-muted"
        >
          AI is processing your description.
          This may take a few moments.
        </p>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={onManualInput}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-muted hover:bg-surface-muted disabled:opacity-50"
      >
        <ListChecks
          size={18}
          aria-hidden="true"
        />
        Prefer manual input?
      </button>
    </form>
  );
}
