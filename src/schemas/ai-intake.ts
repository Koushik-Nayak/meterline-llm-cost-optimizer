
import { z } from "zod";
import { workloadSchema } from "./workload";
import { getModelById } from "@/data/models";

export const AI_MAX_INPUT_CHARS = 4000;

export const aiIntakeRequestSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(20, "Please provide more details about your workload.")
      .max(
        AI_MAX_INPUT_CHARS,
        "Workload description must not exceed 4000 characters."
      ),
  })
  .strict();

export const inferredFieldSchema = z.enum([
  "name",
  "modelId",
  "monthlyRequests",
  "inputTokensPerRequest",
  "outputTokensPerRequest",
  "taskType",
  "qualityRequirement",
  "cacheShare",
  "batchShare",
]);

export const inferenceSchema = z
  .object({
    lineId: z.string().min(1).max(100),
    field: inferredFieldSchema,
    reason: z.string().trim().min(1).max(300),
  })
  .strict();

export const aiIntakeResponseSchema = z
  .object({
    workload: workloadSchema,
    inferredFields: z.array(inferenceSchema).max(450),
    warnings: z.array(z.string().max(300)).max(50),
  })
  .strict()
  .superRefine((data, ctx) => {
    const lineIds = new Set(
      data.workload.lines.map((line) => line.id)
    );

    data.workload.lines.forEach((line, index) => {
      if (!getModelById(line.modelId)) {
        ctx.addIssue({
          code: "custom",
          path: ["workload", "lines", index, "modelId"],
          message: `Unsupported model: ${line.modelId}`,
        });
      }
    });

    const seen = new Set<string>();

    data.inferredFields.forEach((inference, index) => {
      if (!lineIds.has(inference.lineId)) {
        ctx.addIssue({
          code: "custom",
          path: ["inferredFields", index, "lineId"],
          message: "Inference references an unknown workload line.",
        });
      }

      const key = `${inference.lineId}:${inference.field}`;

      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["inferredFields", index],
          message: "Duplicate inferred field.",
        });
      }

      seen.add(key);
    });
  });

export type AIIntakeRequest = z.infer<
  typeof aiIntakeRequestSchema
>;

export type AIIntakeResponse = z.infer<
  typeof aiIntakeResponseSchema
>;

export type InferredField = z.infer<
  typeof inferenceSchema
>;
