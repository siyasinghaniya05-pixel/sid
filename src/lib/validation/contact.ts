import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  optionalSanitizedMessage,
  phoneSchema,
  spamFields,
} from "./helpers";

export const HELP_TOPICS = [
  "Build a Custom Project",
  "Buy a Ready Project",
  "Book a Workshop",
  "Apply for Internship",
  "Other",
] as const;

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
