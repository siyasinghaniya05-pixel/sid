import { z } from "zod";
import { PROJECT_INQUIRY_INTENT_VALUES } from "@/config/form-options";
import {
  emailSchema,
  nameSchema,
  optionalSanitizedMessage,
  phoneSchema,
  sanitizedString,
  spamFields,
} from "./helpers";

export const PROJECT_INQUIRY_INTENTS = PROJECT_INQUIRY_INTENT_VALUES;

export const projectInquiryFormSchema = z.object({
  type: z.literal("project_inquiry"),
  project_id: sanitizedString(1, 100, "Project ID is required"),
  project_name: sanitizedString(1, 160, "Project name is required"),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  inquiry_intent: z.enum(PROJECT_INQUIRY_INTENTS, {
    error: "Please select an inquiry type",
  }),
  message: optionalSanitizedMessage(10, 1000),
  ...spamFields,
});

export type ProjectInquiryFormValues = z.infer<typeof projectInquiryFormSchema>;
