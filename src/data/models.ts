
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
    | "cacheBlockSize"
    | "cacheStoragePricePerMillionPerHour"
    | "cacheMode"
    | "contextPricing"
    | "maxInputTokens"
    | "maxContextTokens"
    | "maxOutputTokens"
    | "pricingNotes"
    | "taskTiers"
  >
>;

function createTaskTiers(
  tier: ModelTier,
  supportedTasks: TaskType[]
): Partial<Record<TaskType, ModelTier>> {
  const taskTiers: Partial<Record<TaskType, ModelTier>> = {};

  for (const task of supportedTasks) {
    taskTiers[task] = tier;

    // Apply a conservative policy to complex workloads.
    if (
      tier === "mid" &&
      (
        task === "code-generation" ||
        task === "agentic-multi-step"
      )
    ) {
      taskTiers[task] = "small";
    }
  }

  return taskTiers;
}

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
    taskTiers: createTaskTiers(tier, supportedTasks),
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
      maxContextTokens: 1_050_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 1_024,
      cacheMode: "automatic",
      cacheWritePricePerMillion: 10,
      contextPricing: [
        {
          inputTokenThreshold: 272_000,
          inputPricePerMillion: 16,
          outputPricePerMillion: 60,
          cachedInputPricePerMillion: 0.8,
          cacheWritePricePerMillion: 20,
        },
      ],
      pricingNotes:
        "Long-context rates apply above 272,000 input tokens. Cache writes use 30-minute retention.",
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
      maxContextTokens: 1_050_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 1_024,
      cacheMode: "automatic",
      cacheWritePricePerMillion: 2.5,
      contextPricing: [
        {
          inputTokenThreshold: 272_000,
          inputPricePerMillion: 4,
          outputPricePerMillion: 15,
          cachedInputPricePerMillion: 0.2,
          cacheWritePricePerMillion: 5,
        },
      ],
      pricingNotes:
        "Long-context rates apply above 272,000 input tokens. Cache writes use 30-minute retention.",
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
      maxContextTokens: 1_050_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 1_024,
      cacheMode: "automatic",
      cacheWritePricePerMillion: 0.125,
      contextPricing: [
        {
          inputTokenThreshold: 272_000,
          inputPricePerMillion: 0.2,
          outputPricePerMillion: 0.75,
          cachedInputPricePerMillion: 0.02,
          cacheWritePricePerMillion: 0.25,
        },
      ],
      pricingNotes:
        "Long-context rates apply above 272,000 input tokens. Cache writes use 30-minute retention.",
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
      maxContextTokens: 1_000_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 512,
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
      maxContextTokens: 1_000_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 512,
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
      maxContextTokens: 1_000_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 512,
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
      maxContextTokens: 1_000_000,
      maxOutputTokens: 128_000,
      minimumCacheableTokens: 512,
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
  // Google paid-tier text pricing.
  createModel(
    "gemini-4-carbon",
    "Gemini 4 Carbon",
    "google",
    "flagship",
    4, 20, 0.2, 0.5,
    allTasks,
    {
      minimumCacheableTokens: 4_096,
      cacheMode: "automatic",
      maxContextTokens: 1_000_000,
      maxOutputTokens: 64_000,
      pricingNotes:
        "Standard paid-tier text pricing. Implicit caching only. Cache pricing changes on January 12, 2027.",
    },
    "2026-12-16"
  ),

  createModel(
    "gemini-3.1-pro-preview",
    "Gemini 3.1 Pro Preview",
    "google",
    "flagship",
    2, 12, 0.2, 0.5,
    allTasks,
    {
      minimumCacheableTokens: 4_096,
      cacheMode: "automatic",
      contextPricing: [
        {
          inputTokenThreshold: 200_000,
          inputPricePerMillion: 4,
          outputPricePerMillion: 18,
          cachedInputPricePerMillion: 0.4,
        },
      ],
      pricingNotes:
        "Paid-tier text pricing. Higher rates apply above 200,000 input tokens. Savings use implicit caching without storage charges.",
    },
    "2026-12-16"
  ),

  createModel(
    "gemini-4-hydrogen",
    "Gemini 4 Hydrogen",
    "google",
    "mid",
    1.5, 7.5, 0.075, 0.5,
    allTasks,
    {
      minimumCacheableTokens: 4_096,
      cacheMode: "automatic",
      maxContextTokens: 1_000_000,
      maxOutputTokens: 64_000,
      pricingNotes:
        "Standard paid-tier pricing. Cache pricing changes on January 12, 2027.",
    },
    "2026-12-16"
  ),

  createModel(
    "gemini-3.1-flash-lite",
    "Gemini 3.1 Flash-Lite",
    "google",
    "small",
    0.25, 1.5, 0.025, 0.5,
    simpleTasks,
    {
      cacheMode: "explicit",
      cacheStoragePricePerMillionPerHour: 1,
      maxInputTokens: 1_048_576,
      maxOutputTokens: 65_536,
      pricingNotes:
        "Standard paid-tier text pricing. Maximum input is 1,048,576 tokens. Output pricing includes thinking tokens. Explicit cache storage charges are excluded from savings estimates.",
    },
    "2026-12-16"
  ),

  // Mistral
  createModel(
    "mistral-large-4",
    "Mistral Large 4",
    "mistral",
    "flagship",
    0.7, 2.1, 0.07, 0.5,
    allTasks,
    {
      maxContextTokens: 1_000_000,
      minimumCacheableTokens: 64,
      cacheBlockSize: 64,
      cacheMode: "automatic",
      pricingNotes:
        "Standard global inference rates. Official API ID: mistral-large-4-0. Batch discount: 50%. Shared-prefix caching uses 64-token blocks and prompt_cache_key.",
    },
    "2026-12-16"
  ),

  createModel(
    "mistral-small-2603",
    "Mistral Small 4",
    "mistral",
    "mid",
    0.15, 0.6, null, 0.5,
    simpleTasks,
    {
      cacheMode: "unsupported",
      maxContextTokens: 256_000,
      pricingNotes:
        "Official API ID: mistral-small-2603. No cached-input rate listed in the standard pricing table.",
    }
  ),

  createModel(
    "ministral-3-3b",
    "Ministral 3 3B",
    "mistral",
    "small",
    0.1, 0.1, null, 0.5,
    simpleTasks,
    {
      cacheMode: "unsupported",
      maxContextTokens: 256_000,
      pricingNotes:
        "Official API ID: ministral-3b-2512. Standard global inference rates.",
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
        "Peak-hour pricing. Model version: V4-Pro-0813. Off-peak rates are 50% lower. Automatic prefix caching is supported, but savings are excluded pending minimum prefix verification.",
    },
    "2026-12-17"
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
        "Peak-hour pricing. API ID deepseek-flash serves V4.1-Flash-1214. Off-peak rates are 50% lower. Automatic prefix caching is supported, but savings are excluded pending minimum prefix verification.",
    },
    "2026-12-17"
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
      cacheMode: "automatic",
      maxContextTokens: 1_048_575,
      pricingNotes:
        "Standard serverless rates. Automatic caching without a separate write surcharge. Minimum cacheable prefix is unspecified. No batch discount.",
    },
    "2026-12-17"
  ),

  createModel(
    "together-glm-5.3-flash",
    "GLM-5.3 Flash (Together AI)",
    "open-weight",
    "mid",
    0.15, 0.50, 0.03, 0,
    allTasks,
    {
      cacheMode: "automatic",
      maxContextTokens: 1_048_575,
      taskTiers: {
        chat: "mid",
        "classification-extraction": "mid",
        summarization: "mid",
        "code-generation": "small",
        "rag-qa": "mid",
        "agentic-multi-step": "mid",
      },
      pricingNotes:
        "Recommended for function calling and high-volume workloads. Minimum cacheable prefix is unspecified. No batch discount.",
    },
    "2026-12-17"
  ),

  createModel(
    "together-qwen3.5-9b",
    "Qwen3.5 9B (Together AI)",
    "open-weight",
    "small",
    0.17, 0.25, null, 0,
    simpleTasks,
    {
      cacheMode: "unsupported",
      maxContextTokens: 262_144,
      pricingNotes:
        "Recommended for small and fast workloads. No discounted cached input rate or batch discount.",
    },
    "2026-12-17"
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
