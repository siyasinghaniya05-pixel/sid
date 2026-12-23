import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  phoneSchema,
  sanitizedString,
  spamFields,
} from "./helpers";

export const BUDGET_RANGES = [
  "Under ₹25,000 / $300",
  "₹25,000 – ₹75,000 / $300–$900",
  "₹75,000 – ₹2,00,000 / $900–$2,400",
  "Above ₹2,00,000 / $2,400+",
  "To Be Discussed",
] as const;

export const QUOTE_TIMELINES = [
  "Urgent (1–2 weeks)",
  "2–4 weeks",
  "1–3 months",
  "3+ months / Flexible",
] as const;

export const quoteFormSchema = z.object({
  type: z.literal("quote"),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  problem_statement: sanitizedString(
    20,
    2000,
    "Please describe your problem statement (20 to 2000 characters)",
    "Problem statement cannot exceed 2000 characters"
  ),
  budget_range: z.enum(BUDGET_RANGES, {
    error: "Please select an estimated budget range",
  }),
  timeline: z.enum(QUOTE_TIMELINES, {
    error: "Please select a target timeline",
  }),
  ...spamFields,
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;
