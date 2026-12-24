import type { Metadata } from "next";
import { Compass, Cpu, PlayCircle, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getWorkshopContent } from "@/lib/supabase/public";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkshopsGalleryClient } from "@/components/sections/WorkshopsGalleryClient";
import { WorkshopBookingForm } from "@/components/forms/WorkshopBookingForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technical Workshops",
  description: siteConfig.workshopsCopy.metaDescription,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `Technical Workshops | ${siteConfig.name}`,
    description: siteConfig.workshopsCopy.metaDescription,
    url: "/workshops",
  },
};

const PROGRAM_ICONS = [PlayCircle, Cpu, Compass] as const;

export default async function WorkshopsPage() {
  const { photos, quotes } = await getWorkshopContent();
  const { workshopsCopy } = siteConfig;

  return (
    <div className="flex flex-col">
      <PageBanner
        label="WORKSHOPS"
        title={workshopsCopy.heroTitle}
        accentWord={workshopsCopy.heroAccent}
        intro={workshopsCopy.heroSubtitle}
      />

      {/* 1. Workshop Program Overview (Cream #F7F1E8 with 3-col divider row) */}
      <section className="bg-[#F7F1E8] pt-4 pb-8 lg:pt-6 lg:pb-10">
        <div className="mx-auto max-w-7xl px-6 space-y-6 lg:space-y-8">
          <SectionHeading
            eyebrow={workshopsCopy.programEyebrow}
            title={workshopsCopy.programHeadingLead}
            accentWord={workshopsCopy.programHeadingAccent}
            subtitle={workshopsCopy.programSubtitle}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD0BC] border-t border-[#DDD0BC] pt-6">
            {workshopsCopy.programItems.map((item, idx) => {
              const Icon = PROGRAM_ICONS[idx % PROGRAM_ICONS.length];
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
                    className="h-5 w-5 text-[#5C3A21] shrink-0 mt-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-heading text-lg font-semibold text-[#2B1A12]">
                      {item.title}
                    </h2>
                    <p className="text-base leading-6 text-[#6B5848]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Past Sessions Gallery & Feedback Quotes (shown only when content exists) */}
      {(photos.length > 0 || quotes.length > 0) && (
        <section className="bg-[#EDE3D3] py-8 lg:py-10 border-y border-[#DDD0BC]">
          <div className="mx-auto max-w-7xl px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <SectionHeading
                eyebrow="GALLERY & NOTES"
                title={workshopsCopy.pastSessionsHeadingLead}
                accentWord={workshopsCopy.pastSessionsHeadingAccent}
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
      <section className="bg-[#2B1A12] text-[#F7F1E8] py-8 lg:py-10">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {workshopsCopy.processSteps.map((step) => (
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
              <p className="text-base leading-6 text-[#F7F1E8]/80">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Centered Workshop Request Form Card (Sand #EDE3D3) */}
      <section id="book-workshop" className="bg-[#EDE3D3] py-8 lg:py-10">
        <div className="mx-auto max-w-3xl px-6 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              {workshopsCopy.bookingEyebrow}
            </span>
            <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-[#2B1A12]">
              {workshopsCopy.bookingHeadingLead}{" "}
              <span className="text-[#A8692B]">
                {workshopsCopy.bookingHeadingAccent}
              </span>
            </h2>
            <p className="text-base text-[#6B5848] max-w-xl mx-auto">
              {workshopsCopy.bookingSubtitle}
            </p>
          </div>

          <WorkshopBookingForm />
        </div>
      </section>
    </div>
  );
}
