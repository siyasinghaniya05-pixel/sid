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

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  "ai-ml": BrainCircuit,
  "cad-3d": Box,
  simulation: Activity,
  embedded: Cpu,
  electronics: CircuitBoard,
  software: Code2,
  chemical: FlaskConical,
};

const VISIBLE_CHIPS_COUNT = 3;

export function HomeDomainsGrid() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleDomain = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {siteConfig.domains.map((domain, index) => {
        const Icon = DOMAIN_ICONS[domain.id] ?? Box;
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
            className={`rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 shadow-[0_2px_10px_rgba(43,26,18,0.04)] flex flex-col justify-between gap-4 ${
              isLastFullSpan ? "md:col-span-2 lg:col-span-3" : ""
            }`}
          >
            <div className="flex items-start gap-3.5">
              <Icon
                className="h-6 w-6 text-[#5C3A21] shrink-0 mt-0.5"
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
                <span
                  key={tool}
                  className="inline-flex items-center rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-2 py-0.5 text-[11px] font-medium text-[#2B1A12]"
                >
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
          </div>
        );
      })}
    </div>
  );
}
