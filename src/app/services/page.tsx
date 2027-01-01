import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { ServicesClient } from "@/components/sections/ServicesClient";

export const revalidate = 120;

export const metadata: Metadata = {
  title: `Services & ${siteConfig.platform.name}`,
  description: `Commission custom software, hardware, and prototype projects with ${siteConfig.name}, or follow updates on ${siteConfig.platform.name}.`,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `Services & ${siteConfig.platform.name} | ${siteConfig.name}`,
    description: `Custom engineering project development and ${siteConfig.platform.name} (${siteConfig.platform.tag}).`,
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
        intro={`Custom software, hardware, and prototype development alongside ${siteConfig.platform.name}.`}
      />
      <Suspense fallback={null}>
        <ServicesClient />
      </Suspense>
    </div>
  );
}
