import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getPublishedProjects } from "@/lib/supabase/public";
import { PageBanner } from "@/components/ui/PageBanner";
import { ProjectsCatalogClient } from "@/components/sections/ProjectsCatalogClient";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Projects Catalog",
  description: `Explore ready-to-use engineering and AI projects across CS/AI, ENTC/Electronics, Mechanical/CAD, and Chemical engineering at ${siteConfig.name}.`,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `Projects Catalog | ${siteConfig.name}`,
    description: `Browse tested, ready-to-use engineering projects across CS/AI, ENTC, Mechanical/CAD, and Chemical domains.`,
    url: "/projects",
  },
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="flex flex-col">
      <PageBanner
        label="PROJECTS"
        title="Projects"
        accentWord="Catalog"
        intro="Browse ready-to-use systems across CS/AI, ENTC, Mechanical/CAD, and Chemical."
      />
      <ProjectsCatalogClient projects={projects} />
    </div>
  );
}
