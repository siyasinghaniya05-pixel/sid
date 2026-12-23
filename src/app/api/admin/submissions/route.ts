import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { submissionStatusSchema } from "@/lib/validation";
import type { SubmissionType } from "@/types/database";

const TABLE_MAP: Record<SubmissionType, string> = {
  contact: "contact_inquiries",
  quote: "quote_requests",
  project_inquiry: "project_inquiries",
  workshop_booking: "workshop_bookings",
  internship_application: "internship_applications",
  early_access: "early_access_signups",
};

export async function GET(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = (searchParams.get("type") || "contact") as SubmissionType;
  const table = TABLE_MAP[type];

  if (!table) {
    return NextResponse.json({ error: "Invalid submission type" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ rows: data });
}

export async function PATCH(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = submissionStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
  }

  const table = TABLE_MAP[parsed.data.type];
  const { data, error } = await supabase
    .from(table)
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ row: data });
}
