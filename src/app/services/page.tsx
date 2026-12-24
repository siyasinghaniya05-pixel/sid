import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { ServicesClient } from "@/components/sections/ServicesClient";

export const metadata: Metadata = {
  title: `Services & ${siteConfig.eternalPlatform.name}`,
  description: `Commission custom software, hardware, and prototype projects with ${siteConfig.name}, or follow updates on ${siteConfig.eternalPlatform.name}.`,
  openGraph: {
    title: `Services & ${siteConfig.eternalPlatform.name} | ${siteConfig.name}`,
    description: `Custom engineering project development and ${siteConfig.eternalPlatform.name} (${siteConfig.eternalPlatform.tag}).`,
    url: "/services",
  },
};

export default function ServicesPage() {
  return (
    <div className="flex flex-col">
      <PageBanner
        label="SERVICES"
        title="What we"
        accentWord="build"
        intro={`Custom software, hardware, and prototype development alongside ${siteConfig.eternalPlatform.name}.`}
      />
      <ServicesClient />
    </div>
  );
}
