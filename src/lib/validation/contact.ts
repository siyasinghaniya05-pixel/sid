import { z } from "zod";
import { CONTACT_HELP_TOPIC_VALUES } from "@/config/form-options";
import {
  emailSchema,
  nameSchema,
  optionalSanitizedMessage,
  phoneSchema,
  spamFields,
} from "./helpers";

export const HELP_TOPICS = CONTACT_HELP_TOPIC_VALUES;

export const contactFormSchema = z.object({
  type: z.literal("contact"),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  help_topic: z.enum(HELP_TOPICS, {
    error: "Please select how we can help",
  }),
  message: optionalSanitizedMessage(10, 1000),
  ...spamFields,
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
