"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { useMotionPreferences } from "@/lib/motion";

export function PathSelector() {
  const { items, heading, eyebrow } = siteConfig.pathSelector;
  const { motionEnabled } = useMotionPreferences();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeItem = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="border-t border-[#DDD0BC] py-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
            {eyebrow}
          </span>
          <h2 className="font-heading text-base sm:text-lg font-semibold text-[#2B1A12]">
            {heading}
          </h2>
        </div>
      </div>

      <div
        role="group"
        aria-label={heading}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {items.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                setSelectedId((prev) => (prev === item.id ? null : item.id))
              }
              className={`group flex min-h-[48px] items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] ${
                motionEnabled
                  ? "hover:-translate-y-0.5 active:scale-[0.98]"
                  : ""
              } ${
                isSelected
                  ? "border-[#B9803F] bg-[#FFFBF5] text-[#2B1A12]"
                  : "border-[#DDD0BC] bg-[#FFFBF5]/75 text-[#2B1A12] hover:border-[#B9803F] hover:bg-[#FFFBF5]"
              }`}
            >
              <span className="text-sm font-semibold leading-5">
                {item.label}
              </span>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? "border-[#B9803F] bg-[#EDE3D3]"
                    : "border-[#DDD0BC] bg-[#F7F1E8]"
                }`}
                aria-hidden="true"
              >
                {isSelected && (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                    <path
                      d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
                      stroke="#5C3A21"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={motionEnabled ? "bp11-draw" : undefined}
                      style={
                        motionEnabled
                          ? ({
                              "--dash-len": 20,
                              "--draw-dur": "240ms",
                              "--draw-delay": "0ms",
                            } as React.CSSProperties)
                          : undefined
                      }
                    />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          activeItem ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          {activeItem && (
            <div
              key={activeItem.id}
              className={`mt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[12px] border border-[#B9803F]/60 bg-[#FFFBF5] px-5 py-4 ${
                motionEnabled ? "word-enter" : ""
              }`}
            >
              <p className="text-sm sm:text-base text-[#2B1A12]/85 max-w-2xl">
                {activeItem.description}
              </p>
              <Button
                href={activeItem.href}
                variant="primary"
                size="md"
                className="shrink-0"
              >
                <span>{activeItem.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
