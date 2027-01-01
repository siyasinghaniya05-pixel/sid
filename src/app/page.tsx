import { Suspense } from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Layers,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { HomeHeroInteractive } from "@/components/sections/HomeHeroInteractive";
import { PathSelector } from "@/components/sections/PathSelector";

const WhatWeDoGrid = dynamic(
  () =>
    import("@/components/sections/WhatWeDoGrid").then((m) => m.WhatWeDoGrid),
  { ssr: true }
);
const DomainExplorer = dynamic(
  () =>
    import("@/components/sections/DomainExplorer").then(
      (m) => m.DomainExplorer
    ),
  { ssr: true }
);
const HomePlatformSection = dynamic(
  () =>
    import("@/components/sections/HomePlatformSection").then(
      (m) => m.HomePlatformSection
    ),
  { ssr: true }
);
const HomeScrollStory = dynamic(
  () =>
    import("@/components/sections/HomeScrollStory").then(
      (m) => m.HomeScrollStory
    ),
  { ssr: true }
);

export const revalidate = 120;

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} | ${siteConfig.footerTagline}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.footerTagline}`,
    description: siteConfig.description,
    url: "/",
  },
};

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. COMPACT INTERACTIVE HERO BANNER */}
      <HomeHeroInteractive />

      {/* 2. CREDIBILITY ROW + "WHAT DO YOU NEED?" PATH SELECTOR */}
      <section
        aria-label="Key Highlights and Visitor Paths"
        className="bg-[#F7F1E8] border-t border-[#DDD0BC]"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC]">
            <Link
              href="/workshops"
              prefetch={false}
              className="py-3.5 min-h-[44px] md:pr-8 flex items-center justify-center md:justify-start gap-2.5 hover:text-[#5C3A21] transition-colors"
            >
              <GraduationCap
                className="h-[18px] w-[18px] text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#2B1A12]">
                Workshops
              </span>
            </Link>

            <Link
              href="/projects"
              prefetch={false}
              className="py-3.5 min-h-[44px] md:px-8 flex items-center justify-center gap-2.5 hover:text-[#5C3A21] transition-colors"
            >
              <Wrench
                className="h-[18px] w-[18px] text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#2B1A12]">
                Real-Time Projects
              </span>
            </Link>

            <Link
              href="/services#eternova-platform"
              prefetch={false}
              className="py-3.5 min-h-[44px] md:pl-8 flex items-center justify-center md:justify-end gap-2.5 hover:text-[#5C3A21] transition-colors"
            >
              <Layers
                className="h-[18px] w-[18px] text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#2B1A12]">
                {siteConfig.platform.name}
              </span>
            </Link>
          </div>

          <PathSelector />
        </div>
      </section>

      {/* 3. WHAT WE DO (Sand #EDE3D3 section with 3 Ivory #FFFBF5 cards) */}
      <section className="section-alt">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-8 lg:gap-10">
          <FadeIn>
            <SectionHeading
              eyebrow="WHAT WE DO"
              title="From idea to"
              accentWord="working solution"
              subtitle={`Structured client builds, ready-to-use engineering projects, and ${siteConfig.platform.name}.`}
            />
          </FadeIn>

          <Suspense fallback={null}>
            <WhatWeDoGrid />
          </Suspense>
        </div>
      </section>

      {/* 4. DOMAIN EXPLORER (Cream #F7F1E8 interactive domain tiles + detail panel) */}
      <section id="our-domains" className="section">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-8 lg:gap-10">
          <FadeIn>
            <SectionHeading
              eyebrow="EXPERTISE"
              title="Our"
              accentWord="Domains"
              subtitle="Core engineering disciplines and toolchains bridging software, hardware, and simulation."
            />
          </FadeIn>

          <Suspense fallback={null}>
            <DomainExplorer />
          </Suspense>
        </div>
      </section>

      {/* 5. DARK ESPRESSO SECTION: EterNova Platform */}
      <Suspense fallback={null}>
        <HomePlatformSection />
      </Suspense>

      {/* 6. SCROLL STORY: "IDEA TO SOLUTION" */}
      <Suspense fallback={null}>
        <HomeScrollStory />
      </Suspense>

      {/* 7. BOTTOM CTA STRIP (Coffee #5C3A21 full-width band) */}
      <section className="bg-[#5C3A21] text-[#F7F1E8] py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-[#F7F1E8] max-w-2xl text-balance">
            {siteConfig.homeCta.headline}
          </h2>
          <Link
            href={siteConfig.homeCta.primaryHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 shrink-0 rounded-[4px] bg-[#F7F1E8] text-[#5C3A21] px-7 py-3 text-base font-semibold hover:bg-[#EDE3D3] active:translate-y-px transition-all"
          >
            <span>{siteConfig.homeCta.primaryCta}</span>
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
