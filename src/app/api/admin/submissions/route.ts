import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import {
  isValidStatusTransition,
  submissionExtrasSchema,
  submissionStatusSchema,
} from "@/lib/validation";
import {
  formatAdminSchemaError,
  SUBMISSION_TABLE_MAP,
} from "@/lib/submission-status";
import type { SubmissionStatus, SubmissionType } from "@/types/database";

function getSelectClause(type: SubmissionType): string {
  if (type === "project_inquiry") {
    return "*, project:projects(id, title, media_url, media_type, branch)";
  }
  return "*";
}

export async function GET(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = (searchParams.get("type") || "contact") as SubmissionType;
  const table = SUBMISSION_TABLE_MAP[type];
  const exportAll = searchParams.get("export") === "all";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(searchParams.get("limit") || "25") || 25)
  );
  const offset = (page - 1) * limit;

  if (!table) {
    return NextResponse.json(
      { error: "Invalid submission type" },
      { status: 400 }
    );
  }

  const rowsQuery = supabase
    .from(table)
    .select(getSelectClause(type), { count: "exact" })
    .order("created_at", { ascending: false });

  const pagedQuery = exportAll
    ? rowsQuery
    : rowsQuery.range(offset, offset + limit - 1);

  const [rowsRes, adminRes, countsRes] = await Promise.all([
    pagedQuery,
    supabase.from("admin_users").select("user_id, email"),
    supabase.from(table).select("status, viewed_at"),
  ]);

  const { data, error, count } = rowsRes;
  const adminRows = adminRes.data;

  if (error) {
    const schemaErr = formatAdminSchemaError(error);
    return NextResponse.json(
      { error: schemaErr ?? error.message },
      { status: 400 }
    );
  }

  const adminEmailMap = new Map(
    (adminRows ?? []).map((a) => [String(a.user_id), String(a.email)])
  );

  const hydrated = (data ?? []).map((row) => {
    const r = row as unknown as Record<string, unknown>;
    return {
      ...r,
      viewed_by_email: r.viewed_by
        ? adminEmailMap.get(String(r.viewed_by)) ?? String(r.viewed_by)
        : null,
    };
  });

  const allMeta = (countsRes.data ?? []) as Array<{
    status: string;
    viewed_at?: string | null;
  }>;
  const statusCounts = {
    All: allMeta.length,
    New: allMeta.filter((r) => r.status === "New" && !r.viewed_at).length,
    Seen: allMeta.filter((r) => r.status === "New" && Boolean(r.viewed_at)).length,
    Contacted: allMeta.filter((r) => r.status === "Contacted").length,
    Closed: allMeta.filter((r) => r.status === "Closed").length,
  };

  return NextResponse.json({
    rows: hydrated,
    totalCount: count ?? hydrated.length,
    page,
    limit,
    statusCounts,
  });
}

export async function PATCH(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  // Handle per-type metadata updates (workshop confirmed_date, career status_note / outcome_tag)
  if (body?.action === "update_extras") {
    const parsedExtras = submissionExtrasSchema.safeParse(body);
    if (!parsedExtras.success) {
      return NextResponse.json(
        { error: "Invalid submission field values" },
        { status: 400 }
      );
    }

    const { type, id, confirmed_date, status_note, outcome_tag } =
      parsedExtras.data;
    const table = SUBMISSION_TABLE_MAP[type];
    const updates: Record<string, unknown> = {};

    if (type === "workshop_booking") {
      updates.confirmed_date = confirmed_date || null;
    } else if (type === "career_application") {
      updates.status_note = status_note;
      if (outcome_tag !== undefined) {
        updates.outcome_tag = outcome_tag;
      }
    } else {
      return NextResponse.json(
        { error: "Unsupported extras update for this submission type" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq("id", id)
      .select(getSelectClause(type))
      .single();

    if (error) {
      const schemaErr = formatAdminSchemaError(error);
      return NextResponse.json(
        { error: schemaErr ?? error.message },
        { status: 400 }
      );
    }
    return NextResponse.json({ row: data });
  }

  // Status transition update
  const parsed = submissionStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid status payload" },
      { status: 400 }
    );
  }

  const { type, id, status: nextStatus, closing_note, confirmed_date, outcome_tag } =
    parsed.data;
  const table = SUBMISSION_TABLE_MAP[type];

  const { data: existing, error: fetchError } = await supabase
    .from(table)
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    const schemaErr = formatAdminSchemaError(fetchError);
    return NextResponse.json(
      { error: schemaErr ?? fetchError.message },
      { status: 400 }
    );
  }

  if (!existing) {
    return NextResponse.json(
      { error: "Submission not found" },
      { status: 404 }
    );
  }

  const currentStatus = existing.status as SubmissionStatus;
  if (!isValidStatusTransition(currentStatus, nextStatus)) {
    return NextResponse.json(
      {
        error: `Invalid status transition from ${currentStatus} to ${nextStatus}`,
      },
      { status: 400 }
    );
  }

  const actor = user.email || user.id;
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { status: nextStatus };

  if (nextStatus === "New") {
    updates.viewed_at = null;
    updates.viewed_by = null;
  } else if (nextStatus === "Contacted") {
    updates.contacted_at = now;
    updates.contacted_by = actor;
  } else if (nextStatus === "Closed") {
    updates.closed_at = now;
    updates.closed_by = actor;
    updates.closing_note = closing_note;

    if (type === "workshop_booking" && confirmed_date) {
      updates.confirmed_date = confirmed_date;
    }
    if (type === "career_application" && outcome_tag !== undefined) {
      updates.outcome_tag = outcome_tag;
    }
  }

  const { data, error } = await supabase
    .from(table)
    .update(updates)
    .eq("id", id)
    .select(getSelectClause(type))
    .single();

  if (error) {
    const schemaErr = formatAdminSchemaError(error);
    console.error("Admin submission PATCH error:", {
      table,
      id,
      nextStatus,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return NextResponse.json(
      { error: schemaErr ?? error.message },
      { status: 400 }
    );
  }

  const rowObj = data as unknown as Record<string, unknown>;
  let viewedByEmail: string | null = null;
  if (rowObj.viewed_by) {
    if (String(rowObj.viewed_by) === user.id) {
      viewedByEmail = user.email ?? user.id;
    } else {
      const { data: admRow } = await supabase
        .from("admin_users")
        .select("email")
        .eq("user_id", String(rowObj.viewed_by))
        .maybeSingle();
      viewedByEmail = admRow?.email ?? String(rowObj.viewed_by);
    }
  }

  return NextResponse.json({
    row: {
      ...rowObj,
      viewed_by_email: viewedByEmail,
    },
  });
}
