import { z } from "zod";
import { emailSchema, spamFields } from "./helpers";

export const earlyAccessFormSchema = z.object({
  type: z.literal("early_access"),
  email: emailSchema,
  ...spamFields,
});

export type EarlyAccessFormValues = z.infer<typeof earlyAccessFormSchema>;
