import type {
  DisplayedSubmissionStatus,
  SubmissionStatus,
  SubmissionType,
} from "@/types/database";

export const SUBMISSION_TABLE_MAP: Record<SubmissionType, string> = {
  contact: "contact_inquiries",
  quote: "quote_requests",
  project_inquiry: "project_inquiries",
  workshop_booking: "workshop_bookings",
  career_application: "career_applications",
  early_access: "early_access_signups",
};

/**
 * Derives the status displayed to admins:
 * Closed or Contacted if stored status says so; otherwise Seen if viewed_at is set; otherwise New.
 */
export function getDisplayedStatus(row: {
  status: SubmissionStatus;
  viewed_at?: string | null;
}): DisplayedSubmissionStatus {
  if (row.status === "Closed") return "Closed";
  if (row.status === "Contacted") return "Contacted";
  if (row.viewed_at) return "Seen";
  return "New";
}

export function isUnviewedNew(row: {
  status: SubmissionStatus;
  viewed_at?: string | null;
}): boolean {
  return getDisplayedStatus(row) === "New";
}

const COLUMN_TO_MIGRATION: Record<string, string> = {
  viewed_at: "supabase/migrations/007_submission_viewed.sql",
  viewed_by: "supabase/migrations/007_submission_viewed.sql",
  contacted_at: "supabase/migrations/006_repair_submission_workflow.sql",
  contacted_by: "supabase/migrations/006_repair_submission_workflow.sql",
  closed_at: "supabase/migrations/006_repair_submission_workflow.sql",
  closed_by: "supabase/migrations/006_repair_submission_workflow.sql",
  closing_note: "supabase/migrations/006_repair_submission_workflow.sql",
  confirmed_date: "supabase/migrations/006_repair_submission_workflow.sql",
  status_note: "supabase/migrations/006_repair_submission_workflow.sql",
  outcome_tag: "supabase/migrations/006_repair_submission_workflow.sql",
  company_name: "supabase/migrations/005_site_settings_company_name.sql",
  keywords: "supabase/migrations/004_careers_projects_requests.sql",
};

/**
 * Formats admin-only database errors when a column or table is missing so admins
 * know the exact column and SQL migration file to run. Never use on public routes.
 */
export function formatAdminSchemaError(error: {
  code?: string | null;
  message?: string | null;
}): string | null {
  const msg = error.message ?? "";
  const code = error.code ?? "";

  if (code === "PGRST205" || /Could not find the table '([^']+)'/i.test(msg)) {
    const tblMatch = msg.match(/Could not find the table '([^']+)'/i);
    const tableName = tblMatch?.[1] ?? "required table";
    const migration =
      tableName.includes("career_")
        ? "supabase/migrations/004_careers_projects_requests.sql"
        : "supabase/migrations/006_repair_submission_workflow.sql";
    return `Missing database table "${tableName}". Run ${migration} in your Supabase SQL Editor.`;
  }

  const isMissingColumn =
    code === "PGRST204" ||
    code === "42703" ||
    /column .* does not exist/i.test(msg) ||
    /Could not find the '([^']+)' column/i.test(msg);

  if (!isMissingColumn) return null;

  const pgrstMatch = msg.match(/Could not find the '([^']+)' column/i);
  const pgMatch = msg.match(/column (?:[a-z0-9_]+\.)?"?([a-z0-9_]+)"? does not exist/i);
  const column = pgrstMatch?.[1] ?? pgMatch?.[1] ?? "unknown";
  const migration =
    COLUMN_TO_MIGRATION[column] ?? "the latest migration in supabase/migrations/";

  return `Missing database column "${column}". Run ${migration} in your Supabase SQL Editor.`;
}
