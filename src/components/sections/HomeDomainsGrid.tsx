"use client";

import { useState } from "react";
import {
  Activity,
  Box,
  BrainCircuit,
  CircuitBoard,
  Code2,
  Cpu,
  FlaskConical,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Marquee, Spotlight } from "@/components/ui/MotionPrimitives";
import { useInViewOnce } from "@/lib/motion";

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  "ai-ml": BrainCircuit,
  "cad-3d": Box,
  simulation: Activity,
  embedded: Cpu,
  electronics: CircuitBoard,
  software: Code2,
  chemical: FlaskConical,
};

const DOMAIN_HOVER_TEXT: Record<string, string> = {
  "ai-ml": "group-hover/tile:text-[#7A4A5E]",
  "cad-3d": "group-hover/tile:text-[#B5562F]",
  simulation: "group-hover/tile:text-[#B9803F]",
  embedded: "group-hover/tile:text-[#3F6670]",
  electronics: "group-hover/tile:text-[#6B7A3A]",
  software: "group-hover/tile:text-[#5C3A21]",
  chemical: "group-hover/tile:text-[#8A6A52]",
};

const MARQUEE_TOOLS: string[] = Array.from(
  new Set(
    siteConfig.domains.flatMap((d) =>
      d.tools.flatMap((t) =>
        t === "MATLAB/Simulink" ? ["MATLAB", "Simulink"] : [t]
      )
    )
  )
);

const VISIBLE_CHIPS_COUNT = 3;

export function HomeDomainsGrid() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { ref: gridRef, inView, motionEnabled } = useInViewOnce({
    threshold: 0.08,
  });

  const toggleDomain = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Item 4: Slow continuous plain-text tool-chip marquee */}
      <Marquee items={MARQUEE_TOOLS} desktopSeconds={40} mobileSeconds={30} />

      <div
        ref={gridRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {siteConfig.domains.map((domain, index) => {
          const Icon = DOMAIN_ICONS[domain.id] ?? Box;
          const hoverIconClass =
            DOMAIN_HOVER_TEXT[domain.id] ?? "group-hover/tile:text-[#A8692B]";
          const isExpanded = Boolean(expanded[domain.id]);
          const hasMore = domain.tools.length > VISIBLE_CHIPS_COUNT;
          const visibleTools = isExpanded
            ? domain.tools
            : domain.tools.slice(0, VISIBLE_CHIPS_COUNT);
          const isLastFullSpan =
            siteConfig.domains.length === 7 && index === 6;

          return (
            <div
              key={domain.id}
              style={
                motionEnabled && inView
                  ? ({
                      "--rev-x": "0px",
                      "--rev-y": "12px",
                      animation: `reveal-slide 380ms cubic-bezier(0, 0, 0.2, 1) ${Math.min(index * 80, 240)}ms both`,
                    } as React.CSSProperties)
                  : undefined
              }
              className={
                isLastFullSpan ? "md:col-span-2 lg:col-span-3" : undefined
              }
            >
              <Spotlight className="h-full rounded-[10px]">
                <div className="group/tile relative overflow-hidden h-full rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 shadow-[0_2px_10px_rgba(43,26,18,0.04)] hover:border-[#A8692B] hover:-translate-y-1 motion-reduce:hover:translate-y-0 transition-all duration-200 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <Icon
                      className={`h-6 w-6 text-[#5C3A21] shrink-0 mt-0.5 transition-colors duration-200 ${hoverIconClass} ${
                        motionEnabled && inView ? "domain-icon-draw" : ""
                      }`}
                      style={
                        motionEnabled && inView
                          ? ({
                              "--icon-delay": `${index * 100}ms`,
                            } as React.CSSProperties)
                          : undefined
                      }
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <h3 className="font-heading text-lg font-semibold text-[#2B1A12]">
                        {domain.name}
                      </h3>
                      <p className="text-base leading-6 text-[#6B5848]">
                        {domain.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {visibleTools.map((tool) => (
                      <span key={tool} className="domain-chip">
                        {tool}
                      </span>
                    ))}

                    {hasMore && (
                      <button
                        type="button"
                        onClick={() => toggleDomain(domain.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex min-h-[44px] items-center rounded-[4px] border border-[#D9A05B] bg-[#EDE3D3] px-3 py-1.5 text-xs font-semibold text-[#5C3A21] hover:bg-[#D9A05B]/25 transition-colors cursor-pointer"
                      >
                        {isExpanded
                          ? "Show less"
                          : `+${domain.tools.length - VISIBLE_CHIPS_COUNT} more`}
                      </button>
                    )}
                  </div>

                  {motionEnabled && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#A8692B] transition-transform duration-[250ms] ease-out group-hover/tile:scale-x-100"
                    />
                  )}
                </div>
              </Spotlight>
            </div>
          );
        })}
      </div>
    </div>
  );
}
