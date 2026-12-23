import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  optionalHttpsUrlSchema,
  phoneSchema,
  sanitizedString,
  spamFields,
} from "./helpers";

export const INTERNSHIP_BRANCHES = [
  "CS/AI",
  "ENTC/Electronics",
  "Mechanical/CAD",
  "Chemical",
  "Other",
] as const;

export const INTERNSHIP_YEARS = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "Graduate",
] as const;

export const internshipApplicationFormSchema = z.object({
  type: z.literal("internship_application"),
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  college: sanitizedString(
    3,
    150,
    "Enter your college name (3 to 150 characters)",
    "College name cannot exceed 150 characters"
  ),
  branch: z.enum(INTERNSHIP_BRANCHES, {
    error: "Please select your branch",
  }),
  year: z.enum(INTERNSHIP_YEARS, {
    error: "Please select your academic year",
  }),
  skills: sanitizedString(
    3,
    500,
    "List your key skills (3 to 500 characters)",
    "Skills cannot exceed 500 characters"
  ),
  weekly_hours: z.coerce
    .number({ error: "Enter weekly hours available (1 to 60)" })
    .int("Weekly hours must be a whole number")
    .min(1, "Enter at least 1 hour per week")
    .max(60, "Weekly hours cannot exceed 60"),
  resume_url: optionalHttpsUrlSchema,
  opening_title: sanitizedString(1, 150).optional().default("General Track"),
  ...spamFields,
});

export type InternshipApplicationFormValues = z.infer<
  typeof internshipApplicationFormSchema
>;
