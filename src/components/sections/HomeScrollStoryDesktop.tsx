"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Sticky 3-screen desktop scroll progression for Idea -> Design -> Build -> Deliver.
 * Lazy-loaded only on >= 768px so mobile phones avoid downloading or hydrating it.
 */
export function HomeScrollStoryDesktop() {
  const { eyebrow, title, accentWord, subtitle, stages } =
    siteConfig.scrollStory;
  const stickyRef = useRef<HTMLDivElement>(null);
  const [scrollStage, setScrollStage] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;

    const updateFromScroll = () => {
      rafId = null;
      const sec = stickyRef.current?.closest("section");
      if (!sec) return;

      const rect = sec.getBoundingClientRect();
      const scrollable = sec.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(raw);
      const nextStage = Math.min(
        stages.length - 1,
        Math.floor(raw * stages.length)
      );
      setScrollStage(nextStage);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [stages.length]);

  const currentStage = stages[scrollStage] ?? stages[0];

  return (
    <div
      ref={stickyRef}
      className="hidden md:block sticky top-20 mx-auto max-w-7xl px-6 py-4"
    >
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            accentWord={accentWord}
            subtitle={subtitle}
          />

          <div className="w-full max-w-xs space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              <span>STAGE {currentStage.num}</span>
              <span>{currentStage.label}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DDD0BC]">
              <div
                style={{
                  transform: `scaleX(${Math.max(0.08, progress)})`,
                }}
                className="h-full w-full origin-left rounded-full bg-[#B9803F] transition-transform duration-150 ease-out"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8 items-center card-border p-8">
          <div className="col-span-6 space-y-2.5">
            {stages.map((stage, idx) => {
              const isActive = idx === scrollStage;
              const isReached = idx <= scrollStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setScrollStage(idx);
                    setProgress((idx + 0.5) / stages.length);
                  }}
                  className={`w-full rounded-[10px] border px-4 py-3 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] ${
                    isActive
                      ? "border-[#B9803F] bg-[#F7F1E8]"
                      : "border-[#DDD0BC] bg-[#FFFBF5] hover:border-[#B9803F]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-display text-xl font-semibold ${
                          isReached ? "text-[#A8692B]" : "text-[#6B5848]"
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span className="font-heading text-base font-semibold text-[#2B1A12]">
                        {stage.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                      {stage.label}
                    </span>
                  </div>
                  {isActive && (
                    <p className="mt-2 text-sm leading-6 text-[#6B5848] pl-9">
                      {stage.description}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="col-span-6">
            <div className="rounded-[12px] border border-[#DDD0BC] bg-[#F7F1E8] p-6">
              <svg
                viewBox="0 0 420 260"
                fill="none"
                role="img"
                aria-label="Illustration: blueprint progression from Idea through Design, Build, and Deliver"
                className="w-full h-auto"
              >
                <g aria-hidden="true">
                  <path
                    d="M52 130 H368"
                    stroke="#DDD0BC"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  <path
                    d="M52 130 H368"
                    stroke="#B9803F"
                    strokeWidth="2"
                    strokeDasharray="316"
                    strokeDashoffset={Math.round(
                      316 - (scrollStage / (stages.length - 1)) * 316
                    )}
                    style={{
                      transition: "stroke-dashoffset 320ms ease-out",
                    }}
                  />

                  <g>
                    <circle
                      cx="52"
                      cy="130"
                      r="30"
                      fill="#FFFBF5"
                      stroke={scrollStage >= 0 ? "#B9803F" : "#DDD0BC"}
                      strokeWidth={scrollStage === 0 ? "2" : "1.5"}
                    />
                    <path
                      d="M52 117a7 7 0 0 0-4.2 12.6c.8.7 1.2 1.6 1.4 2.6h5.6c.2-1 .6-1.9 1.4-2.6A7 7 0 0 0 52 117Zm-2.5 19h5"
                      stroke="#5C3A21"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="68"
                      strokeDashoffset={scrollStage >= 0 ? 0 : 68}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <text x="52" y="180" textAnchor="middle" fill="#824B18" fontSize="11" fontWeight="600">
                      IDEA
                    </text>
                  </g>

                  <g>
                    <circle
                      cx="157"
                      cy="130"
                      r="30"
                      fill="#FFFBF5"
                      stroke={scrollStage >= 1 ? "#B9803F" : "#DDD0BC"}
                      strokeWidth={scrollStage === 1 ? "2" : "1.5"}
                    />
                    <path
                      d="M157 115 L170 122 V137 L157 144 L144 137 V122 Z M157 130 V144 M157 130 L170 122 M157 130 L144 122"
                      stroke="#5C3A21"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      strokeDasharray="130"
                      strokeDashoffset={scrollStage >= 1 ? 0 : 130}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <text x="157" y="180" textAnchor="middle" fill="#824B18" fontSize="11" fontWeight="600">
                      DESIGN
                    </text>
                  </g>

                  <g>
                    <circle
                      cx="262"
                      cy="130"
                      r="30"
                      fill="#FFFBF5"
                      stroke={scrollStage >= 2 ? "#B9803F" : "#DDD0BC"}
                      strokeWidth={scrollStage === 2 ? "2" : "1.5"}
                    />
                    <rect
                      x="251"
                      y="119"
                      width="22"
                      height="22"
                      rx="3"
                      stroke="#5C3A21"
                      strokeWidth="1.5"
                      strokeDasharray="90"
                      strokeDashoffset={scrollStage >= 2 ? 0 : 90}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <path
                      d="M244 126H251 M244 134H251 M273 126H280 M273 134H280"
                      stroke="#B9803F"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="30"
                      strokeDashoffset={scrollStage >= 2 ? 0 : 30}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <text x="262" y="180" textAnchor="middle" fill="#824B18" fontSize="11" fontWeight="600">
                      BUILD
                    </text>
                  </g>

                  <g>
                    <circle
                      cx="368"
                      cy="130"
                      r="30"
                      fill="#FFFBF5"
                      stroke={scrollStage >= 3 ? "#B9803F" : "#DDD0BC"}
                      strokeWidth={scrollStage === 3 ? "2" : "1.5"}
                    />
                    <path
                      d="M357 131 L364.5 138.5 L379 122"
                      stroke="#5C3A21"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="38"
                      strokeDashoffset={scrollStage >= 3 ? 0 : 38}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <text x="368" y="180" textAnchor="middle" fill="#824B18" fontSize="11" fontWeight="600">
                      DELIVER
                    </text>
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
