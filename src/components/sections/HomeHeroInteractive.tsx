"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { DrawLine } from "@/components/ui/MotionPrimitives";
import { HeroBlueprint } from "@/components/sections/HeroBlueprint";
import { useMotionPreferences } from "@/lib/motion";

export function HomeHeroInteractive() {
  const words = siteConfig.homeHero.rotatingWords;
  const { motionEnabled } = useMotionPreferences();
  const [wordIndex, setWordIndex] = useState(0);

  // Rotating word every 2.5s (static first word when motion disabled / reduced)
  useEffect(() => {
    if (!motionEnabled || words.length <= 1) return;
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [motionEnabled, words.length]);

  const displayedWord = !motionEnabled ? words[0] : words[wordIndex];

  return (
    <section className="relative overflow-hidden bg-[#F7F1E8] pt-5 pb-6 sm:py-7 lg:py-7">
      <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Column: Staggered Reveal (80ms stagger, 400ms each) */}
        <div className="relative z-10 md:col-span-7 lg:col-span-6 flex flex-col">
          <span
            style={motionEnabled ? { animationDelay: "0ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } block text-[12px] leading-4 font-semibold uppercase tracking-[0.8px] text-[#824B18] mb-1.5`}
          >
            {siteConfig.homeHero.eyebrow}
          </span>

          <h1
            style={motionEnabled ? { animationDelay: "80ms" } : undefined}
            className={`${
              motionEnabled ? "hero-reveal" : ""
            } font-display text-[30px] sm:text-[36px] lg:text-[46px] leading-[1.08] font-bold tracking-[-0.7px] text-[#2B1A12]`}
          >
            <span className="block whitespace-nowrap">
              {siteConfig.homeHero.headlineLead}
            </span>
            <span className="inline-block whitespace-nowrap text-[#965B22]">
              {siteConfig.homeHero.headlineAccent}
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
            } mt-2.5 text-[15px] sm:text-base font-medium text-[#2B1A12] flex items-baseline gap-1.5`}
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
            } mt-2.5 text-[15px] lg:text-[17px] leading-[1.42] text-[#2B1A12]/85 max-w-[520px] mb-4 lg:mb-5`}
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

          {/* Phone (< 768px): Simplified horizontal 4-stage strip (icons & labels, 72px tall, drawn once) */}
          <div className="md:hidden mt-3.5">
            <HeroBlueprint variant="compact" />
          </div>
        </div>

        {/* Right Column (Tablet 60% size, Desktop max 520px & height-matched to left column) */}
        <div
          data-blueprint-wrapper
          className="hidden md:flex md:col-span-5 lg:col-span-6 justify-end items-center"
        >
          <div className="w-full max-w-[260px] lg:max-w-[368px]">
            <HeroBlueprint variant="full" />
          </div>
        </div>
      </div>
    </section>
  );
}
