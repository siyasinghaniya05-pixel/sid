import { z } from "zod";
import { contactFormSchema } from "./contact";
import { quoteFormSchema } from "./quote";
import { projectInquiryFormSchema } from "./project-inquiry";
import { workshopBookingFormSchema } from "./workshop-booking";
import { internshipApplicationFormSchema } from "./internship-application";
import { earlyAccessFormSchema } from "./early-access";

export * from "./helpers";
export * from "./contact";
export * from "./quote";
export * from "./project-inquiry";
export * from "./workshop-booking";
export * from "./internship-application";
export * from "./early-access";
export * from "./admin";

export const submissionSchema = z.discriminatedUnion("type", [
  contactFormSchema,
  quoteFormSchema,
  projectInquiryFormSchema,
  workshopBookingFormSchema,
  internshipApplicationFormSchema,
  earlyAccessFormSchema,
]);

export type SubmissionPayload = z.infer<typeof submissionSchema>;
