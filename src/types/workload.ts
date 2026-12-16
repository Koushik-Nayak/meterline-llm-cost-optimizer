
export type ModelProvider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open-weight";

export type ModelTier =
  | "flagship"
  | "mid"
  | "small";

export type TaskType =
  | "chat"
  | "classification-extraction"
  | "summarization"
  | "code-generation"
  | "rag-qa"
  | "agentic-multi-step";

export type QualityRequirement =
  | "must-stay-frontier"
  | "good-enough"
  | "cheapest-that-works";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  "classification-extraction": "Classification / Extraction",
  summarization: "Summarisation",
  "code-generation": "Code generation",
  "rag-qa": "RAG / Q&A",
  "agentic-multi-step": "Agentic / Multi-step",
};

export const QUALITY_LABELS: Record<
  QualityRequirement,
  string
> = {
  "must-stay-frontier": "Must stay frontier",
  "good-enough": "Good enough is fine",
  "cheapest-that-works": "Cheapest that works",
};

export interface WorkloadLine {
  id: string;
  name: string;
  modelId: string;
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cacheShare: number;
  batchShare: number;
}

export interface Workload {
  name: string;
  lines: WorkloadLine[];
}

export interface ContextPricing {
  inputTokenThreshold: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion: number | null;
  cacheWritePricePerMillion?: number | null;
}

export interface ModelPricing {
  id: string;
  name: string;
  provider: ModelProvider;
  tier: ModelTier;

  inputPricePerMillion: number;
  outputPricePerMillion: number;

  cachedInputPricePerMillion: number | null;
  cacheWritePricePerMillion?: number | null;
  minimumCacheableTokens?: number;
  cacheBlockSize?: number;
  cacheStoragePricePerMillionPerHour?: number;
  cacheMode?: "automatic" | "explicit" | "unsupported";

  batchDiscount: number;

  contextPricing?: ContextPricing[];
  maxInputTokens?: number;
  maxContextTokens?: number;
  maxOutputTokens?: number;

  supportedTasks: TaskType[];
  taskTiers?: Partial<Record<TaskType, ModelTier>>;

  sourceUrl: string;
  verifiedAt: string;
  pricingNotes?: string;
}

