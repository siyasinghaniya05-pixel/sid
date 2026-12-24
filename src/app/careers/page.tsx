import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getOpenCareers } from "@/lib/supabase/public";
import { PageHero } from "@/components/ui/PageHero";
import { CareersClient } from "@/components/sections/CareersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join ${siteConfig.name} across Internship, Full-time, Part-time, and Project-based engineering roles.`,
  openGraph: {
    title: `Careers | ${siteConfig.name}`,
    description: `Explore open engineering and AI roles at ${siteConfig.name}.`,
    url: "/careers",
  },
};

export default async function CareersPage() {
  const openings = await getOpenCareers();

  return (
    <div className="flex flex-col">
      <PageHero
        eyebrow="CAREERS"
        title="Join"
        accentWord="Us"
        subtitle="Work alongside our team building real software, hardware, and applied AI systems."
      />
      <CareersClient openings={openings} />
    </div>
  );
}
