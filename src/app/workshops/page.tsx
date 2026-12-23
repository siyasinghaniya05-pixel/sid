import type { Metadata } from "next";
import { Compass, Cpu, PlayCircle, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getWorkshopContent } from "@/lib/supabase/public";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkshopsGalleryClient } from "@/components/sections/WorkshopsGalleryClient";
import { WorkshopBookingForm } from "@/components/forms/WorkshopBookingForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Technical Workshops",
  description: `Invite ${siteConfig.name} for free, practical engineering and AI workshops with live project demos and career guidance at your school or college.`,
  openGraph: {
    title: `Free Technical Workshops | ${siteConfig.name}`,
    description: `Free, practical workshops in schools and colleges with live project demos and engineering career guidance.`,
    url: "/workshops",
  },
};

const campusProgramItems = [
  {
    icon: PlayCircle,
    title: "Live Project Demos",
    desc: "Watch real embedded controllers, edge vision models, and CAD assemblies operate live in the classroom.",
  },
  {
    icon: Cpu,
    title: "Hands-on Practice",
    desc: "Students wire sensors, flash firmware, and test real telemetry pipelines during guided lab exercises.",
  },
  {
    icon: Compass,
    title: "Career Guidance",
    desc: "Clear roadmaps for capstone projects, R&D portfolios, and six-month engineering studio internships.",
  },
];

const workshopProcess = [
  {
    num: "01",
    title: "Request",
    desc: "Submit your college details, preferred dates, and expected student count below.",
  },
  {
    num: "02",
    title: "We confirm",
    desc: "Our academic coordinators lock the topic track, lab requirements, and mentor schedule.",
  },
  {
    num: "03",
    title: "Workshop day",
    desc: "Our engineers arrive on campus with live hardware kits for a full hands-on session.",
  },
];

export default async function WorkshopsPage() {
  const { photos, quotes } = await getWorkshopContent();

  return (
    <div className="flex flex-col">
      <PageHero
        eyebrow="WORKSHOPS"
        title="Free workshops for your"
        accentWord="college"
        subtitle="Practical, engineer-led campus sessions bringing real hardware prototypes and applied AI directly to your students."
      />

      {/* 1. Campus Program Overview (Cream #F7F1E8 with 3-col divider row) */}
      <section className="bg-[#F7F1E8] py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <SectionHeading
            eyebrow="CAMPUS PROGRAM"
            title="Practical"
            accentWord="learning on campus"
            subtitle="We conduct free, practical workshops in schools and colleges—bringing working hardware rigs, live codebases, and industry mentors directly to your lab."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC] border-t border-[#DDD0BC] pt-8">
            {campusProgramItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`py-6 md:py-2 flex items-start gap-3.5 ${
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
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-heading text-lg font-semibold text-[#2B1A12]">
                      {item.title}
                    </h2>
                    <p className="text-sm leading-5 text-[#6B5848]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Past Sessions Bento Gallery & Feedback Quotes (shown only when content exists) */}
      {(photos.length > 0 || quotes.length > 0) && (
        <section className="bg-[#EDE3D3] py-16 lg:py-22 border-y border-[#DDD0BC]">
          <div className="mx-auto max-w-7xl px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <SectionHeading
                eyebrow="GALLERY & NOTES"
                title="Past"
                accentWord="Sessions"
              />
              {photos.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5848]">
                  <Search
                    className="h-3.5 w-3.5 text-[#5C3A21]"
                    aria-hidden="true"
                  />
                  <span>Select any photo to open lightbox</span>
                </span>
              )}
            </div>

            <WorkshopsGalleryClient photos={photos} quotes={quotes} />
          </div>
        </section>
      )}

      {/* 3. Dark Espresso 3-Step Timeline */}
      <section className="bg-[#2B1A12] text-[#F7F1E8] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
          {workshopProcess.map((step) => (
            <div key={step.num} className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <span className="font-display text-[36px] leading-[40px] font-semibold text-[#D9A05B]">
                  {step.num}
                </span>
                <span
                  className="hidden md:block h-px flex-1 bg-[#F7F1E8]/20"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-heading text-xl font-semibold text-[#F7F1E8]">
                {step.title}
              </h3>
              <p className="text-sm leading-6 text-[#F7F1E8]/80">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Centered Campus Scheduling Form Card (Sand #EDE3D3) */}
      <section id="book-workshop" className="bg-[#EDE3D3] py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              CAMPUS SCHEDULING
            </span>
            <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-[#2B1A12]">
              Request a <span className="text-[#A8692B]">Workshop</span>
            </h2>
            <p className="text-sm sm:text-base text-[#6B5848] max-w-xl mx-auto">
              Zero fee for accredited schools and engineering colleges. Fill out
              your campus details to reserve a slot.
            </p>
          </div>

          <WorkshopBookingForm />
        </div>
      </section>
    </div>
  );
}
