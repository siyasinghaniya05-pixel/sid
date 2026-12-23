import { z } from "zod";

/**
 * Strips script/style blocks and HTML tags, then trims and collapses
 * redundant internal spaces/newlines safely for plain-text storage.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function sanitizedString(min: number, max: number, minMsg?: string, maxMsg?: string) {
  return z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(min, minMsg ?? `Must be at least ${min} characters`)
        .max(max, maxMsg ?? `Must be at most ${max} characters`)
    );
}

export function optionalSanitizedMessage(min: number, max: number) {
  return z
    .string()
    .optional()
    .default("")
    .transform(sanitizeText)
    .refine((val) => val.length === 0 || val.length >= min, {
      message: `If provided, message must be at least ${min} characters`,
    })
    .refine((val) => val.length <= max, {
      message: `Message must be at most ${max} characters`,
    });
}

const NAME_REGEX = /^[A-Za-z\u00C0-\u024F\s.'-]+$/;

export const nameSchema = z
  .string()
  .transform(sanitizeText)
  .pipe(
    z
      .string()
      .min(2, "Enter at least 2 characters")
      .max(80, "Name cannot exceed 80 characters")
      .regex(
        NAME_REGEX,
        "Use letters, spaces, dots, hyphens, or apostrophes only"
      )
  );

export const emailSchema = z
  .string()
  .transform((v) => sanitizeText(v).toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Email address is required")
      .max(254, "Email address cannot exceed 254 characters")
      .email("Enter a valid email address")
  );

/**
 * Normalizes Indian mobile numbers (+91 / 0 prefix optional, 10 digits starting 6-9)
 * to +91XXXXXXXXXX. Allows valid international E.164 numbers (+[1-9]...) as fallback.
 */
export function normalizePhone(raw: string): string | null {
  const cleaned = sanitizeText(raw).replace(/[\s\-().]/g, "");
  if (!cleaned) return null;

  // Indian mobile: optional +91, 91, or leading 0, followed by [6-9]\d{9}
  const indianMatch = cleaned.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  if (indianMatch) {
    return `+91${indianMatch[1]}`;
  }

  // If explicitly +91 / 91 without matching [6-9]\d{9}, reject invalid Indian number
  if (/^(?:\+?91)/.test(cleaned)) {
    return null;
  }

  // International E.164 fallback (+ followed by 7 to 15 digits, country code 1-9)
  if (/^\+[1-9]\d{6,14}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}

export const phoneSchema = z
  .string()
  .transform(sanitizeText)
  .refine((val) => normalizePhone(val) !== null, {
    message:
      "Enter a valid 10-digit Indian mobile number (or international E.164 number like +14155552671)",
  })
  .transform((val) => normalizePhone(val) as string);

export const httpsUrlSchema = z
  .string()
  .transform(sanitizeText)
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid https:// URL" }
  );

export const optionalHttpsUrlSchema = z
  .string()
  .optional()
  .default("")
  .transform(sanitizeText)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Resume link must be a valid https:// URL" }
  );

export function isDateNotPastWithin12Months(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const inputDate = new Date(Date.UTC(y, m - 1, d));
  if (
    inputDate.getUTCFullYear() !== y ||
    inputDate.getUTCMonth() !== m - 1 ||
    inputDate.getUTCDate() !== d
  ) {
    return false;
  }

  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const maxUtc = Date.UTC(
    now.getUTCFullYear() + 1,
    now.getUTCMonth(),
    now.getUTCDate()
  );

  const ts = inputDate.getTime();
  return ts >= todayUtc && ts <= maxUtc;
}

export function isDateNotPast(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const inputDate = new Date(Date.UTC(y, m - 1, d));
  if (
    inputDate.getUTCFullYear() !== y ||
    inputDate.getUTCMonth() !== m - 1 ||
    inputDate.getUTCDate() !== d
  ) {
    return false;
  }
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  return inputDate.getTime() >= todayUtc;
}

export const spamFields = {
  website: z.string().max(0, "Invalid submission").optional().default(""),
  loaded_at: z.coerce.number().int().nonnegative().optional().default(0),
};
