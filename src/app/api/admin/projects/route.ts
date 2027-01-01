import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { projectInputSchema } from "@/lib/validation";

export async function GET() {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ projects: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  let { data, error } = await supabase
    .from("projects")
    .insert(parsed.data)
    .select()
    .single();

  if (error && /thumbnail_url/i.test(error.message)) {
    const { thumbnail_url: omitted, ...legacy } = parsed.data;
    void omitted;
    const retry = await supabase.from("projects").insert(legacy).select().single();
    data = retry.data;
    error = retry.error;
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("projects", "max");
  revalidatePath("/projects");
  revalidatePath("/");
  return NextResponse.json({ project: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
    const ids = body.orderedIds as string[];
    await Promise.all(
      ids.map((id, index) =>
        supabase.from("projects").update({ display_order: index + 1 }).eq("id", id)
      )
    );
    revalidateTag("projects", "max");
    revalidatePath("/projects");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  }

  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Project ID is required" }, { status: 400 });
  }

  const parsed = projectInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  let { data, error } = await supabase
    .from("projects")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();

  if (error && /thumbnail_url/i.test(error.message)) {
    const { thumbnail_url: omitted, ...legacy } = parsed.data;
    void omitted;
    const retry = await supabase
      .from("projects")
      .update(legacy)
      .eq("id", id)
      .select()
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("projects", "max");
  revalidatePath("/projects");
  revalidatePath("/");
  return NextResponse.json({ project: data });
}

export async function DELETE(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Project ID is required" }, { status: 400 });
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("projects", "max");
  revalidatePath("/projects");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
