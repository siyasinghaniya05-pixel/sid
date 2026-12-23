"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { InternshipOpening } from "@/types/database";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InternshipApplicationForm } from "@/components/forms/InternshipApplicationForm";

export function InternshipsClient({
  openings,
}: {
  openings: InternshipOpening[];
}) {
  const [selectedOpening, setSelectedOpening] = useState("General Track");
  const openItems = openings.filter((o) => o.is_open);

  const handleSelectOpening = (title: string) => {
    setSelectedOpening(title);
    const el = document.getElementById("apply");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* 5. Current Openings (Cream #F7F1E8 full-width stacked Ivory rows) */}
      <section className="bg-[#F7F1E8] py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-6 space-y-10">
          <SectionHeading
            eyebrow="OPEN ROLES"
            title="Current"
            accentWord="Openings"
          />

          {openItems.length === 0 ? (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-8 text-center">
              <p className="text-base font-semibold text-[#2B1A12]">
                Applications are open. Fill the form below and we will contact
                you
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {openItems.map((opening) => (
                <div
                  key={opening.id}
                  className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] px-6 py-5 shadow-[0_2px_10px_rgba(43,26,18,0.04)] hover:border-[#A8692B] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-heading text-lg sm:text-xl font-semibold text-[#2B1A12]">
                      {opening.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6B5848]">
                      {opening.deadline
                        ? `Deadline: ${opening.deadline}`
                        : opening.duration}{" "}
                      · {opening.domain} · {opening.mode}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectOpening(opening.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5C3A21] hover:text-[#2B1A12] shrink-0 cursor-pointer"
                  >
                    <span>Apply for This Track</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Dark Espresso Centered Apply Card (Sand #EDE3D3 surround) */}
      <section id="apply" className="bg-[#EDE3D3] py-16 lg:py-24 border-t border-[#DDD0BC]">
        <div className="mx-auto max-w-3xl px-6">
          <div className="rounded-[10px] bg-[#2B1A12] p-7 sm:p-10 text-[#F7F1E8] shadow-[0_12px_32px_rgba(43,26,18,0.18)] border border-[#D9A05B]/30 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
                COHORT APPLICATION
              </span>
              <h2 className="font-heading text-[28px] leading-[36px] md:text-[34px] md:leading-[42px] font-bold text-[#F7F1E8]">
                Apply <span className="text-[#D9A05B]">Now</span>
              </h2>
              <p className="text-sm text-[#F7F1E8]/80">
                Complete your application below. Shortlisted candidates receive
                a short practical task by email.
              </p>
            </div>

            <InternshipApplicationForm
              selectedOpening={selectedOpening}
              openingTitles={openItems.map((o) => o.title)}
              darkCard
            />
          </div>
        </div>
      </section>
    </>
  );
}
