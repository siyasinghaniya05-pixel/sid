import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import {
  workshopPhotoInputSchema,
  workshopQuoteInputSchema,
} from "@/lib/validation";

export async function GET() {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [photosRes, quotesRes] = await Promise.all([
    supabase
      .from("workshop_photos")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("workshop_quotes")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  if (photosRes.error) {
    return NextResponse.json({ error: photosRes.error.message }, { status: 400 });
  }
  if (quotesRes.error) {
    return NextResponse.json({ error: quotesRes.error.message }, { status: 400 });
  }

  return NextResponse.json({
    photos: photosRes.data,
    quotes: quotesRes.data,
  });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const kind = body.kind as "photo" | "quote";

  if (kind === "photo") {
    const parsed = workshopPhotoInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid photo data" }, { status: 400 });
    }
    let { data, error } = await supabase
      .from("workshop_photos")
      .insert(parsed.data)
      .select()
      .single();

    if (error && /thumbnail_url/i.test(error.message)) {
      const { thumbnail_url: omitted, ...legacy } = parsed.data;
      void omitted;
      const retry = await supabase
        .from("workshop_photos")
        .insert(legacy)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateTag("workshops", "max");
    revalidatePath("/workshops");
    return NextResponse.json({ photo: data }, { status: 201 });
  }

  if (kind === "quote") {
    const parsed = workshopQuoteInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quote data" }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("workshop_quotes")
      .insert(parsed.data)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateTag("workshops", "max");
    revalidatePath("/workshops");
    return NextResponse.json({ quote: data }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
}

export async function PATCH(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const kind = body.kind as "photo" | "quote";
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  if (kind === "quote") {
    const parsed = workshopQuoteInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quote update" }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("workshop_quotes")
      .update(parsed.data)
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateTag("workshops", "max");
    revalidatePath("/workshops");
    return NextResponse.json({ quote: data });
  }

  if (kind === "photo") {
    const parsed = workshopPhotoInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid photo update" }, { status: 400 });
    }
    let { data, error } = await supabase
      .from("workshop_photos")
      .update(parsed.data)
      .eq("id", id)
      .select()
      .single();
    if (error && /thumbnail_url/i.test(error.message)) {
      const { thumbnail_url: omitted, ...legacy } = parsed.data;
      void omitted;
      const retry = await supabase
        .from("workshop_photos")
        .update(legacy)
        .eq("id", id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateTag("workshops", "max");
    revalidatePath("/workshops");
    return NextResponse.json({ photo: data });
  }

  return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const kind = kindParam(searchParams);
  const id = searchParams.get("id");

  if (!id || (kind !== "photo" && kind !== "quote")) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const table = kind === "photo" ? "workshop_photos" : "workshop_quotes";
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("workshops", "max");
  revalidatePath("/workshops");
  return NextResponse.json({ ok: true });
}

function kindParam(searchParams: URLSearchParams): string | null {
  return searchParams.get("kind");
}
