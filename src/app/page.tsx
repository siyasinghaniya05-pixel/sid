import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  GraduationCap,
  Layers,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { HomePlatformSection } from "@/components/sections/HomePlatformSection";
import { WhatWeDoGrid } from "@/components/sections/WhatWeDoGrid";
import { HomeDomainsGrid } from "@/components/sections/HomeDomainsGrid";

export const metadata: Metadata = {
  title: `${siteConfig.name} | Applied Engineering & AI`,
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} | Applied Engineering & AI`,
    description: siteConfig.description,
    url: "/",
  },
};

const processSteps = [
  {
    num: "01",
    title: "Share your need",
    desc: "Outline your requirements, deliverables, or campus workshop goals with our engineering team.",
  },
  {
    num: "02",
    title: "We build",
    desc: "We design, prototype, and test the software, hardware, or complete system in clear milestones.",
  },
  {
    num: "03",
    title: "You launch",
    desc: "Receive verified files, source repositories, and direct engineer-to-engineer handover.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. HERO BANNER (Two columns on Cream #F7F1E8) */}
      <section className="bg-[#F7F1E8] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              ENGINEERING + AI STARTUP
            </span>

            <h1 className="font-display text-[34px] leading-[42px] md:text-[54px] md:leading-[62px] font-bold tracking-[-0.8px] text-[#2B1A12] text-balance">
              Applied Engineering.{" "}
              <span className="text-[#A8692B]">Intelligent Systems.</span>
            </h1>

            <p className="text-base sm:text-lg leading-7 text-[#2B1A12]/85 max-w-xl text-pretty">
              {siteConfig.name} partners with clients, colleges, and builders to
              deliver custom projects, ready-to-use systems, free campus
              workshops, and engineering careers.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button href="/projects" variant="primary" size="lg">
                Explore Projects
              </Button>
              <Button href="/workshops" variant="outline-dark" size="lg">
                Book a Free Workshop
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BrandVisualBlock
              icon={Cpu}
              label="Applied Engineering & AI"
              offsetFrame
            />
          </div>
        </div>
      </section>

      {/* 2. CREDIBILITY ROW */}
      <section
        aria-label="Key Highlights"
        className="bg-[#F7F1E8] border-y border-[#DDD0BC]"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC]">
            <Link
              href="/workshops"
              className="py-5 md:pr-8 flex items-center justify-center md:justify-start gap-3 hover:text-[#5C3A21] transition-colors"
            >
              <GraduationCap
                className="h-5 w-5 text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-[15px] font-semibold text-[#2B1A12]">
                Workshops
              </span>
            </Link>

            <Link
              href="/projects"
              className="py-5 md:px-8 flex items-center justify-center gap-3 hover:text-[#5C3A21] transition-colors"
            >
              <Wrench
                className="h-5 w-5 text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-[15px] font-semibold text-[#2B1A12]">
                Real-Time Projects
              </span>
            </Link>

            <Link
              href="/services#eternal-platform"
              className="py-5 md:pl-8 flex items-center justify-center md:justify-end gap-3 hover:text-[#5C3A21] transition-colors"
            >
              <Layers
                className="h-5 w-5 text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-[15px] font-semibold text-[#2B1A12]">
                Eternal Platform
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. WHAT WE DO (Sand #EDE3D3 section with 3 Ivory #FFFBF5 cards) */}
      <section className="bg-[#EDE3D3] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12">
          <FadeIn>
            <SectionHeading
              eyebrow="WHAT WE DO"
              title="From idea to"
              accentWord="working solution"
              subtitle="Structured client builds, ready-to-use engineering projects, and Eternal Platform."
            />
          </FadeIn>

          <WhatWeDoGrid />
        </div>
      </section>

      {/* 4. OUR DOMAINS (Cream #F7F1E8 domain tiles with expandable tool chips) */}
      <section className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12">
          <FadeIn>
            <SectionHeading
              eyebrow="EXPERTISE"
              title="Our"
              accentWord="Domains"
              subtitle="Core engineering disciplines and toolchains bridging software, hardware, and simulation."
            />
          </FadeIn>

          <HomeDomainsGrid />
        </div>
      </section>

      {/* 5. DARK ESPRESSO SECTION: Eternal Platform */}
      <HomePlatformSection />

      {/* 6. HOW WE WORK (Cream #F7F1E8 with 01, 02, 03 Playfair numerals) */}
      <section className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12">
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
      <section className="bg-[#5C3A21] text-[#F7F1E8] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-[#F7F1E8] max-w-2xl text-balance">
            Have a project or want a workshop at your college?
          </h2>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/contact?topic=custom-project"
              className="inline-flex items-center justify-center gap-2 rounded-[4px] bg-[#F7F1E8] text-[#5C3A21] px-7 py-3.5 text-[15px] font-semibold hover:bg-[#EDE3D3] active:translate-y-px transition-all"
            >
              <span>Get in Touch</span>
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
            <Link
              href="/contact?topic=workshop"
              className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-[#F7F1E8]/40 text-[#F7F1E8] px-6 py-3.5 text-[15px] font-semibold hover:bg-[#F7F1E8]/10 active:translate-y-px transition-all"
            >
              <span>Book a Workshop</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
