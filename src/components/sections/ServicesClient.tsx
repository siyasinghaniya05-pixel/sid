"use client";

import { useState } from "react";
import { ArrowRight, Box, CheckCircle2, Hand, Mic } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { QuoteFormModal } from "@/components/forms/QuoteFormModal";
import { EarlyAccessModal } from "@/components/forms/EarlyAccessModal";

const customDeliverables = [
  {
    label: "Software",
    detail: "Edge AI models, telemetry backends, and control dashboards",
  },
  {
    label: "Hardware",
    detail: "Multi-layer PCBs, sensor arrays, and embedded controllers",
  },
  {
    label: "Prototypes",
    detail: "Bench-tested CAD enclosures and integrated field units",
  },
];

const platformCapabilities = [
  {
    icon: Mic,
    title: "Voice commands",
    text: "Adjust tolerances, isolate sub-assemblies, and trigger simulation runs hands-free.",
  },
  {
    icon: Hand,
    title: "Hand gestures",
    text: "Orbit, explode, and inspect 3D CAD models in real time using spatial hand tracking.",
  },
  {
    icon: Box,
    title: "Design and simulate",
    text: "Connect geometric edits directly to thermal, structural, and circuit simulation loops.",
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
      {/* 1. Custom Project Development (Cream #F7F1E8) */}
      <section id="custom-projects" className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <FadeIn className="lg:col-span-6 flex flex-col gap-6">
            <SectionHeading
              eyebrow="CLIENT ENGAGEMENT"
              title="Custom Project"
              accentWord="Development"
              subtitle="Share your engineering problem statement, operating constraints, and target milestones. Our team architects, fabricates, and validates working software, custom hardware, or production-ready prototypes tailored to your specification."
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
                <span>Request a Quote</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
              <Button href="/projects" variant="outline-dark" size="lg">
                <span>Browse Ready Projects</span>
              </Button>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6">
            <Card
              variant="light"
              hover={false}
              className="p-8 lg:p-10 flex flex-col divide-y divide-[#DDD0BC]"
            >
              {[
                {
                  step: "01",
                  title: "Share problem",
                  desc: "Send us your technical brief, target environment, and timeline requirements for an initial architecture review.",
                },
                {
                  step: "02",
                  title: "We build",
                  desc: "Our hardware and AI engineers execute weekly design sprints with schematic checkpoints and bench validation.",
                },
                {
                  step: "03",
                  title: "You receive",
                  desc: "Take delivery of tested hardware, source code, CAD files, and complete engineering documentation.",
                },
              ].map((row, idx) => (
                <div
                  key={row.step}
                  className={`flex items-start gap-5 ${
                    idx === 0 ? "pb-6" : idx === 1 ? "py-6" : "pt-6"
                  }`}
                >
                  <span className="font-display text-[28px] leading-[36px] font-semibold text-[#A8692B] shrink-0">
                    {row.step}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-heading text-[20px] leading-[28px] font-semibold text-[#2B1A12]">
                      {row.title}
                    </h3>
                    <p className="text-sm leading-5 text-[#2B1A12]/85">
                      {row.desc}
                    </p>
                  </div>
                </div>
              ))}
            </Card>
          </FadeIn>
        </div>
      </section>

      {/* 2. Flagship Product: AI Engineering Platform (Dark Espresso #2B1A12) */}
      <section
        id="ai-platform"
        className="bg-[#2B1A12] text-[#F7F1E8] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <FadeIn className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold text-[#F7F1E8]">
                AI Engineering <span className="text-[#D9A05B]">Platform</span>
              </h2>
              <span className="rounded-[4px] bg-[#D9A05B]/15 border border-[#D9A05B] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
                Upcoming
              </span>
            </div>

            <p className="text-base leading-6 text-[#F7F1E8]/85 max-w-xl text-pretty">
              Natural voice and hand-gesture control built for engineering
              design and simulation—letting engineers manipulate 3D assemblies,
              query nets, and run parameter sweeps without breaking focus.
            </p>

            <div className="flex flex-col gap-4 pt-1 border-t border-[#F7F1E8]/15">
              {platformCapabilities.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="pt-4 flex items-start gap-3.5"
                  >
                    <Icon
                      className="h-[22px] w-[22px] text-[#D9A05B] shrink-0 mt-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[15px] font-semibold text-[#F7F1E8]">
                        {cap.title}
                      </span>
                      <span className="text-sm leading-5 text-[#F7F1E8]/80">
                        {cap.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="teal"
                size="lg"
                loading={pendingModal === "early"}
                onClick={() => openWithDelay("early")}
              >
                <span>Early Access / Updates</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6">
            <BrandVisualBlock
              icon={Hand}
              label="Voice & Hand-Gesture CAD & Simulation"
              theme="dark"
            />
          </FadeIn>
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
