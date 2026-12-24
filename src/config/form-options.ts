/**
 * Shared Form Option Constants ({ value, label })
 * ------------------------------------------------
 * Single source of truth for select dropdowns, Zod schemas, and SQL CHECK
 * constraints. Forms render `option.label` and submit `option.value`.
 */

export interface SelectOptionItem<T extends string = string> {
  value: T;
  label: string;
}

export const CONTACT_HELP_TOPIC_VALUES = [
  "Build a Custom Project",
  "Buy a Ready Project",
  "Book a Workshop",
  "Careers / Join Us",
  "Other",
] as const;

export const CONTACT_HELP_TOPIC_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof CONTACT_HELP_TOPIC_VALUES)[number]>
> = CONTACT_HELP_TOPIC_VALUES.map((v) => ({ value: v, label: v }));

export const PROJECT_INQUIRY_INTENT_VALUES = [
  "Buy Ready Project",
  "Customize This Project",
  "Demo / Pricing Info",
] as const;

export const PROJECT_INQUIRY_INTENT_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof PROJECT_INQUIRY_INTENT_VALUES)[number]>
> = PROJECT_INQUIRY_INTENT_VALUES.map((v) => ({ value: v, label: v }));

export const CAREER_ROLE_TYPE_VALUES = [
  "Internship",
  "Full-time",
  "Part-time",
  "Project-based",
] as const;

export const CAREER_ROLE_TYPE_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof CAREER_ROLE_TYPE_VALUES)[number]>
> = CAREER_ROLE_TYPE_VALUES.map((v) => ({ value: v, label: v }));

export const CAREER_WORK_MODE_VALUES = [
  "On-site",
  "Remote",
  "Hybrid",
] as const;

export const CAREER_WORK_MODE_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof CAREER_WORK_MODE_VALUES)[number]>
> = CAREER_WORK_MODE_VALUES.map((v) => ({ value: v, label: v }));

export const CAREER_BRANCH_VALUES = [
  "CS/AI",
  "ENTC/Electronics",
  "Mechanical/CAD",
  "Chemical",
  "Other",
] as const;

export const CAREER_BRANCH_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof CAREER_BRANCH_VALUES)[number]>
> = CAREER_BRANCH_VALUES.map((v) => ({ value: v, label: v }));

export const CAREER_YEAR_VALUES = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "Graduate",
] as const;

export const CAREER_YEAR_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof CAREER_YEAR_VALUES)[number]>
> = CAREER_YEAR_VALUES.map((v) => ({ value: v, label: v }));

export const WORKSHOP_ORGANIZATION_TYPE_VALUES = [
  "School",
  "College / University",
  "Company",
  "Training Institute",
  "Community / Other",
] as const;

export const WORKSHOP_ORGANIZATION_TYPE_OPTIONS: ReadonlyArray<
  SelectOptionItem<(typeof WORKSHOP_ORGANIZATION_TYPE_VALUES)[number]>
> = WORKSHOP_ORGANIZATION_TYPE_VALUES.map((v) => ({ value: v, label: v }));
