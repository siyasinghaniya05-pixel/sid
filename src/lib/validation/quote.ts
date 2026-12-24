import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  phoneSchema,
  sanitizedString,
  spamFields,
} from "./helpers";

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
  ...spamFields,
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;
