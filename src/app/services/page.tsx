import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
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
      <PageHero
        eyebrow="SERVICES"
        title="What we"
        accentWord="build for you"
        subtitle={`Custom software, hardware, and prototype development alongside ${siteConfig.eternalPlatform.name}.`}
      />
      <ServicesClient />
    </div>
  );
}
