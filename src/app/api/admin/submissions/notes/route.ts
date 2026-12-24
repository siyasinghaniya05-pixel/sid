import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import {
  SUBMISSION_TYPES,
  submissionNoteInputSchema,
} from "@/lib/validation";
import { formatAdminSchemaError } from "@/lib/submission-status";
import type { SubmissionType } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as SubmissionType | null;
  const id = searchParams.get("id") ?? "";

  if (!type || !SUBMISSION_TYPES.includes(type) || !UUID_REGEX.test(id)) {
    return NextResponse.json(
      { error: "Valid submission type and id are required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("submission_notes")
    .select("*")
    .eq("submission_type", type)
    .eq("submission_id", id)
    .order("created_at", { ascending: false });

  if (error) {
    const schemaErr = formatAdminSchemaError(error);
    return NextResponse.json(
      { error: schemaErr ?? error.message },
      { status: 400 }
    );
  }

  return NextResponse.json({ notes: data ?? [] });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = submissionNoteInputSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.flatten().fieldErrors.note?.[0];
    return NextResponse.json(
      { error: issue || "Invalid internal note" },
      { status: 400 }
    );
  }

  const actor = user.email || user.id;

  const { data, error } = await supabase
    .from("submission_notes")
    .insert({
      submission_type: parsed.data.submission_type,
      submission_id: parsed.data.submission_id,
      note: parsed.data.note,
      created_by: actor,
    })
    .select("*")
    .single();

  if (error) {
    const schemaErr = formatAdminSchemaError(error);
    return NextResponse.json(
      { error: schemaErr ?? error.message },
      { status: 400 }
    );
  }

  return NextResponse.json({ note: data }, { status: 201 });
}
