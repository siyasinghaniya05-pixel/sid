import { z } from "zod";
import {
  CAREER_BRANCH_VALUES,
  CAREER_YEAR_VALUES,
} from "@/config/form-options";
import {
  emailSchema,
  nameSchema,
  optionalHttpsUrlSchema,
  phoneSchema,
  sanitizedString,
  sanitizeText,
  spamFields,
} from "./helpers";

export const CAREER_BRANCHES = CAREER_BRANCH_VALUES;
export const CAREER_YEARS = CAREER_YEAR_VALUES;

export const careerApplicationFormSchema = z.object({
  type: z.literal("career_application"),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  college: sanitizedString(
    3,
    150,
    "Enter your college or company name (3 to 150 characters)",
    "College or company name cannot exceed 150 characters"
  ),
  branch: z.enum(CAREER_BRANCHES, {
    error: "Please select your branch",
  }),
  year: z
    .string()
    .optional()
    .default("")
    .transform(sanitizeText)
    .refine(
      (v) =>
        v === "" ||
        (CAREER_YEARS as readonly string[]).includes(v),
      { message: "Please select a valid academic year" }
    ),
  skills: sanitizedString(
    3,
    500,
    "List your key skills (3 to 500 characters)",
    "Skills cannot exceed 500 characters"
  ),
  weekly_hours: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? null : val),
    z.coerce
      .number({ error: "Enter weekly hours available (1 to 60)" })
      .int("Weekly hours must be a whole number")
      .min(1, "Enter at least 1 hour per week")
      .max(60, "Weekly hours cannot exceed 60")
      .nullable()
  ),
  resume_url: optionalHttpsUrlSchema,
  opening_title: sanitizedString(1, 150).optional().default("General Application"),
  ...spamFields,
});

export type CareerApplicationFormValues = z.infer<
  typeof careerApplicationFormSchema
>;
