import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Clock,
  Layers,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getOpenInternships } from "@/lib/supabase/public";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { InternshipsClient } from "@/components/sections/InternshipsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "6-Month Practical Internships",
  description: `Apply for ${siteConfig.name}'s 6-month hands-on engineering internship—work in teams on real projects and AI platform development.`,
  openGraph: {
    title: `6-Month Practical Internships | ${siteConfig.name}`,
    description: `6-month team-based practical internship with real engineering deliverables, cash rewards, certificates, and placement opportunities.`,
    url: "/internships",
  },
};

const programPillars = [
  {
    icon: Clock,
    title: "6 Months",
    desc: "Structured sprint cohort",
  },
  {
    icon: Users,
    title: "Team Projects",
    desc: "Hardware, CAD & AI squads",
  },
  {
    icon: Layers,
    title: "Real Platform Work",
    desc: "Direct production contributions",
  },
];

const rewards = [
  {
    icon: Trophy,
    title: "Merit-based cash rewards for top teams",
    desc: "Top-performing project squads receive milestone stipends and end-of-cohort merit awards.",
  },
  {
    icon: Award,
    title: "Experience certificates for everyone",
    desc: "Every intern who completes the six-month cohort receives a verified studio experience certificate and portfolio review.",
  },
  {
    icon: TrendingUp,
    title: "Full-time placement offers for top performers",
    desc: `Standout builders are fast-tracked for full-time engineering roles at ${siteConfig.name} upon graduation.`,
  },
];

const selectionSteps = [
  {
    step: "01",
    title: "Apply",
    desc: "Submit your academic background, core technical skills, and weekly availability.",
  },
  {
    step: "02",
    title: "Short Task",
    desc: "Complete a focused 48-hour take-home challenge in your chosen engineering track.",
  },
  {
    step: "03",
    title: "15-Min Interview",
    desc: "Walk through your task decisions and past builds with a studio engineering lead.",
  },
  {
    step: "04",
    title: "2-Week Trial",
    desc: "Collaborate inside a live sprint squad before confirming your full six-month seat.",
  },
];

export default async function InternshipsPage() {
  const openings = await getOpenInternships();

  return (
    <div className="flex flex-col">
      {/* 1. Two-Column Cream Hero */}
      <section className="bg-[#F7F1E8] py-16 lg:py-22 border-b border-[#DDD0BC]">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              INTERNSHIP PROGRAM
            </span>

            <h1 className="font-display text-[34px] leading-[42px] md:text-[54px] md:leading-[62px] font-bold tracking-[-0.6px] text-[#2B1A12] text-balance">
              6-Month Hands-On{" "}
              <span className="text-[#A8692B]">Engineering</span> Internship
            </h1>

            <p className="text-base sm:text-lg leading-7 text-[#2B1A12]/85 max-w-xl text-pretty">
              Join an engineering cohort building production hardware
              prototypes, embedded firmware, and our voice-and-gesture AI
              platform alongside senior studio leads.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button href="#apply" variant="primary" size="lg">
                <span>Apply Now</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
              <Button
                href="/contact?topic=internship"
                variant="outline-dark"
                size="lg"
              >
                Ask a Question
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BrandVisualBlock
              icon={Users}
              label="6-Month Engineering Internship Cohort"
              offsetFrame
            />
          </div>
        </div>
      </section>

      {/* 2. Program Overview (Sand #EDE3D3) */}
      <section className="bg-[#EDE3D3] py-16 lg:py-22 border-b border-[#DDD0BC]">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <SectionHeading
            eyebrow="PROGRAM OVERVIEW"
            title="Built like a real"
            accentWord="engineering"
            subtitle="Students work in cross-disciplinary teams on real client engineering projects and core AI platform development—shipping tested hardware, clean repositories, and documented builds instead of toy exercises."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC] border-t border-[#DDD0BC] pt-8">
            {programPillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`py-5 md:py-2 flex items-start gap-3.5 ${
                    idx === 0
                      ? "md:pr-8"
                      : idx === 1
                        ? "md:px-8"
                        : "md:pl-8"
                  }`}
                >
                  <Icon
                    className="h-5 w-5 text-[#5C3A21] shrink-0 mt-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#2B1A12]">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#6B5848]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Rewards and Growth (Cream #F7F1E8) */}
      <section className="bg-[#F7F1E8] py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <SectionHeading
            eyebrow="INCENTIVES"
            title="Rewards and"
            accentWord="Growth"
            subtitle="Performance-driven recognition designed to reward shipping quality engineering work."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {rewards.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  variant="light"
                  className="flex flex-col gap-4 p-8"
                >
                  <Icon
                    className="h-6 w-6 text-[#5C3A21]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="font-heading text-xl font-semibold text-[#2B1A12]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-6 text-[#6B5848]">
                    {item.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Selection Process (Sand #EDE3D3) */}
      <section className="bg-[#EDE3D3] py-16 lg:py-22 border-y border-[#DDD0BC]">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <SectionHeading
            eyebrow="HOW TO JOIN"
            title="Selection"
            accentWord="Process"
            subtitle="Four focused stages designed to evaluate practical problem-solving rather than rote memorization."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {selectionSteps.map((item) => (
              <div key={item.step} className="flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <span className="font-display text-[36px] leading-[40px] font-semibold text-[#A8692B]">
                    {item.step}
                  </span>
                  <span
                    className="hidden lg:block h-px flex-1 bg-[#DDD0BC]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                  {item.title}
                </h3>
                <p className="text-sm leading-5 text-[#6B5848]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <InternshipsClient openings={openings} />
    </div>
  );
}
