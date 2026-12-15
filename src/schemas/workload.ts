
import { z } from "zod";

export const taskTypeSchema = z.enum([
  "chat",
  "classification-extraction",
  "summarization",
  "code-generation",
  "rag-qa",
  "agentic-multi-step",
]);

export const qualityRequirementSchema = z.enum([
  "must-stay-frontier",
  "good-enough",
  "cheapest-that-works",
]);

export const workloadLineSchema = z.object({
  id: z.string().trim().min(1).max(100),

  name: z.string().trim().min(1).max(100),

  modelId: z.string().trim().min(1).max(100),

  monthlyRequests: z.number()
    .int()
    .min(1)
    .max(1_000_000_000),

  inputTokensPerRequest: z.number()
    .int()
    .min(1)
    .max(2_000_000),

  outputTokensPerRequest: z.number()
    .int()
    .min(0)
    .max(100_000),

  taskType: taskTypeSchema,

  qualityRequirement: qualityRequirementSchema,

  cacheShare: z.number().min(0).max(1),

  batchShare: z.number().min(0).max(1),
}).strict();

export const workloadSchema = z.object({
  name: z.string().trim().min(1).max(100),

  lines: z.array(workloadLineSchema)
    .min(1)
    .max(50),
}).strict().refine(
  (workload) =>
    new Set(workload.lines.map((line) => line.id)).size
    === workload.lines.length,
  {
    message: "Workload line IDs must be unique",
    path: ["lines"],
  }
);
