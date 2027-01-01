import { z } from "zod";
import {
  CAREER_ROLE_TYPE_VALUES,
  CAREER_WORK_MODE_VALUES,
} from "@/config/form-options";
import {
  emailSchema,
  httpsUrlSchema,
  isDateNotPast,
  phoneSchema,
  sanitizedString,
  sanitizeText,
} from "./helpers";

export const adminLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const projectInputSchema = z.object({
  title: sanitizedString(
    3,
    100,
    "Project title must be 3 to 100 characters",
    "Project title cannot exceed 100 characters"
  ),
  branch: z.enum(["CS/AI", "ENTC/Electronics", "Mechanical/CAD", "Chemical"]),
  description: sanitizedString(
    10,
    200,
    "Description must be 10 to 200 characters",
    "Description cannot exceed 200 characters"
  ),
  keywords: z
    .array(sanitizedString(1, 50))
    .optional()
    .default([])
    .refine((arr) => arr.join(", ").length <= 200, {
      message: "Keywords total length cannot exceed 200 characters",
    }),
  media_url: sanitizedString(1, 1000, "Project media is required"),
  thumbnail_url: sanitizedString(0, 1000).optional().default(""),
  media_type: z.enum(["image", "video"]).default("image"),
  display_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const workshopPhotoInputSchema = z.object({
  image_url: sanitizedString(1, 1000, "Workshop photo is required"),
  thumbnail_url: sanitizedString(0, 1000).optional().default(""),
  alt_text: sanitizedString(
    3,
    200,
    "Alt text is required (3 to 200 characters)",
    "Alt text cannot exceed 200 characters"
  ),
  caption: sanitizedString(
    2,
    250,
    "Caption is required (2 to 250 characters)",
    "Caption cannot exceed 250 characters"
  ),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const workshopQuoteInputSchema = z.object({
  quote: sanitizedString(
    10,
    300,
    "Quote must be 10 to 300 characters",
    "Quote cannot exceed 300 characters"
  ),
  author_label: sanitizedString(2, 120, "Author label is required"),
  institution_label: sanitizedString(
    3,
    150,
    "Institution or organization name is required"
  ),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const careerOpeningInputSchema = z.object({
  title: sanitizedString(
    3,
    160,
    "Opening title is required (3 to 160 characters)"
  ),
  type: z.enum(CAREER_ROLE_TYPE_VALUES, {
    error: "Please select a role type",
  }),
  mode: z.enum(CAREER_WORK_MODE_VALUES, {
    error: "Please select a work mode",
  }),
  domain: sanitizedString(1, 100).optional().default("Engineering"),
  duration: sanitizedString(1, 60).optional().default("Flexible"),
  description: sanitizedString(
    10,
    1000,
    "Description must be at least 10 characters"
  ),
  deadline: z
    .string()
    .transform(sanitizeText)
    .refine(isDateNotPast, {
      message: "Deadline must be today or a future date",
    }),
  skills_required: z.array(sanitizedString(1, 60)).optional().default([]),
  is_open: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const SUBMISSION_TYPES = [
  "contact",
  "quote",
  "project_inquiry",
  "workshop_booking",
  "career_application",
  "early_access",
] as const;

export const CAREER_OUTCOMES = [
  "",
  "Selected",
  "Not selected",
  "On hold",
] as const;

export const ALLOWED_STATUS_TRANSITIONS: Record<
  "New" | "Contacted" | "Closed",
  ReadonlyArray<"New" | "Contacted" | "Closed">
> = {
  New: ["Contacted", "Closed"],
  Contacted: ["New", "Closed"],
  Closed: ["New", "Contacted"],
};

export function isValidStatusTransition(
  from: "New" | "Contacted" | "Closed",
  to: "New" | "Contacted" | "Closed"
): boolean {
  if (from === to) return true;
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

const optionalShortNoteSchema = z
  .string()
  .optional()
  .default("")
  .transform((v) => sanitizeText(v))
  .refine((v) => v.length <= 500, {
    message: "Note cannot exceed 500 characters",
  });

const optionalDateSchema = z
  .string()
  .optional()
  .default("")
  .transform(sanitizeText)
  .refine(
    (v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))),
    { message: "Enter a valid date (YYYY-MM-DD)" }
  );

export const submissionStatusSchema = z.object({
  type: z.enum(SUBMISSION_TYPES),
  id: z.string().uuid(),
  status: z.enum(["New", "Contacted", "Closed"]),
  closing_note: optionalShortNoteSchema,
  confirmed_date: optionalDateSchema,
  outcome_tag: z.enum(CAREER_OUTCOMES).optional().default(""),
  status_note: optionalShortNoteSchema,
});

export const submissionExtrasSchema = z.object({
  type: z.enum(SUBMISSION_TYPES),
  id: z.string().uuid(),
  action: z.literal("update_extras"),
  confirmed_date: optionalDateSchema,
  status_note: optionalShortNoteSchema,
  outcome_tag: z.enum(CAREER_OUTCOMES).optional(),
});

export const submissionNoteInputSchema = z.object({
  submission_type: z.enum(SUBMISSION_TYPES),
  submission_id: z.string().uuid(),
  note: sanitizedString(
    1,
    500,
    "Note cannot be empty",
    "Note cannot exceed 500 characters"
  ),
});

export const siteSettingsSchema = z.object({
  company_name: z
    .string()
    .optional()
    .default("EterNova")
    .transform(sanitizeText)
    .transform((v) => v || "EterNova")
    .refine((v) => v.length >= 2 && v.length <= 80, {
      message: "Company name must be 2 to 80 characters",
    }),
  contact_email: z
    .string()
    .transform((v) => sanitizeText(v).toLowerCase())
    .refine(
      (val) =>
        val === "" || emailSchema.safeParse(val).success,
      { message: "Enter a valid email address" }
    ),
  contact_phone: z
    .string()
    .transform(sanitizeText)
    .refine(
      (val) => val === "" || phoneSchema.safeParse(val).success,
      {
        message:
          "Enter a valid 10-digit Indian mobile number (or international E.164 number)",
      }
    )
    .transform((val) => {
      if (!val) return "";
      const parsed = phoneSchema.safeParse(val);
      return parsed.success ? parsed.data : val;
    }),
  whatsapp_number: z
    .string()
    .transform(sanitizeText)
    .refine(
      (v) => v === "" || /^[1-9]\d{6,14}$/.test(v.replace(/\D/g, "")),
      {
        message: "Enter digits with country code (e.g. 919876543210)",
      }
    )
    .transform((v) => (v ? v.replace(/\D/g, "") : "")),
  address: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v === "" || (v.length >= 5 && v.length <= 300), {
      message: "Address must be 5 to 300 characters",
    }),
  linkedin_url: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v === "" || httpsUrlSchema.safeParse(v).success, {
      message: "Enter a valid https:// URL",
    }),
  instagram_url: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v === "" || httpsUrlSchema.safeParse(v).success, {
      message: "Enter a valid https:// URL",
    }),
  youtube_url: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v === "" || httpsUrlSchema.safeParse(v).success, {
      message: "Enter a valid https:// URL",
    }),
});
