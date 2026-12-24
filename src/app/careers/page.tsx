import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getOpenCareers } from "@/lib/supabase/public";
import { PageBanner } from "@/components/ui/PageBanner";
import { CareersClient } from "@/components/sections/CareersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join ${siteConfig.name} across Internship, Full-time, Part-time, and Project-based engineering roles.`,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `Careers | ${siteConfig.name}`,
    description: `Explore open engineering and AI roles at ${siteConfig.name}.`,
    url: "/careers",
  },
};

export default async function CareersPage() {
  const openings = await getOpenCareers();

  return (
    <div className="flex flex-col">
      <PageBanner
        label="CAREERS"
        title="Join"
        accentWord="Us"
        intro="Work with our team on real software, hardware, and applied AI systems."
      />
      <CareersClient openings={openings} />
    </div>
  );
}
