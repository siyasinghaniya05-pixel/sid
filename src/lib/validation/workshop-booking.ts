import { z } from "zod";
import { WORKSHOP_ORGANIZATION_TYPE_VALUES } from "@/config/form-options";
import {
  emailSchema,
  isDateNotPastWithin12Months,
  nameSchema,
  optionalSanitizedMessage,
  phoneSchema,
  sanitizedString,
  sanitizeText,
  spamFields,
} from "./helpers";

export const workshopBookingFormSchema = z
  .object({
    type: z.literal("workshop_booking"),
    college_name: sanitizedString(
      3,
      150,
      "Enter institution or organization name (3 to 150 characters)",
      "Institution or organization name cannot exceed 150 characters"
    ),
    organization_type: z
      .union([z.literal(""), z.enum(WORKSHOP_ORGANIZATION_TYPE_VALUES)])
      .optional()
      .default(""),
    contact_person: nameSchema,
    contact_phone: z.string().optional().default("").transform(sanitizeText),
    contact_email: z
      .string()
      .optional()
      .default("")
      .transform((v) => sanitizeText(v).toLowerCase()),
    preferred_date: z
      .string()
      .transform(sanitizeText)
      .refine(isDateNotPastWithin12Months, {
        message: "Select a valid date within the next 12 months",
      }),
    alternate_date: z
      .string()
      .optional()
      .default("")
      .transform(sanitizeText)
      .refine((val) => !val || isDateNotPastWithin12Months(val), {
        message: "Alternate date must be today or within the next 12 months",
      }),
    student_count: z.coerce
      .number({ error: "Enter number of participants (1 to 2000)" })
      .int("Number of participants must be a whole number")
      .min(1, "Enter at least 1 participant")
      .max(2000, "Number of participants cannot exceed 2000"),
    notes: optionalSanitizedMessage(10, 1000),
    ...spamFields,
  })
  .superRefine((data, ctx) => {
    const hasPhone = data.contact_phone.length > 0;
    const hasEmail = data.contact_email.length > 0;

    if (!hasPhone && !hasEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["contact_phone"],
        message: "Provide at least a phone number or an email address",
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["contact_email"],
        message: "Provide at least a phone number or an email address",
      });
      return;
    }

    if (hasPhone) {
      const parsedPhone = phoneSchema.safeParse(data.contact_phone);
      if (!parsedPhone.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contact_phone"],
          message: parsedPhone.error.issues[0]?.message ?? "Invalid phone number",
        });
      } else {
        data.contact_phone = parsedPhone.data;
      }
    }

    if (hasEmail) {
      const parsedEmail = emailSchema.safeParse(data.contact_email);
      if (!parsedEmail.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contact_email"],
          message: parsedEmail.error.issues[0]?.message ?? "Invalid email address",
        });
      } else {
        data.contact_email = parsedEmail.data;
      }
    }
  });

export type WorkshopBookingFormValues = z.infer<typeof workshopBookingFormSchema>;
