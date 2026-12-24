import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { getDefaultSiteSettings } from "@/lib/supabase/public";
import type {
  CareerOpening,
  Project,
  SiteSettings,
  SubmissionType,
  WorkshopPhoto,
  WorkshopQuote,
} from "@/types/database";
import { SUBMISSION_TYPES } from "@/lib/validation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  SubmissionRow,
  SubmissionsByType,
} from "@/components/admin/SubmissionsInbox";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string; id?: string }>;
}) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  const params = (await searchParams) ?? {};
  const initialType = SUBMISSION_TYPES.includes(params.type as SubmissionType)
    ? (params.type as SubmissionType)
    : undefined;
  const initialSubmissionId = params.id?.trim() || undefined;

  if (!supabase || !user) {
    redirect("/admin/login");
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#EDE3D3] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-8 text-center text-[#2B1A12] shadow-xl space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-heading text-xl font-bold text-[#2B1A12]">
            Admin Role Required
          </h1>
          <p className="text-sm text-slate-600">
            Signed in as <strong>{user.email}</strong>, which is not listed in{" "}
            <code className="font-mono">public.admin_users</code>. Ask an
            existing administrator to add your user ID to{" "}
            <code className="font-mono">admin_users</code>.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <AdminSignOutButton />
            <Link
              href="/"
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [
    projectsRes,
    photosRes,
    quotesRes,
    openingsRes,
    settingsRes,
    adminUsersRes,
    contactRes,
    quoteReqRes,
    projectInqRes,
    workshopBookRes,
    internAppRes,
    earlyAccessRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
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
    supabase
      .from("career_openings")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("admin_users").select("user_id, email"),
    supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("quote_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("project_inquiries")
      .select("*, project:projects(id, title, media_url, media_type, branch)")
      .order("created_at", { ascending: false }),
    supabase
      .from("workshop_bookings")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("career_applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("early_access_signups")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const adminEmailMap = new Map(
    (adminUsersRes.data ?? []).map((a) => [String(a.user_id), String(a.email)])
  );

  const hydrateRows = (rows: unknown[] | null | undefined): SubmissionRow[] =>
    (rows ?? []).map((r) => {
      const row = r as SubmissionRow;
      return {
        ...row,
        viewed_by_email: row.viewed_by
          ? adminEmailMap.get(String(row.viewed_by)) ?? String(row.viewed_by)
          : null,
      };
    });

  const submissions: SubmissionsByType = {
    contact: hydrateRows(contactRes.data),
    quote: hydrateRows(quoteReqRes.data),
    project_inquiry: hydrateRows(projectInqRes.data),
    workshop_booking: hydrateRows(workshopBookRes.data),
    career_application: hydrateRows(internAppRes.data),
    early_access: hydrateRows(earlyAccessRes.data),
  };

  const defaults = getDefaultSiteSettings();
  const rawSettings = (settingsRes.data as Partial<SiteSettings> | null) ?? {};

  return (
    <AdminDashboardClient
      adminEmail={user.email ?? "Admin"}
      projects={(projectsRes.data ?? []) as Project[]}
      workshopPhotos={(photosRes.data ?? []) as WorkshopPhoto[]}
      workshopQuotes={(quotesRes.data ?? []) as WorkshopQuote[]}
      careerOpenings={(openingsRes.data ?? []) as CareerOpening[]}
      submissions={submissions}
      siteSettings={{
        ...defaults,
        ...rawSettings,
        company_name: rawSettings.company_name?.trim() || defaults.company_name,
      }}
      initialSubmissionType={initialType}
      initialSubmissionId={initialSubmissionId}
    />
  );
}
