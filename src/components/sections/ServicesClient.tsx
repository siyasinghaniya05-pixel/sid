"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DrawLine } from "@/components/ui/MotionPrimitives";
import { useInViewOnce } from "@/lib/motion";

const ProjectWorkbench = dynamic(
  () =>
    import("@/components/sections/ProjectWorkbench").then(
      (m) => m.ProjectWorkbench
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="w-full h-[200px] lg:h-auto lg:aspect-[460/320] rounded-[12px] border border-[#DDD0BC] bg-[#EDE3D3]/45"
      />
    ),
  }
);

const QuoteFormModal = dynamic(
  () =>
    import("@/components/forms/QuoteFormModal").then((m) => m.QuoteFormModal),
  { ssr: false }
);
const EarlyAccessModal = dynamic(
  () =>
    import("@/components/forms/EarlyAccessModal").then(
      (m) => m.EarlyAccessModal
    ),
  { ssr: false }
);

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
  const [activeDeliverableIdx, setActiveDeliverableIdx] = useState(0);
  const [isWorkbenchPaused, setIsWorkbenchPaused] = useState(false);

  const {
    ref: customSectionRef,
    inView: customSectionInView,
  } = useInViewOnce({ threshold: 0.12 });

  const {
    ref: processRef,
    inView: processInView,
    motionEnabled,
  } = useInViewOnce({ threshold: 0.15 });
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Cycle active deliverable sheet every 3s once in view (unless paused or reduced motion)
  useEffect(() => {
    if (!motionEnabled || !customSectionInView || isWorkbenchPaused) return;
    const timer = window.setInterval(() => {
      setActiveDeliverableIdx((prev) => (prev + 1) % customDeliverables.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [motionEnabled, customSectionInView, isWorkbenchPaused]);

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
      <section id="custom-projects" className="section-first">
        <div className="mx-auto max-w-7xl px-6 space-y-8 lg:space-y-10">
          <div
            ref={customSectionRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 lg:items-center"
          >
            {/* Block A: Eyebrow, Heading, Intro & CTA Buttons */}
            <div className="order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end flex flex-col gap-4">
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
            </div>

            {/* Block B: Three Deliverable Bullets (after visual on phone, before visual on tablet) */}
            <div className="order-3 md:order-2 lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
              <ul
                className="flex flex-col gap-2.5 pt-1"
                aria-label="Deliverable outputs"
              >
                {customDeliverables.map((item, idx) => {
                  const isActive =
                    motionEnabled && activeDeliverableIdx === idx;
                  return (
                    <li
                      key={item.label}
                      onMouseEnter={() => {
                        setIsWorkbenchPaused(true);
                        setActiveDeliverableIdx(idx);
                      }}
                      onMouseLeave={() => setIsWorkbenchPaused(false)}
                      onTouchStart={() => {
                        setIsWorkbenchPaused(true);
                        setActiveDeliverableIdx(idx);
                      }}
                      onTouchEnd={() => setIsWorkbenchPaused(false)}
                      onClick={() => setActiveDeliverableIdx(idx)}
                      className={`flex items-start gap-3 rounded-[6px] px-2 py-1 -mx-2 transition-colors duration-200 ${
                        isActive ? "bg-[#EDE3D3]/60" : ""
                      }`}
                    >
                      <CheckCircle2
                        className={`h-5 w-5 shrink-0 mt-1 transition-colors duration-200 ${
                          isActive ? "text-[#A8692B]" : "text-[#5C3A21]"
                        }`}
                        strokeWidth={isActive ? 2.1 : 1.75}
                        aria-hidden="true"
                      />
                      <span className="text-base leading-6 text-[#6B5848]">
                        <strong
                          className={`transition-colors duration-200 ${
                            isActive
                              ? "font-bold text-[#2B1A12]"
                              : "font-semibold text-[#2B1A12]/85"
                          }`}
                        >
                          {item.label}
                        </strong>{" "}
                        — {item.detail}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Block C: Project Workbench Visual
                Phone (<768px): compact 200px under buttons;
                Tablet (768px): 70% size under bullets;
                Desktop (1024px+): right column max-w 480px vertically centered */}
            <div
              data-workbench-wrapper
              className="order-2 md:order-3 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 flex justify-center lg:justify-end"
            >
              <div className="w-full md:w-[70%] md:max-w-[336px] lg:w-full lg:max-w-[460px]">
                <ProjectWorkbench
                  activeIndex={activeDeliverableIdx}
                  onSelectSheet={setActiveDeliverableIdx}
                  onPauseChange={setIsWorkbenchPaused}
                />
              </div>
            </div>
          </div>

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
                      <div
                        style={
                          motionEnabled && processInView
                            ? ({
                                "--rev-x": "0px",
                                "--rev-y": "12px",
                                animation: `reveal-slide 420ms cubic-bezier(0, 0, 0.2, 1) ${idx * 150}ms both`,
                              } as React.CSSProperties)
                            : undefined
                        }
                        className="h-full"
                      >
                        <div
                          className={`relative flex lg:flex-col items-start gap-4 lg:gap-3 h-full rounded-[8px] border p-3.5 transition-all duration-300 ease-out ${
                            isFocused
                              ? "border-[#D9A05B] bg-[#FFFBF5] -translate-y-1 motion-reduce:translate-y-0 shadow-[0_6px_18px_rgba(43,26,18,0.08)]"
                              : "border-[#DDD0BC] bg-[#F7F1E8]/90"
                          }`}
                        >
                          <div className="flex lg:w-full items-center gap-3">
                            <span
                              className={`font-display text-[32px] leading-[36px] font-semibold shrink-0 transition-colors duration-300 ${
                                isFocused
                                  ? "text-[#A8692B]"
                                  : "text-[#6B5848]"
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
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Flagship Product Teaser: EterNova Platform (Dark Espresso #2B1A12) */}
      <section id="eternova-platform" className="section-dark">
        <div className="mx-auto max-w-4xl px-6 text-center flex flex-col items-center gap-6">
          <div className="inline-flex items-center gap-2 rounded-[4px] bg-[#D9A05B]/15 border border-[#D9A05B] px-3 py-1 text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{siteConfig.platform.tag}</span>
          </div>

          <h2 className="font-heading text-[30px] leading-[38px] md:text-[40px] md:leading-[48px] font-bold text-[#F7F1E8]">
            {siteConfig.platform.name}
          </h2>
          <span
            className="heading-rule mx-auto !bg-[#D9A05B]"
            aria-hidden="true"
          />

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

      {/* Modals (lazy-loaded on demand) */}
      {quoteOpen && (
        <QuoteFormModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
      )}
      {earlyAccessOpen && (
        <EarlyAccessModal
          open={earlyAccessOpen}
          onClose={() => setEarlyAccessOpen(false)}
        />
      )}
    </>
  );
}
