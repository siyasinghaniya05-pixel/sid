"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  Activity,
  ArrowRight,
  Box,
  BrainCircuit,
  CircuitBoard,
  Code2,
  Cpu,
  FlaskConical,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Marquee, Spotlight } from "@/components/ui/MotionPrimitives";
import { useInViewOnce, useMotionPreferences } from "@/lib/motion";

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  "ai-ml": BrainCircuit,
  "cad-3d": Box,
  simulation: Activity,
  embedded: Cpu,
  electronics: CircuitBoard,
  software: Code2,
  chemical: FlaskConical,
};

const DOMAIN_ICON_COLOR: Record<string, string> = {
  "ai-ml": "text-[#7A4A5E]",
  "cad-3d": "text-[#B5562F]",
  simulation: "text-[#B9803F]",
  embedded: "text-[#3F6670]",
  electronics: "text-[#6B7A3A]",
  software: "text-[#5C3A21]",
  chemical: "text-[#8A6A52]",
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

export function DomainExplorer() {
  const domains = siteConfig.domains;
  const [activeIdx, setActiveIdx] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { ref: gridRef, inView } = useInViewOnce({ threshold: 0.08 });
  const { motionEnabled, isPhone, isFinePointer } = useMotionPreferences();
  const useSpot = motionEnabled && !isPhone && isFinePointer;

  const activeDomain = domains[activeIdx] ?? domains[0];
  const branchParam =
    siteConfig.domainExplorer.branchMap[activeDomain.id] ?? null;
  const projectsHref = branchParam
    ? `/projects?branch=${encodeURIComponent(branchParam)}`
    : "/projects";

  const handleTileKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % domains.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + domains.length) % domains.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = domains.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIdx(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const renderDetailContent = (domain: (typeof domains)[number]) => {
    const mappedBranch = siteConfig.domainExplorer.branchMap[domain.id] ?? null;
    const href = mappedBranch
      ? `/projects?branch=${encodeURIComponent(mappedBranch)}`
      : "/projects";

    return (
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              DOMAIN OVERVIEW
            </p>
            <h3 className="font-heading text-xl font-bold text-[#2B1A12] mt-0.5">
              {domain.name}
            </h3>
          </div>
          <p className="text-sm sm:text-base text-[#6B5848] max-w-xl">
            {domain.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {domain.tools.map((tool) => (
            <span key={tool} className="domain-chip px-2.5 py-1 text-xs">
              {tool}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button href={href} variant="primary" size="md">
            <span>View related projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            href="/contact?topic=custom-project"
            variant="outline-dark"
            size="md"
          >
            <span>Build a Project</span>
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Continuous plain-text tool-chip marquee */}
      <Marquee items={MARQUEE_TOOLS} desktopSeconds={40} mobileSeconds={30} />

      <div ref={gridRef} className="space-y-5">
        <div
          role={isPhone ? undefined : "tablist"}
          aria-label={isPhone ? undefined : "Engineering domains explorer"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5"
        >
          {domains.map((domain, index) => {
            const Icon = DOMAIN_ICONS[domain.id] ?? Box;
            const iconAccent =
              DOMAIN_ICON_COLOR[domain.id] ?? "text-[#A8692B]";
            const isActive = activeIdx === index;
            const isLastFullSpan = domains.length === 7 && index === 6;

            const tileButton = (
              <button
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role={isPhone ? undefined : "tab"}
                id={`domain-tab-${domain.id}`}
                aria-selected={isPhone ? undefined : isActive}
                aria-expanded={isPhone ? isActive : undefined}
                aria-controls={`domain-panel-${domain.id}`}
                onClick={() => setActiveIdx(index)}
                onKeyDown={(e) => handleTileKeyDown(e, index)}
                className={`group/tile w-full min-h-[76px] rounded-[12px] border bg-[#FFFBF5] p-5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] flex items-center justify-between gap-4 ${
                  isActive
                    ? "border-[#B9803F] bg-[#FFFBF5]"
                    : "border-[#DDD0BC] hover:border-[#B9803F]"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon
                    key={isActive ? `${domain.id}-active` : domain.id}
                    className={`h-6 w-6 shrink-0 transition-colors duration-200 ${
                      isActive ? iconAccent : "text-[#5C3A21]"
                    } ${
                      motionEnabled && (inView || isActive)
                        ? "domain-icon-draw"
                        : ""
                    }`}
                    style={
                      motionEnabled && inView
                        ? ({
                            "--icon-delay": isActive
                              ? "0ms"
                              : `${index * 80}ms`,
                          } as React.CSSProperties)
                        : undefined
                    }
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block font-heading text-base sm:text-lg font-semibold text-[#2B1A12]">
                      {domain.name}
                    </span>
                    <span className="block truncate text-sm text-[#6B5848]">
                      {domain.summary}
                    </span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                    isActive ? "bg-[#B9803F]" : "bg-[#DDD0BC]"
                  }`}
                />
              </button>
            );

            return (
              <div
                key={domain.id}
                role={isPhone ? undefined : "presentation"}
                className={
                  isLastFullSpan ? "md:col-span-2 lg:col-span-3" : undefined
                }
              >
                {useSpot ? (
                  <Spotlight className="rounded-[12px]">
                    {tileButton}
                  </Spotlight>
                ) : (
                  tileButton
                )}

                {/* Phone accordion panel directly under active tapped tile */}
                {isPhone && (
                  <div
                    id={`domain-panel-${domain.id}`}
                    role="region"
                    aria-labelledby={`domain-tab-${domain.id}`}
                    className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isActive
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      {isActive && (
                        <div className="mt-2 card-border border-[#B9803F] p-5">
                          {renderDetailContent(domain)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop shared detail panel */}
        {!isPhone && (
          <div
            id={`domain-panel-${activeDomain.id}`}
            role="tabpanel"
            aria-labelledby={`domain-tab-${activeDomain.id}`}
            className="hidden md:block card-border border-[#B9803F] p-6"
          >
            <div
              key={activeDomain.id}
              className={motionEnabled ? "word-enter" : undefined}
            >
              <div className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                      DOMAIN OVERVIEW
                    </p>
                    <h3 className="font-heading text-xl font-bold text-[#2B1A12] mt-0.5">
                      {activeDomain.name}
                    </h3>
                  </div>
                  <p className="text-base text-[#6B5848] max-w-xl">
                    {activeDomain.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {activeDomain.tools.map((tool) => (
                    <span
                      key={tool}
                      className="domain-chip px-2.5 py-1 text-xs"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button href={projectsHref} variant="primary" size="md">
                    <span>View related projects</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    href="/contact?topic=custom-project"
                    variant="outline-dark"
                    size="md"
                  >
                    <span>Build a Project</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
