
import type {
  ModelPricing,
  ModelProvider,
  ModelTier,
  TaskType,
} from "../types/workload";

const VERIFIED_DATE = "2026-12-15";

const allTasks: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarization",
  "code-generation",
  "rag-qa",
  "agentic-multi-step",
];

const simpleTasks: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarization",
];

const sources: Record<ModelProvider, string> = {
  openai:
    "https://developers.openai.com/api/docs/pricing",
  anthropic:
    "https://platform.claude.com/docs/en/about-claude/pricing",
  google:
    "https://ai.google.dev/gemini-api/docs/pricing",
  mistral:
    "https://docs.mistral.ai/inference/pricing",
  deepseek:
    "https://api-docs.deepseek.com/quick_start/pricing/",
  "open-weight":
    "https://www.together.ai/pricing",
};

type PricingDetails = Partial<
  Pick<
    ModelPricing,
    | "cacheWritePricePerMillion"
    | "minimumCacheableTokens"
    | "cacheStoragePricePerMillionPerHour"
    | "cacheMode"
    | "contextPricing"
    | "maxContextTokens"
    | "maxOutputTokens"
    | "pricingNotes"
    | "taskTiers"
  >
>;

function createModel(
  id: string,
  name: string,
  provider: ModelProvider,
  tier: ModelTier,
  inputPrice: number,
  outputPrice: number,
  cachedInputPrice: number | null,
  batchDiscount: number,
  supportedTasks: TaskType[],
  details: PricingDetails = {},
  verifiedAt = VERIFIED_DATE
): ModelPricing {
  return {
    id,
    name,
    provider,
    tier,
    inputPricePerMillion: inputPrice,
    outputPricePerMillion: outputPrice,
    cachedInputPricePerMillion: cachedInputPrice,
    batchDiscount,
    supportedTasks: [...supportedTasks],
    sourceUrl: sources[provider],
    verifiedAt,
    ...details,
  };
}

export const models: ModelPricing[] = [
  // OpenAI
  createModel(
    "gpt-6.3-astra",
    "GPT-6.3 Astra",
    "openai",
    "flagship",
    8, 40, 0.4, 0.5,
    allTasks,
    {
      cacheWritePricePerMillion: 10,
      pricingNotes:
        "Standard short-context pricing. Cache write rate uses 30-minute retention.",
    }
  ),

  createModel(
    "gpt-6.2-sol",
    "GPT-6.2 Sol",
    "openai",
    "mid",
    2, 10, 0.1, 0.5,
    allTasks,
    {
      cacheWritePricePerMillion: 2.5,
      pricingNotes:
        "Standard short-context pricing. Cache write rate uses 30-minute retention.",
    }
  ),

  createModel(
    "gpt-6-luna",
    "GPT-6 Luna",
    "openai",
    "small",
    0.1, 0.5, 0.01, 0.5,
    simpleTasks,
    {
      cacheWritePricePerMillion: 0.125,
      pricingNotes:
        "Standard short-context pricing. Cache write rate uses 30-minute retention.",
    }
  ),

  // Anthropic
  createModel(
    "claude-fable-5-2",
    "Claude Fable 5.2",
    "anthropic",
    "flagship",
    8, 40, 0.2, 0.5,
    allTasks,
    {
      cacheWritePricePerMillion: 10,
      cacheMode: "explicit",
      pricingNotes:
        "Five-minute cache write pricing.",
    }
  ),

  createModel(
    "claude-opus-5-5",
    "Claude Opus 5.5",
    "anthropic",
    "flagship",
    4, 20, 0.2, 0.5,
    allTasks,
    {
      cacheWritePricePerMillion: 5,
      cacheMode: "explicit",
      pricingNotes:
        "Five-minute cache write pricing.",
    }
  ),

  createModel(
    "claude-sonnet-5-5",
    "Claude Sonnet 5.5",
    "anthropic",
    "mid",
    2, 10, 0.1, 0.5,
    allTasks,
    {
      cacheWritePricePerMillion: 2.5,
      cacheMode: "explicit",
      pricingNotes:
        "Five-minute cache write pricing.",
    }
  ),

  createModel(
    "claude-haiku-5-5",
    "Claude Haiku 5.5",
    "anthropic",
    "small",
    0.1, 0.5, 0.01, 0.5,
    simpleTasks,
    {
      cacheWritePricePerMillion: 0.125,
      cacheMode: "explicit",
      contextPricing: [
        {
          inputTokenThreshold: 100_000,
          inputPricePerMillion: 0.5,
          outputPricePerMillion: 2.5,
          cachedInputPricePerMillion: 0.05,
          cacheWritePricePerMillion: 0.625,
        },
      ],
      pricingNotes:
        "Higher rates apply when input exceeds 100,000 tokens.",
    }
  ),

  // Google Gemini
  // Existing rates retained pending complete verification.
  createModel(
    "gemini-3.1-pro-preview",
    "Gemini 3.1 Pro Preview",
    "google",
    "flagship",
    2, 12, 0.2, 0.5,
    allTasks,
    {
      cacheStoragePricePerMillionPerHour: 4.5,
      cacheMode: "explicit",
      pricingNotes:
        "Provisional baseline rates. Long-context pricing requires verification.",
    },
    ""
  ),

  createModel(
    "gemini-3.5-flash",
    "Gemini 3.5 Flash",
    "google",
    "mid",
    1.5, 9, 0.15, 0.5,
    allTasks,
    {
      pricingNotes:
        "Provisional entry. Model availability and pricing require verification.",
    },
    ""
  ),

  createModel(
    "gemini-3.1-flash-lite",
    "Gemini 3.1 Flash-Lite",
    "google",
    "small",
    0.25, 1.5, 0.025, 0.5,
    simpleTasks,
    {
      pricingNotes:
        "Provisional baseline rates pending verification.",
    },
    ""
  ),

  // Mistral
  createModel(
    "mistral-large-4",
    "Mistral Large 4",
    "mistral",
    "flagship",
    0.7, 2.1, 0.07, 0,
    allTasks,
    {
      pricingNotes:
        "Standard global inference rates. Batch savings disabled pending eligibility verification.",
    }
  ),

  createModel(
    "mistral-small-2603",
    "Mistral Small 4",
    "mistral",
    "mid",
    0.15, 0.6, null, 0,
    simpleTasks,
    {
      cacheMode: "unsupported",
      pricingNotes:
        "No cached-input rate listed in the standard pricing table.",
    }
  ),

  createModel(
    "ministral-3-3b",
    "Ministral 3 3B",
    "mistral",
    "small",
    0.1, 0.1, null, 0,
    simpleTasks,
    {
      cacheMode: "unsupported",
    }
  ),

  // DeepSeek
  createModel(
    "deepseek-v4-pro",
    "DeepSeek V4 Pro",
    "deepseek",
    "flagship",
    1.32, 3.96, 0.044, 0,
    allTasks,
    {
      cacheMode: "automatic",
      maxContextTokens: 1_000_000,
      maxOutputTokens: 384_000,
      pricingNotes:
        "Peak-hour pricing. Off-peak token rates are 50% lower.",
    }
  ),

  createModel(
    "deepseek-flash",
    "DeepSeek V4.1 Flash",
    "deepseek",
    "mid",
    0.3, 1.2, 0.006, 0,
    allTasks,
    {
      cacheMode: "automatic",
      maxContextTokens: 1_000_000,
      maxOutputTokens: 384_000,
      pricingNotes:
        "Peak-hour pricing. API alias currently serves V4.1-Flash-1214.",
    }
  ),

  // Hosted open-weight models
  createModel(
    "together-glm-5.3",
    "GLM-5.3 (Together AI)",
    "open-weight",
    "flagship",
    1.26, 3.96, 0.234, 0,
    allTasks,
    {
      pricingNotes:
        "Published serverless rates. Batch savings disabled pending verification.",
    }
  ),

  createModel(
    "together-qwen3.7-plus",
    "Qwen3.7 Plus (Together AI)",
    "open-weight",
    "mid",
    0.32, 1.28, null, 0,
    simpleTasks,
    {
      pricingNotes:
        "Published serverless token rates.",
    }
  ),

  createModel(
    "together-qwen3.5-9b",
    "Qwen3.5 9B (Together AI)",
    "open-weight",
    "small",
    0.17, 0.25, null, 0,
    simpleTasks,
    {
      pricingNotes:
        "Published serverless token rates.",
    }
  ),
];

export function getModelById(
  id: string
): ModelPricing | undefined {
  return models.find((model) => model.id === id);
}

export function getModelsByProvider(
  provider: ModelProvider
): ModelPricing[] {
  return models.filter(
    (model) => model.provider === provider
  );
}

export function getModelsByTask(
  taskType: TaskType
): ModelPricing[] {
  return models.filter(
    (model) => model.supportedTasks.includes(taskType)
  );
}
