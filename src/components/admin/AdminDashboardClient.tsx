"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LazyMotion, domAnimation } from "framer-motion";
import {
  AlertTriangle,
  Boxes,
  Briefcase,
  ExternalLink,
  GraduationCap,
  Inbox,
  LogOut,
  Settings,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { isUnviewedNew } from "@/lib/submission-status";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  CareerOpening,
  Project,
  SiteSettings,
  SubmissionType,
  WorkshopPhoto,
  WorkshopQuote,
} from "@/types/database";
import { BrandWordmark, LogoMark } from "@/components/layout/LogoMark";
import { Button } from "@/components/ui/Button";
import { AccordionItem } from "@/components/ui/AccordionItem";
import {
  SubmissionsInbox,
  type SubmissionsByType,
} from "@/components/admin/SubmissionsInbox";

const ProjectsManager = dynamic(
  () =>
    import("@/components/admin/ProjectsManager").then((m) => m.ProjectsManager),
  { ssr: false }
);
const WorkshopsManager = dynamic(
  () =>
    import("@/components/admin/WorkshopsManager").then(
      (m) => m.WorkshopsManager
    ),
  { ssr: false }
);
const CareersManager = dynamic(
  () =>
    import("@/components/admin/CareersManager").then((m) => m.CareersManager),
  { ssr: false }
);
const SettingsManager = dynamic(
  () =>
    import("@/components/admin/SettingsManager").then((m) => m.SettingsManager),
  { ssr: false }
);

type AdminSection =
  | "inbox"
  | "projects"
  | "workshops"
  | "careers"
  | "settings";

interface AdminDashboardClientProps {
  adminEmail: string;
  projects: Project[];
  workshopPhotos: WorkshopPhoto[];
  workshopQuotes: WorkshopQuote[];
  careerOpenings: CareerOpening[];
  submissions: SubmissionsByType;
  siteSettings: SiteSettings;
  initialSubmissionType?: SubmissionType;
  initialSubmissionId?: string;
}

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: typeof Inbox;
}> = [
  { id: "inbox", label: "Submissions", icon: Inbox },
  { id: "projects", label: "Projects", icon: Boxes },
  { id: "workshops", label: "Workshop Gallery", icon: GraduationCap },
  { id: "careers", label: "Careers", icon: Briefcase },
  { id: "settings", label: "Site Settings", icon: Settings },
];

export function AdminDashboardClient({
  adminEmail,
  projects,
  workshopPhotos,
  workshopQuotes,
  careerOpenings,
  submissions: initialSubmissions,
  siteSettings,
  initialSubmissionType,
  initialSubmissionId,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminSection>("inbox");
  const [submissions, setSubmissions] =
    useState<SubmissionsByType>(initialSubmissions);

  const brandName = siteSettings.company_name?.trim() || siteConfig.name;

  const newSubmissionsCount = useMemo(() => {
    return Object.values(submissions)
      .flat()
      .filter((row) => isUnviewedNew(row)).length;
  }, [submissions]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-[#F7F1E8] text-[#2B1A12] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#D9A05B]/30 bg-[#2B1A12] text-[#F7F1E8]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LogoMark darkSurface />
            <div>
              <p className="font-heading text-sm sm:text-base font-bold leading-tight flex items-center gap-1.5">
                <BrandWordmark name={brandName} darkSurface />
                <span className="text-[#F7F1E8]/85 text-sm font-medium">
                  Admin
                </span>
              </p>
              <p className="text-[11px] text-[#D9A05B] truncate max-w-[180px] sm:max-w-none">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#F7F1E8]/25 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#F7F1E8] hover:bg-white/10"
            >
              <span className="hidden sm:inline">View Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="border border-[#F7F1E8]/25"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {(!siteSettings.contact_email?.trim() ||
          !siteSettings.contact_phone?.trim() ||
          !siteSettings.whatsapp_number?.trim() ||
          !siteSettings.address?.trim()) && (
          <div
            role="alert"
            className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[10px] border border-[#A8692B]/40 bg-[#A8692B]/10 px-4 py-3 text-sm text-[#2B1A12]"
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle
                className="h-4 w-4 text-[#A8692B] shrink-0"
                aria-hidden="true"
              />
              <span className="font-medium">
                Add your contact details in Site Settings.
              </span>
            </div>
            {activeTab !== "settings" && (
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className="self-start sm:self-auto rounded-[4px] bg-[#5C3A21] px-3 py-1.5 text-xs font-semibold text-[#FFFBF5] hover:bg-[#462B17] transition-colors cursor-pointer"
              >
                Open Site Settings
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Sidebar / Mobile Section Nav */}
          <aside className="w-full lg:w-60 shrink-0">
            <nav
              aria-label="Admin sections"
              className="flex flex-row lg:flex-col flex-wrap gap-1.5 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-2 shadow-xs"
            >
              <div className="hidden lg:block px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18] border-b border-[#DDD0BC] mb-1">
                {brandName} Admin
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center justify-between gap-2 rounded-[6px] px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer lg:w-full ${
                      isSelected
                        ? "bg-[#5C3A21] text-[#F7F1E8] shadow-sm"
                        : "text-[#2B1A12] hover:bg-[#EDE3D3]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${
                          isSelected ? "text-[#D9A05B]" : "text-[#6B5848]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.id === "inbox" && newSubmissionsCount > 0 && (
                      <span
                        key={newSubmissionsCount}
                        aria-label={`${newSubmissionsCount} new submissions`}
                        className={`word-enter rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          isSelected
                            ? "bg-[#D9A05B] text-[#2B1A12]"
                            : "bg-[#A8692B] text-[#FFFBF5]"
                        }`}
                      >
                        {newSubmissionsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Active Workspace Card */}
          <div className="min-w-0 flex-1 w-full space-y-6">
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-5 sm:p-8 shadow-xs">
              {activeTab === "inbox" && (
                <SubmissionsInbox
                  data={submissions}
                  adminEmail={adminEmail}
                  onDataChange={setSubmissions}
                  initialType={initialSubmissionType}
                  initialSubmissionId={initialSubmissionId}
                />
              )}
              {activeTab === "projects" && (
                <ProjectsManager initialProjects={projects} />
              )}
              {activeTab === "workshops" && (
                <WorkshopsManager
                  initialPhotos={workshopPhotos}
                  initialQuotes={workshopQuotes}
                />
              )}
              {activeTab === "careers" && (
                <CareersManager initialOpenings={careerOpenings} />
              )}
              {activeTab === "settings" && (
                <SettingsManager initialSettings={siteSettings} />
              )}
            </div>

            <AccordionItem title="Quick Guide for Non-Technical Staff">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Use <strong>Submissions</strong> to open any inquiry, contact
                  via WhatsApp/Phone/Email, save timestamped internal notes, and
                  export CSV reports.
                </li>
                <li>
                  Toggle project visibility or career opening availability
                  anytime with the green/tan sliding switches.
                </li>
                <li>
                  Uploaded photos are automatically resized to 1600px wide;
                  always provide clear Alt Text for workshop photos.
                </li>
              </ul>
            </AccordionItem>
          </div>
        </div>
      </div>
      </div>
    </LazyMotion>
  );
}
