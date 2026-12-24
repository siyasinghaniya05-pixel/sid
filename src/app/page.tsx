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

const WhatWeDoGrid = dynamic(
  () =>
    import("@/components/sections/WhatWeDoGrid").then((m) => m.WhatWeDoGrid),
  { ssr: true }
);
const HomeDomainsGrid = dynamic(
  () =>
    import("@/components/sections/HomeDomainsGrid").then(
      (m) => m.HomeDomainsGrid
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

const processSteps = [
  {
    num: "01",
    title: "Share your need",
    desc: "Outline your project requirements or campus workshop goals with our team.",
  },
  {
    num: "02",
    title: "We build",
    desc: "We design, prototype, and test the system across clear milestones.",
  },
  {
    num: "03",
    title: "You launch",
    desc: "Receive verified files, source repositories, and structured handover.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. COMPACT INTERACTIVE HERO BANNER */}
      <HomeHeroInteractive />

      {/* 2. COMPACT CREDIBILITY ROW + VISITOR QUICK PATHS */}
      <section
        aria-label="Key Highlights and Quick Paths"
        className="bg-[#F7F1E8] border-y border-[#DDD0BC]"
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

          <div className="border-t border-[#DDD0BC]/80 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC]">
            {siteConfig.homeHero.quickPaths.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`group py-3 min-h-[44px] flex items-center justify-between md:justify-center gap-2 text-sm font-medium text-[#5C3A21] hover:underline decoration-[#A8692B] underline-offset-4 transition-colors ${
                  idx === 0
                    ? "md:justify-start md:pr-8"
                    : idx === 1
                      ? "md:px-8"
                      : "md:justify-end md:pl-8"
                }`}
              >
                <span>{item.label}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#A8692B] group-hover:translate-x-0.5 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT WE DO (Sand #EDE3D3 section with 3 Ivory #FFFBF5 cards) */}
      <section className="bg-[#EDE3D3] py-10 lg:py-14">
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

      {/* 4. OUR DOMAINS (Cream #F7F1E8 domain tiles with expandable tool chips) */}
      <section id="our-domains" className="bg-[#F7F1E8] py-10 lg:py-14">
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
            <HomeDomainsGrid />
          </Suspense>
        </div>
      </section>

      {/* 5. DARK ESPRESSO SECTION: EterNova Platform */}
      <Suspense fallback={null}>
        <HomePlatformSection />
      </Suspense>

      {/* 6. HOW WE WORK (Cream #F7F1E8 with 01, 02, 03 Playfair numerals) */}
      <section className="bg-[#F7F1E8] py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-8 lg:gap-10">
          <FadeIn>
            <SectionHeading
              eyebrow="PROCESS"
              title="How We"
              accentWord="Work"
              subtitle="A clear, milestone-driven engagement from initial scoping to production handoff."
            />
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {processSteps.map((step) => (
              <div key={step.num} className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-display text-[44px] leading-[48px] font-semibold tracking-[-0.5px] text-[#5C3A21]">
                    {step.num}
                  </span>
                  <span
                    className="hidden md:block h-px flex-1 bg-[#DDD0BC]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-heading text-[22px] leading-[30px] font-semibold text-[#2B1A12]">
                  {step.title}
                </h3>
                <p className="text-base leading-6 text-[#6B5848]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
