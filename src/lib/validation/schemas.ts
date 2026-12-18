
import { z } from "zod";
import { REQUEST_STATUSES } from "@/types";

export const createRequestSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must contain at least 3 characters.")
      .max(150, "Title cannot exceed 150 characters."),

    description: z
      .string()
      .trim()
      .min(10, "Description must contain at least 10 characters.")
      .max(5000, "Description cannot exceed 5000 characters."),
  })
  .strict();

export const transitionRequestSchema = z
  .object({
    status: z.enum([
      "Submitted",
      "Approved",
      "Rejected",
      "Cancelled",
    ]),
  })
  .strict();

export const requestIdSchema = z.string().uuid();

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(128),
  })
  .strict();

export const extractionInputSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(20, "Provide at least 20 characters for AI extraction.")
      .max(10000, "Input cannot exceed 10000 characters."),
  })
  .strict();

export const extractionOutputSchema = createRequestSchema;

export const requestQuerySchema = z.object({
  status: z.enum(REQUEST_STATUSES).optional(),

  search: z
    .string()
    .trim()
    .max(150)
    .optional(),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(10000)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),
});

export type CreateRequestInput = z.infer<
  typeof createRequestSchema
>;

export type TransitionRequestInput = z.infer<
  typeof transitionRequestSchema
>;

export type LoginInput = z.infer<typeof loginSchema>;

export type ExtractionInput = z.infer<
  typeof extractionInputSchema
>;

export type RequestQuery = z.infer<
  typeof requestQuerySchema
>;
