import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { careerOpeningInputSchema } from "@/lib/validation";

export async function GET() {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("career_openings")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ openings: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = careerOpeningInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("career_openings")
    .insert(parsed.data)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("careers", "max");
  revalidatePath("/careers");
  return NextResponse.json({ opening: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const parsed = careerOpeningInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("career_openings")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("careers", "max");
  revalidatePath("/careers");
  return NextResponse.json({ opening: data });
}

export async function DELETE(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const { error } = await supabase
    .from("career_openings")
    .delete()
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("careers", "max");
  revalidatePath("/careers");
  return NextResponse.json({ ok: true });
}
