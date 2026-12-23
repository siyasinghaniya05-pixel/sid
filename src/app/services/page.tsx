import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { ServicesClient } from "@/components/sections/ServicesClient";

export const metadata: Metadata = {
  title: "Services & AI Platform",
  description: `Commission custom software and hardware engineering projects or get early access to ${siteConfig.name}'s upcoming voice-and-gesture AI Engineering Platform.`,
  openGraph: {
    title: `Services & AI Platform | ${siteConfig.name}`,
    description: `Custom engineering project development and our upcoming voice-and-gesture AI Engineering Platform.`,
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
        subtitle="From bespoke embedded hardware and applied AI software to our upcoming voice-and-gesture engineering platform."
      />
      <ServicesClient />
    </div>
  );
}
