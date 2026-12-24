"use server";

import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { SUBMISSION_TYPES } from "@/lib/validation";
import {
  formatAdminSchemaError,
  SUBMISSION_TABLE_MAP,
} from "@/lib/submission-status";
import type { SubmissionType } from "@/types/database";
import type { SubmissionRow } from "@/components/admin/SubmissionDetailPanel";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getSelectClause(type: SubmissionType): string {
  if (type === "project_inquiry") {
    return "*, project:projects(id, title, media_url, media_type, branch)";
  }
  return "*";
}

export interface SubmissionActionResult {
  ok: boolean;
  row?: SubmissionRow;
  error?: string;
}

/**
 * Sets viewed_at = now() and viewed_by = current admin UUID ONLY when viewed_at
 * is null and stored status is New. Verified strictly server-side.
 */
export async function markSubmissionSeenAction(input: {
  type: SubmissionType;
  id: string;
}): Promise<SubmissionActionResult> {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  if (!SUBMISSION_TYPES.includes(input.type) || !UUID_REGEX.test(input.id)) {
    return { ok: false, error: "Invalid submission identifier" };
  }

  const table = SUBMISSION_TABLE_MAP[input.type];

  const { data: existing, error: fetchError } = await supabase
    .from(table)
    .select("id, status, viewed_at, viewed_by")
    .eq("id", input.id)
    .maybeSingle();

  if (fetchError) {
    const schemaErr = formatAdminSchemaError(fetchError);
    return {
      ok: false,
      error: schemaErr ?? fetchError.message,
    };
  }

  if (!existing) {
    return { ok: false, error: "Submission not found" };
  }

  if (existing.status !== "New" || existing.viewed_at) {
    const { data: currentRow, error: currentErr } = await supabase
      .from(table)
      .select(getSelectClause(input.type))
      .eq("id", input.id)
      .single();

    if (currentErr || !currentRow) {
      return {
        ok: false,
        error:
          (currentErr && formatAdminSchemaError(currentErr)) ||
          currentErr?.message ||
          "Unable to load submission",
      };
    }

    const rowObj = currentRow as unknown as SubmissionRow;
    return {
      ok: true,
      row: {
        ...rowObj,
        viewed_by_email:
          rowObj.viewed_by === user.id
            ? user.email ?? user.id
            : rowObj.viewed_by_email ?? rowObj.viewed_by ?? null,
      },
    };
  }

  const now = new Date().toISOString();
  const { data: updated, error: updateError } = await supabase
    .from(table)
    .update({
      viewed_at: now,
      viewed_by: user.id,
    })
    .eq("id", input.id)
    .eq("status", "New")
    .is("viewed_at", null)
    .select(getSelectClause(input.type))
    .single();

  if (updateError) {
    const schemaErr = formatAdminSchemaError(updateError);
    return {
      ok: false,
      error: schemaErr ?? updateError.message,
    };
  }

  const rowObj = updated as unknown as SubmissionRow;
  return {
    ok: true,
    row: {
      ...rowObj,
      viewed_by_email: user.email ?? user.id,
    },
  };
}

/**
 * Clears viewed_at and viewed_by so the submission returns to unviewed state.
 */
export async function markSubmissionUnreadAction(input: {
  type: SubmissionType;
  id: string;
}): Promise<SubmissionActionResult> {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  if (!SUBMISSION_TYPES.includes(input.type) || !UUID_REGEX.test(input.id)) {
    return { ok: false, error: "Invalid submission identifier" };
  }

  const table = SUBMISSION_TABLE_MAP[input.type];
  const { data: updated, error: updateError } = await supabase
    .from(table)
    .update({
      viewed_at: null,
      viewed_by: null,
    })
    .eq("id", input.id)
    .select(getSelectClause(input.type))
    .single();

  if (updateError) {
    const schemaErr = formatAdminSchemaError(updateError);
    return {
      ok: false,
      error: schemaErr ?? updateError.message,
    };
  }

  const rowObj = updated as unknown as SubmissionRow;
  return {
    ok: true,
    row: {
      ...rowObj,
      viewed_by_email: null,
    },
  };
}
