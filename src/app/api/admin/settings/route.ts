import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { getDefaultSiteSettings } from "@/lib/supabase/public";
import { siteSettingsSchema } from "@/lib/validation";

export async function GET() {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ settings: data ?? getDefaultSiteSettings() });
}

export async function PUT(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePath("/", "layout");
  revalidatePath("/contact");
  return NextResponse.json({ settings: data });
}
