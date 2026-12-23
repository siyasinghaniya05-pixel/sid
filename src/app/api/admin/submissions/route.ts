import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import {
  isValidStatusTransition,
  submissionExtrasSchema,
  submissionStatusSchema,
} from "@/lib/validation";
import type { SubmissionStatus, SubmissionType } from "@/types/database";

const TABLE_MAP: Record<SubmissionType, string> = {
  contact: "contact_inquiries",
  quote: "quote_requests",
  project_inquiry: "project_inquiries",
  workshop_booking: "workshop_bookings",
  internship_application: "internship_applications",
  early_access: "early_access_signups",
};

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
  const table = TABLE_MAP[type];

  if (!table) {
    return NextResponse.json(
      { error: "Invalid submission type" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from(table)
    .select(getSelectClause(type))
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ rows: data });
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

  // Handle per-type metadata updates (workshop confirmed_date, internship status_note / outcome_tag)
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
    const table = TABLE_MAP[type];
    const updates: Record<string, unknown> = {};

    if (type === "workshop_booking") {
      updates.confirmed_date = confirmed_date || null;
    } else if (type === "internship_application") {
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
      return NextResponse.json({ error: error.message }, { status: 400 });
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
  const table = TABLE_MAP[type];

  const { data: existing, error: fetchError } = await supabase
    .from(table)
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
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

  if (nextStatus === "Contacted") {
    updates.contacted_at = now;
    updates.contacted_by = actor;
  } else if (nextStatus === "Closed") {
    updates.closed_at = now;
    updates.closed_by = actor;
    updates.closing_note = closing_note;

    if (type === "workshop_booking" && confirmed_date) {
      updates.confirmed_date = confirmed_date;
    }
    if (type === "internship_application" && outcome_tag !== undefined) {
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
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ row: data });
}
