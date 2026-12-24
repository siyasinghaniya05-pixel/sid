"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { QuoteFormModal } from "@/components/forms/QuoteFormModal";
import { EarlyAccessModal } from "@/components/forms/EarlyAccessModal";

const customDeliverables = [
  {
    label: "Software",
    detail: "Applied AI tools, backends, and control dashboards",
  },
  {
    label: "Hardware",
    detail: "Circuit assemblies, sensor integration, and embedded controllers",
  },
  {
    label: "Prototypes",
    detail: "Tested mechanical enclosures and integrated working units",
  },
];

const buildProcessSteps = [
  {
    step: "01",
    title: "Build a Project",
    desc: "Submit your details and problem statement.",
  },
  {
    step: "02",
    title: "Connect",
    desc: "We reach out for a call or Zoom meeting.",
  },
  {
    step: "03",
    title: "Discuss",
    desc: "Requirements are discussed over the call or meeting.",
  },
  {
    step: "04",
    title: "Timeline",
    desc: "You are given a delivery time limit.",
  },
  {
    step: "05",
    title: "Handover",
    desc: "The finished project is handed over.",
  },
];

export function ServicesClient() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [earlyAccessOpen, setEarlyAccessOpen] = useState(false);
  const [pendingModal, setPendingModal] = useState<"quote" | "early" | null>(
    null
  );

  const openWithDelay = (which: "quote" | "early") => {
    if (pendingModal) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      if (which === "quote") setQuoteOpen(true);
      else setEarlyAccessOpen(true);
      return;
    }
    setPendingModal(which);
    window.setTimeout(() => {
      setPendingModal(null);
      if (which === "quote") setQuoteOpen(true);
      else setEarlyAccessOpen(true);
    }, 280);
  };

  return (
    <>
      {/* 1. Custom Project Development + 5-Step Process (Cream #F7F1E8) */}
      <section id="custom-projects" className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 space-y-14">
          <FadeIn className="max-w-3xl flex flex-col gap-6">
            <SectionHeading
              eyebrow="CLIENT ENGAGEMENT"
              title="Custom Project"
              accentWord="Development"
              subtitle="Share your problem statement and hire us to build working software, hardware, or prototypes tailored to your requirements."
            />

            <ul
              className="flex flex-col gap-3.5 pt-1"
              aria-label="Deliverable outputs"
            >
              {customDeliverables.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 text-[#5C3A21] shrink-0 mt-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-5 text-[#6B5848]">
                    <strong className="text-[15px] font-semibold text-[#2B1A12]">
                      {item.label}
                    </strong>{" "}
                    — {item.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={pendingModal === "quote"}
                onClick={() => openWithDelay("quote")}
              >
                <span>Build a Project</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
              <Button href="/projects" variant="outline-dark" size="lg">
                <span>Browse Ready Projects</span>
              </Button>
            </div>
          </FadeIn>

          {/* 5-Step Horizontal Desktop / Vertical Mobile Process */}
          <FadeIn delay={0.08}>
            <Card variant="light" hover={false} className="p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-5">
                {buildProcessSteps.map((row, idx) => (
                  <div
                    key={row.step}
                    className="relative flex lg:flex-col items-start gap-4 lg:gap-3"
                  >
                    <div className="flex lg:w-full items-center gap-3">
                      <span className="font-display text-[32px] leading-[36px] font-semibold text-[#A8692B] shrink-0">
                        {row.step}
                      </span>
                      {idx < buildProcessSteps.length - 1 && (
                        <span
                          className="hidden lg:block h-px flex-1 bg-[#DDD0BC]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                        {row.title}
                      </h3>
                      <p className="text-sm leading-5 text-[#6B5848]">
                        {row.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </FadeIn>
        </div>
      </section>

      {/* 2. Flagship Product Teaser: Eternal Platform (Dark Espresso #2B1A12) */}
      <section
        id="eternal-platform"
        className="bg-[#2B1A12] text-[#F7F1E8] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-4xl px-6 text-center flex flex-col items-center gap-6">
          <div className="inline-flex items-center gap-2 rounded-[4px] bg-[#D9A05B]/15 border border-[#D9A05B] px-3 py-1 text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{siteConfig.eternalPlatform.tag}</span>
          </div>

          <h2 className="font-heading text-[30px] leading-[38px] md:text-[40px] md:leading-[48px] font-bold text-[#F7F1E8]">
            {siteConfig.eternalPlatform.name}
          </h2>

          <p className="text-base sm:text-lg leading-7 text-[#F7F1E8]/85 max-w-xl">
            {siteConfig.eternalPlatform.line}
          </p>

          <div className="pt-2">
            <Button
              type="button"
              variant="teal"
              size="lg"
              loading={pendingModal === "early"}
              onClick={() => openWithDelay("early")}
            >
              <span>{siteConfig.eternalPlatform.ctaLabel}</span>
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Modals */}
      <QuoteFormModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
      <EarlyAccessModal
        open={earlyAccessOpen}
        onClose={() => setEarlyAccessOpen(false)}
      />
    </>
  );
}
