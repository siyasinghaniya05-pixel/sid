"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Box,
  BrainCircuit,
  CircuitBoard,
  Code2,
  Cpu,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { DrawLine } from "@/components/ui/MotionPrimitives";
import { HeroBlueprintSvg } from "@/components/sections/HeroBlueprintSvg";
import { useMotionPreferences } from "@/lib/motion";

const HERO_DOMAIN_ICONS: Record<string, LucideIcon> = {
  "ai-ml": BrainCircuit,
  "cad-3d": Box,
  simulation: Activity,
  embedded: Cpu,
  electronics: CircuitBoard,
  software: Code2,
};

const toolsByDomainId = new Map(
  siteConfig.domains.map((d) => [d.id, d.tools.slice(0, 4)])
);

export function HomeHeroInteractive() {
  const words = siteConfig.homeHero.rotatingWords;
  const heroDomains = siteConfig.homeHero.buildDomains;
  const { motionEnabled } = useMotionPreferences();

  const [wordIndex, setWordIndex] = useState(0);
  const [activeDomainIdx, setActiveDomainIdx] = useState(0);
  const [autoCycleActive, setAutoCycleActive] = useState(true);
  const [isHoveringCard, setIsHoveringCard] = useState(false);
  const [mobileTappedIdx, setMobileTappedIdx] = useState<number | null>(null);

  // Rotating word every 2.5s (static first word when motion disabled / reduced)
  useEffect(() => {
    if (!motionEnabled || words.length <= 1) return;
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [motionEnabled, words.length]);

  // Auto-cycle desktop card domains every 3s until user interacts or pauses on hover
  useEffect(() => {
    if (
      !motionEnabled ||
      !autoCycleActive ||
      isHoveringCard ||
      heroDomains.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveDomainIdx((prev) => (prev + 1) % heroDomains.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [motionEnabled, autoCycleActive, isHoveringCard, heroDomains.length]);

  const displayedWord = !motionEnabled ? words[0] : words[wordIndex];
  const mobileActiveDomain =
    mobileTappedIdx !== null ? heroDomains[mobileTappedIdx] : null;
  const mobileActiveTools = mobileActiveDomain
    ? toolsByDomainId.get(mobileActiveDomain.domainId) ?? []
    : [];

  return (
    <section className="relative overflow-hidden bg-[#F7F1E8] pt-6 pb-7 sm:py-8 lg:py-10">
      <div className="relative mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Responsive Blueprint Backdrop: 60% scale on tablet, max-w-[520px] aligned right on desktop, hidden on phone */}
        <div
          aria-hidden="true"
          data-blueprint-wrapper
          className="hidden md:block pointer-events-none absolute right-4 lg:right-2 top-1/2 -translate-y-1/2 w-[520px] scale-[0.6] lg:scale-100 origin-right z-0"
        >
          <HeroBlueprintSvg />
        </div>

        {/* Left Column: Staggered Reveal (80ms stagger, 400ms each) */}
        <div className="relative z-10 lg:col-span-6 flex flex-col">
          <span
            style={motionEnabled ? { animationDelay: "0ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } block text-[12px] leading-4 font-semibold uppercase tracking-[0.8px] text-[#824B18] mb-2`}
          >
            {siteConfig.homeHero.eyebrow}
          </span>

          <h1
            style={motionEnabled ? { animationDelay: "80ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } font-display text-[30px] sm:text-[36px] lg:text-[48px] leading-[1.1] font-bold tracking-[-0.7px] text-[#2B1A12]`}
          >
            <span className="block whitespace-nowrap">
              {siteConfig.homeHero.headlineLead}
            </span>
            <span className="inline-block whitespace-nowrap text-[#965B22]">
              {siteConfig.homeHero.headlineAccent}
              {/* Item 2: Caramel underline drawing left to right after headline reveal (disabled on phone) */}
              <DrawLine
                delay={300}
                duration={600}
                colorClass="bg-[#A8692B]"
                className="hidden sm:block mt-1 h-[2px] w-full"
              />
            </span>
          </h1>

          {/* Rotating "We build <word>" line with reserved width (0 layout shift) */}
          <p
            style={motionEnabled ? { animationDelay: "160ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } mt-3 text-[15px] sm:text-base font-medium text-[#2B1A12] flex items-baseline gap-1.5`}
          >
            <span>{siteConfig.homeHero.rotatingPrefix}</span>
            <span
              className="inline-grid items-baseline overflow-hidden font-semibold text-[#8B521C]"
              aria-live={!motionEnabled ? "off" : "polite"}
            >
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1 select-none pointer-events-none whitespace-nowrap"
              >
                intelligent systems
              </span>
              <span
                key={displayedWord}
                className={`col-start-1 row-start-1 whitespace-nowrap ${
                  !motionEnabled ? "" : "word-enter"
                }`}
              >
                {displayedWord}
              </span>
            </span>
          </p>

          <p
            style={motionEnabled ? { animationDelay: "240ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } mt-3.5 text-[15px] lg:text-[17px] leading-[1.45] text-[#2B1A12]/85 max-w-[520px] mb-5 lg:mb-7`}
          >
            {siteConfig.homeHero.subheading}
          </p>

          <div
            style={motionEnabled ? { animationDelay: "320ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } flex flex-wrap items-center gap-2.5 sm:gap-3`}
          >
            <Button
              href="/projects"
              variant="primary"
              size="md"
              className="px-4 sm:px-6 text-sm sm:text-[15px]"
            >
              {siteConfig.homeHero.primaryCta}
            </Button>
            <Button
              href="/workshops"
              variant="outline-dark"
              size="md"
              className="px-4 sm:px-6 text-sm sm:text-[15px]"
            >
              {siteConfig.homeHero.secondaryCta}
            </Button>
          </div>

          {/* Mobile Horizontally Scrolling Domain Chip Strip (phones/tablets < lg) */}
          <div className="lg:hidden mt-3.5">
            <div
              role="region"
              aria-label="Engineering domains"
              className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-0.5"
            >
              {heroDomains.map((domain, idx) => {
                const Icon = HERO_DOMAIN_ICONS[domain.domainId] ?? Box;
                const isSelected = mobileTappedIdx === idx;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setMobileTappedIdx((prev) => (prev === idx ? null : idx))
                    }
                    className={`inline-flex min-h-[44px] shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-[6px] border px-3 text-[13px] font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#A8692B] border-l-[3px] bg-[#FFFBF5] text-[#2B1A12]"
                        : "border-[#DDD0BC] bg-[#EDE3D3]/70 text-[#2B1A12] hover:bg-[#FFFBF5]"
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 text-[#5C3A21] shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{domain.name}</span>
                  </button>
                );
              })}
            </div>

            {mobileActiveDomain && (
              <div className="word-enter mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#DDD0BC] border-l-[3px] border-l-[#A8692B] bg-[#FFFBF5] px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {mobileActiveTools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-2 py-0.5 text-[11px] font-medium text-[#2B1A12]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
                <Link
                  href={mobileActiveDomain.href}
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#5C3A21] hover:underline decoration-[#A8692B]"
                >
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Desktop >= 1024px): Interactive "WHAT WE BUILD" Card */}
        <div
          className="relative hidden lg:block lg:col-span-6"
          onMouseEnter={() => setIsHoveringCard(true)}
          onMouseLeave={() => setIsHoveringCard(false)}
        >
          <div className="relative z-10 pb-2 pr-2">
            <div
              aria-hidden="true"
              className="absolute top-2 left-2 right-0 bottom-0 rounded-[10px] border border-[#D9A05B]"
            />

            <div
              className="relative z-10 rounded-[10px] border border-[#DDD0BC] bg-[#EDE3D3] p-3.5 shadow-[0_6px_20px_rgba(43,26,18,0.06)]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(92,58,33,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(92,58,33,0.06) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] leading-4 font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                  {siteConfig.homeHero.buildCardHeader}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                {heroDomains.map((domain, idx) => {
                  const Icon = HERO_DOMAIN_ICONS[domain.domainId] ?? Box;
                  const isActive = activeDomainIdx === idx;
                  const tools = toolsByDomainId.get(domain.domainId) ?? [];

                  return (
                    <Link
                      key={domain.id}
                      href={domain.href}
                      prefetch={false}
                      onMouseEnter={() => {
                        setAutoCycleActive(false);
                        setActiveDomainIdx(idx);
                      }}
                      onFocus={() => {
                        setAutoCycleActive(false);
                        setActiveDomainIdx(idx);
                      }}
                      onClick={() => setAutoCycleActive(false)}
                      className={`group rounded-[6px] border-l-[3px] px-2.5 py-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] ${
                        isActive
                          ? "border-l-[#A8692B] bg-[#FFFBF5] py-1.5 shadow-[0_2px_8px_rgba(43,26,18,0.06)]"
                          : "border-l-transparent hover:border-l-[#A8692B] hover:bg-[#FFFBF5]/75"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? "text-[#8B521C]" : "text-[#5C3A21]"
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span className="text-[13px] font-semibold text-[#2B1A12] whitespace-nowrap">
                            {domain.name}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-xs text-[#6B5848]"
                          >
                            —
                          </span>
                          <span className="truncate text-xs text-[#6B5848]">
                            {domain.shortLine}
                          </span>
                        </div>
                        <ArrowRight
                          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                            isActive
                              ? "text-[#8B521C] translate-x-0.5"
                              : "text-[#6B5848] opacity-60 group-hover:translate-x-0.5"
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      {isActive && tools.length > 0 && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-6">
                          {tools.map((tool) => (
                            <span
                              key={tool}
                              className="inline-flex items-center rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-2 py-0.5 text-[11px] font-medium text-[#2B1A12]"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
