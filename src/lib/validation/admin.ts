import { z } from "zod";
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
  media_url: sanitizedString(1, 1000, "Project media is required"),
  media_type: z.enum(["image", "video"]).default("image"),
  display_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const workshopPhotoInputSchema = z.object({
  image_url: sanitizedString(1, 1000, "Workshop photo is required"),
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
    "College / Institution name is required"
  ),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const internshipOpeningInputSchema = z.object({
  title: sanitizedString(
    3,
    160,
    "Opening title is required (3 to 160 characters)"
  ),
  domain: sanitizedString(2, 100, "Domain is required"),
  duration: sanitizedString(2, 60).default("6 Months"),
  mode: sanitizedString(2, 80).default("Hybrid / Remote"),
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
  skills_required: z.array(sanitizedString(1, 60)).default([]),
  is_open: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const submissionStatusSchema = z.object({
  type: z.enum([
    "contact",
    "quote",
    "project_inquiry",
    "workshop_booking",
    "internship_application",
    "early_access",
  ]),
  id: z.string().uuid(),
  status: z.enum(["New", "Contacted", "Closed"]),
});

export const siteSettingsSchema = z.object({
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
