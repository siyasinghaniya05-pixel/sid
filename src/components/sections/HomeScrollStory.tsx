"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useInViewOnce, useMotionPreferences } from "@/lib/motion";

const HomeScrollStoryDesktop = dynamic(
  () =>
    import("@/components/sections/HomeScrollStoryDesktop").then(
      (m) => m.HomeScrollStoryDesktop
    ),
  { ssr: false }
);

function subscribeMinMd(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getMinMdSnapshot() {
  return typeof window !== "undefined"
    ? window.matchMedia("(min-width: 768px)").matches
    : false;
}

export function HomeScrollStory() {
  const { eyebrow, title, accentWord, subtitle, stages } =
    siteConfig.scrollStory;
  const isTabletOrDesktop = useSyncExternalStore(
    subscribeMinMd,
    getMinMdSnapshot,
    () => false
  );
  const { motionEnabled, prefersReducedMotion } = useMotionPreferences();
  const { ref: mobileStackRef, inView: mobileStackInView } = useInViewOnce({
    threshold: 0.08,
  });

  // Under prefers-reduced-motion or low-end static mode: static 4-stage layout (no sticky height)
  if (!motionEnabled || prefersReducedMotion) {
    return (
      <section className="section">
        <div className="mx-auto max-w-7xl px-6 space-y-8">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            accentWord={accentWord}
            subtitle={subtitle}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {stages.map((stage) => (
              <div key={stage.id} className="card-border p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-semibold text-[#A8692B]">
                    {stage.num}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                    {stage.label}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                  {stage.title}
                </h3>
                <p className="text-sm leading-6 text-[#6B5848]">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Idea to Solution workflow"
      className="section md:h-[260vh] motion-reduce:!h-auto relative"
    >
      {/* Mobile / Phone (<768px): non-sticky vertical stack revealing stage by stage */}
      <div className="md:hidden mx-auto max-w-7xl px-6 space-y-6">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          accentWord={accentWord}
          subtitle={subtitle}
        />

        <div ref={mobileStackRef} className="space-y-4">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              style={
                motionEnabled && mobileStackInView
                  ? ({
                      "--rev-x": "0px",
                      "--rev-y": "12px",
                      animation: `reveal-slide 340ms cubic-bezier(0, 0, 0.2, 1) ${Math.min(idx * 80, 160)}ms both`,
                    } as React.CSSProperties)
                  : undefined
              }
              className="card-border p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-semibold text-[#A8692B]">
                  {stage.num}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                  {stage.label}
                </span>
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                {stage.title}
              </h3>
              <p className="text-sm leading-6 text-[#6B5848]">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop & Tablet (>=768px): code-split sticky showcase */}
      {isTabletOrDesktop && <HomeScrollStoryDesktop />}
    </section>
  );
}
