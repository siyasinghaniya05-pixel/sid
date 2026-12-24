import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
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
  const defaults = getDefaultSiteSettings();
  const row = (data as Partial<typeof defaults> | null) ?? {};
  return NextResponse.json({
    settings: {
      ...defaults,
      ...row,
      company_name: row.company_name?.trim() || defaults.company_name,
    },
  });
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

  let { data, error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data })
    .select()
    .single();

  if (error && /company_name/i.test(error.message)) {
    const { company_name: omittedCompanyName, ...legacyPayload } = parsed.data;
    void omittedCompanyName;
    const fallbackRes = await supabase
      .from("site_settings")
      .upsert({ id: 1, ...legacyPayload })
      .select()
      .single();
    data = fallbackRes.data
      ? { ...fallbackRes.data, company_name: parsed.data.company_name }
      : null;
    error = fallbackRes.error;
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidateTag("site-settings", "max");
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/admin");
  return NextResponse.json({ settings: data });
}
