import { z } from "zod";

export const monthlySpendBands = [
  "under-100",
  "100-500",
  "500-1000",
  "1000-5000",
  "5000-10000",
  "over-10000",
  "not-sure",
] as const;

export const leadPurposes = [
  "report",
  "meterline-call",
  "price-drop",
] as const;

export type LeadPurpose = (typeof leadPurposes)[number];

export const leadSchema = z
  .object({
    reportId: z.uuid(),

    email: z
      .string()
      .trim()
      .max(254)
      .email("Enter a valid email address.")
      .transform((email) => email.toLowerCase()),

    company: z.string().trim().max(150).optional(),

    role: z.string().trim().max(150).optional(),

    monthlySpendBand: z.enum(monthlySpendBands).optional(),

    purpose: z.enum(leadPurposes).default("report"),
  })
  .strict();

export type LeadInput = z.input<typeof leadSchema>;
