
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus,
  Trash2,
  Calculator,
  Save,
  RotateCcw,
} from "lucide-react";

import { models } from "@/data/models";
import { workloadSchema } from "@/schemas/workload";

import {
  TASK_LABELS,
  QUALITY_LABELS,
} from "@/types/workload";

import type {
  Workload,
  WorkloadLine,
  ModelProvider,
  TaskType,
  QualityRequirement,
} from "@/types/workload";

interface WorkloadFormProps {
  onAnalyze: (workload: Workload) => void;
}

const STORAGE_KEY = "tokenpilot-workload-v1";

const PROVIDER_LABELS: Record<ModelProvider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  "open-weight": "Hosted open-weight models",
};

const providers = Object.keys(
  PROVIDER_LABELS
) as ModelProvider[];

const inputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm transition focus:border-primary";

const labelClass =
  "block text-sm font-medium text-foreground";

function createLine(id: string): WorkloadLine {
  return {
    id,
    name: "Customer support chatbot",
    modelId: "gpt-6.2-sol",
    monthlyRequests: 100000,
    inputTokensPerRequest: 1000,
    outputTokensPerRequest: 500,
    taskType: "chat",
    qualityRequirement: "good-enough",
    cacheShare: 0,
    batchShare: 0,
  };
}

function createInitialWorkload(): Workload {
  return {
    name: "My AI workload",
    lines: [createLine("line-1")],
  };
}

export default function WorkloadForm({
  onAnalyze,
}: WorkloadFormProps) {
  const [workload, setWorkload] =
    useState<Workload>(createInitialWorkload);

  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] =
    useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored =
          localStorage.getItem(STORAGE_KEY);

        if (stored) {
          const parsed = workloadSchema.safeParse(
            JSON.parse(stored)
          );

          if (
            parsed.success &&
            parsed.data.lines.every((line) =>
              models.some(
                (model) => model.id === line.modelId
              )
            )
          ) {
            setWorkload(parsed.data);
          }
        }
      } catch {
        setStorageAvailable(false);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workload)
      );
    } catch {
      // The form remains usable if storage is blocked.
    }
  }, [workload, hydrated]);

  function updateLine<K extends keyof WorkloadLine>(
    id: string,
    field: K,
    value: WorkloadLine[K]
  ) {
    setError("");

    setWorkload((previous) => ({
      ...previous,
      lines: previous.lines.map((line) =>
        line.id === id
          ? { ...line, [field]: value }
          : line
      ),
    }));
  }

  function changeProvider(
    lineId: string,
    provider: ModelProvider
  ) {
    const firstModel = models.find(
      (model) => model.provider === provider
    );

    if (firstModel) {
      updateLine(
        lineId,
        "modelId",
        firstModel.id
      );
    }
  }

  function addLine() {
    if (workload.lines.length >= 50) return;

    const newLine = createLine(
      crypto.randomUUID()
    );

    newLine.name = `Workload ${
      workload.lines.length + 1
    }`;

    setWorkload((previous) => ({
      ...previous,
      lines: [...previous.lines, newLine],
    }));

    setError("");
  }

  function removeLine(id: string) {
    setWorkload((previous) => {
      if (previous.lines.length <= 1) {
        return previous;
      }

      return {
        ...previous,
        lines: previous.lines.filter(
          (line) => line.id !== id
        ),
      };
    });

    setError("");
  }

  function resetWorkload() {
    setWorkload(createInitialWorkload());
    setError("");
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const result =
      workloadSchema.safeParse(workload);

    if (!result.success) {
      const issue = result.error.issues[0];

      setError(
        `${issue.path.join(".")}: ${issue.message}`
      );

      return;
    }

    try {
      onAnalyze(result.data);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to analyze your workload."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">
              Configure your workload
            </h3>

            <p className="mt-1 text-sm text-muted">
              Enter your current LLM API usage.
            </p>
          </div>

          <button
            type="button"
            onClick={resetWorkload}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-surface-muted"
          >
            <RotateCcw
              size={16}
              aria-hidden="true"
            />
            Reset
          </button>
        </div>

        <label
          htmlFor="workload-name"
          className={`${labelClass} mt-6`}
        >
          Workload name
        </label>

        <input
          id="workload-name"
          type="text"
          value={workload.name}
          required
          maxLength={100}
          onChange={(event) => {
            setWorkload((previous) => ({
              ...previous,
              name: event.target.value,
            }));
            setError("");
          }}
          className={inputClass}
          placeholder="My AI workload"
        />
      </div>

      {workload.lines.map((line, index) => {
        const selectedModel = models.find(
          (model) => model.id === line.modelId
        );

        const provider =
          selectedModel?.provider ?? "openai";

        const availableModels = models.filter(
          (model) => model.provider === provider
        );

        return (
          <fieldset
            key={line.id}
            className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6"
          >
            <legend className="sr-only">
              Workload {index + 1}
            </legend>

            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-primary">
                  {index + 1}
                </span>

                <h3 className="font-semibold">
                  Workload {index + 1}
                </h3>
              </div>

              <button
                type="button"
                disabled={workload.lines.length === 1}
                onClick={() => removeLine(line.id)}
                aria-label={`Remove workload ${index + 1}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-danger hover:bg-danger-light"
              >
                <Trash2
                  size={18}
                  aria-hidden="true"
                />
              </button>
            </div>

            <label className={labelClass}>
              Workload description

              <input
                type="text"
                value={line.name}
                required
                maxLength={100}
                onChange={(event) =>
                  updateLine(
                    line.id,
                    "name",
                    event.target.value
                  )
                }
                className={inputClass}
              />
            </label>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Current provider

                <select
                  value={provider}
                  onChange={(event) =>
                    changeProvider(
                      line.id,
                      event.target.value as ModelProvider
                    )
                  }
                  className={inputClass}
                >
                  {providers.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {PROVIDER_LABELS[item]}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Current model

                <select
                  value={line.modelId}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "modelId",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  {availableModels.map((model) => (
                    <option
                      key={model.id}
                      value={model.id}
                    >
                      {model.name}
                      {" — "}
                      {model.tier}
                      {!model.verifiedAt
                        ? " (provisional)"
                        : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Monthly requests

                <input
                  type="number"
                  min={1}
                  max={1000000000}
                  step={1}
                  required
                  value={line.monthlyRequests}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "monthlyRequests",
                      Number(event.target.value)
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Average input tokens / request

                <input
                  type="number"
                  min={1}
                  max={2000000}
                  step={1}
                  required
                  value={line.inputTokensPerRequest}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "inputTokensPerRequest",
                      Number(event.target.value)
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Average output tokens / request

                <input
                  type="number"
                  min={0}
                  max={100000}
                  step={1}
                  required
                  value={line.outputTokensPerRequest}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "outputTokensPerRequest",
                      Number(event.target.value)
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Task type

                <select
                  value={line.taskType}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "taskType",
                      event.target.value as TaskType
                    )
                  }
                  className={inputClass}
                >
                  {Object.entries(TASK_LABELS).map(
                    ([value, label]) => (
                      <option
                        key={value}
                        value={value}
                      >
                        {label}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            <label className={`${labelClass} mt-5`}>
              Quality requirement

              <select
                value={line.qualityRequirement}
                onChange={(event) =>
                  updateLine(
                    line.id,
                    "qualityRequirement",
                    event.target.value as QualityRequirement
                  )
                }
                className={inputClass}
              >
                {Object.entries(QUALITY_LABELS).map(
                  ([value, label]) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {label}
                    </option>
                  )
                )}
              </select>
            </label>

            <div className="mt-6 space-y-6 border-t border-border pt-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={`cache-${line.id}`}
                    className={labelClass}
                  >
                    Repeated prompt prefix
                  </label>

                  <output
                    htmlFor={`cache-${line.id}`}
                    className="rounded-md bg-blue-50 px-2 py-1 text-sm font-semibold text-primary"
                  >
                    {Math.round(line.cacheShare * 100)}%
                  </output>
                </div>

                <p className="mt-2 text-xs leading-5 text-muted">
                  Percentage of input tokens shared
                  across repeated requests.
                </p>

                <input
                  id={`cache-${line.id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(
                    line.cacheShare * 100
                  )}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "cacheShare",
                      Number(event.target.value) / 100
                    )
                  }
                  className="mt-4 w-full accent-primary"
                />

                <div className="flex justify-between text-xs text-muted">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={`batch-${line.id}`}
                    className={labelClass}
                  >
                    Requests that can wait 24 hours
                  </label>

                  <output
                    htmlFor={`batch-${line.id}`}
                    className="rounded-md bg-blue-50 px-2 py-1 text-sm font-semibold text-primary"
                  >
                    {Math.round(line.batchShare * 100)}%
                  </output>
                </div>

                <p className="mt-2 text-xs leading-5 text-muted">
                  Percentage of requests eligible
                  for asynchronous batch processing.
                </p>

                <input
                  id={`batch-${line.id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(
                    line.batchShare * 100
                  )}
                  onChange={(event) =>
                    updateLine(
                      line.id,
                      "batchShare",
                      Number(event.target.value) / 100
                    )
                  }
                  className="mt-4 w-full accent-primary"
                />

                <div className="flex justify-between text-xs text-muted">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          </fieldset>
        );
      })}

      <button
        type="button"
        onClick={addLine}
        disabled={workload.lines.length >= 50}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-muted transition hover:border-primary hover:text-primary"
      >
        <Plus size={19} aria-hidden="true" />
        Add another workload
        ({workload.lines.length}/50)
      </button>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-danger-light p-4 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!hydrated}
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-primary-hover"
      >
        <Calculator
          size={21}
          aria-hidden="true"
        />
        Analyze and optimize costs
      </button>

      <p
        aria-live="polite"
        className="flex items-center justify-center gap-2 text-center text-xs text-muted"
      >
        <Save
          size={15}
          aria-hidden="true"
          className="shrink-0"
        />

        {!hydrated
          ? "Loading saved workload..."
          : storageAvailable
            ? "Workload stored locally on this device."
            : "Browser storage unavailable. Changes may not persist."}
      </p>
    </form>
  );
}
