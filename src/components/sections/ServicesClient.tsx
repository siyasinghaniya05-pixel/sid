"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DrawLine, Reveal } from "@/components/ui/MotionPrimitives";
import { useInViewOnce } from "@/lib/motion";
import { QuoteFormModal } from "@/components/forms/QuoteFormModal";
import { EarlyAccessModal } from "@/components/forms/EarlyAccessModal";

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

const customDeliverables = [
  {
    label: "Working Software Systems",
    detail: "Full-stack web apps, AI pipelines, dashboards, and APIs.",
  },
  {
    label: "Hardware & Embedded Units",
    detail: "PCB prototypes, STM32/ESP32 firmware, and sensor assemblies.",
  },
  {
    label: "CAD & Simulation Packages",
    detail: "Verified mechanical models, MATLAB/ANSYS runs, and build docs.",
  },
];

export function ServicesClient() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [earlyAccessOpen, setEarlyAccessOpen] = useState(false);
  const [pendingModal, setPendingModal] = useState<"quote" | "early" | null>(
    null
  );

  const {
    ref: processRef,
    inView: processInView,
    motionEnabled,
  } = useInViewOnce({ threshold: 0.15 });
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useEffect(() => {
    if (!motionEnabled) return;
    let rafId: number | null = null;

    const findCenterStep = () => {
      const targetY = window.innerHeight / 2;
      let bestIdx = 0;
      let bestDist = Infinity;

      stepRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveStepIdx(bestIdx);
      rafId = null;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(findCenterStep);
    };

    findCenterStep();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [motionEnabled]);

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
      <section
        id="custom-projects"
        className="bg-[#F7F1E8] pt-4 pb-8 lg:pt-6 lg:pb-10"
      >
        <div className="mx-auto max-w-7xl px-6 space-y-8 lg:space-y-10">
          <Reveal className="max-w-3xl flex flex-col gap-4">
            <SectionHeading
              eyebrow="CLIENT ENGAGEMENT"
              title="Custom Project"
              accentWord="Development"
              subtitle="Share your problem statement to commission working software, hardware, or prototypes."
            />

            <div className="flex flex-wrap gap-3 pt-1">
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

            <ul
              className="flex flex-col gap-2.5 pt-1"
              aria-label="Deliverable outputs"
            >
              {customDeliverables.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 text-[#5C3A21] shrink-0 mt-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-base leading-6 text-[#6B5848]">
                    <strong className="font-semibold text-[#2B1A12]">
                      {item.label}
                    </strong>{" "}
                    — {item.detail}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* 5-Step Horizontal Desktop / Vertical Mobile Process */}
          <div ref={processRef}>
            <Card variant="light" hover={false} className="p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-4">
                {buildProcessSteps.map((row, idx) => {
                  const isFocused = !motionEnabled || activeStepIdx === idx;
                  return (
                    <div
                      key={row.step}
                      ref={(el) => {
                        stepRefs.current[idx] = el;
                      }}
                    >
                      <Reveal
                        delay={idx * 150}
                        duration={420}
                        className="h-full"
                      >
                        <div
                          className={`relative flex lg:flex-col items-start gap-4 lg:gap-3 h-full rounded-[8px] border p-3.5 transition-all duration-300 ease-out ${
                            isFocused
                              ? "border-[#D9A05B] bg-[#FFFBF5] -translate-y-1 motion-reduce:translate-y-0 shadow-[0_6px_18px_rgba(43,26,18,0.08)]"
                              : "border-[#DDD0BC]/60 bg-[#F7F1E8]/55 opacity-80"
                          }`}
                        >
                          <div className="flex lg:w-full items-center gap-3">
                            <span
                              className={`font-display text-[32px] leading-[36px] font-semibold shrink-0 transition-colors duration-300 ${
                                isFocused
                                  ? "text-[#A8692B]"
                                  : "text-[#8C7D70]"
                              }`}
                            >
                              {row.step}
                            </span>
                            {idx < buildProcessSteps.length - 1 && (
                              <DrawLine
                                active={processInView}
                                delay={idx * 150 + 120}
                                duration={450}
                                colorClass="bg-[#D9A05B]"
                                className="hidden lg:block h-px flex-1"
                              />
                            )}
                          </div>
                          <div className="flex flex-col gap-1">
                            <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                              {row.title}
                            </h3>
                            <p className="text-base leading-6 text-[#6B5848]">
                              {row.desc}
                            </p>
                          </div>
                        </div>
                      </Reveal>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Flagship Product Teaser: EterNova Platform (Dark Espresso #2B1A12) */}
      <section
        id="eternova-platform"
        className="bg-[#2B1A12] text-[#F7F1E8] py-10 lg:py-14"
      >
        <div className="mx-auto max-w-4xl px-6 text-center flex flex-col items-center gap-6">
          <div className="inline-flex items-center gap-2 rounded-[4px] bg-[#D9A05B]/15 border border-[#D9A05B] px-3 py-1 text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{siteConfig.platform.tag}</span>
          </div>

          <h2 className="font-heading text-[30px] leading-[38px] md:text-[40px] md:leading-[48px] font-bold text-[#F7F1E8]">
            {siteConfig.platform.name}
          </h2>

          <p className="text-base sm:text-lg leading-7 text-[#F7F1E8]/85 max-w-xl">
            {siteConfig.platform.line}
          </p>

          <div className="pt-2">
            <Button
              type="button"
              variant="teal"
              size="lg"
              loading={pendingModal === "early"}
              onClick={() => openWithDelay("early")}
            >
              <span>{siteConfig.platform.ctaLabel}</span>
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
