"use client";

import { useEffect, useState } from "react";
import { Box } from "lucide-react";
import { useMotionPreferences } from "@/lib/motion";

let hasAnimatedHeaderWordmark = false;

interface LogoMarkProps {
  className?: string;
  darkSurface?: boolean;
}

/**
 * EterNova brand emblem mark paired with the Playfair Display wordmark.
 */
export function LogoMark({
  className = "h-8 w-8",
  darkSurface = false,
}: LogoMarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] border border-[#D9A05B] ${
        darkSurface
          ? "bg-transparent text-[#D9A05B]"
          : "bg-[#EDE3D3] text-[#5C3A21]"
      } ${className}`}
      aria-hidden="true"
    >
      <Box className="h-[18px] w-[18px]" strokeWidth={1.75} />
    </span>
  );
}

interface BrandWordmarkProps {
  name?: string;
  darkSurface?: boolean;
  animateOnFirstLoad?: boolean;
  className?: string;
}

export function BrandWordmark({
  name = "EterNova",
  darkSurface = false,
  animateOnFirstLoad = false,
  className = "",
}: BrandWordmarkProps) {
  const { motionEnabled } = useMotionPreferences();
  const [novaHighlighted, setNovaHighlighted] = useState(() => {
    if (!animateOnFirstLoad || !motionEnabled) return true;
    return hasAnimatedHeaderWordmark;
  });

  useEffect(() => {
    if (!animateOnFirstLoad || !motionEnabled || hasAnimatedHeaderWordmark) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      hasAnimatedHeaderWordmark = true;
      setNovaHighlighted(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [animateOnFirstLoad, motionEnabled]);

  const trimmed = name.trim() || "EterNova";
  const primaryColor = darkSurface ? "text-[#F7F1E8]" : "text-[#2B1A12]";
  const accentColor = darkSurface
    ? "text-[#D9A05B]"
    : novaHighlighted || !motionEnabled
      ? "text-[#A8692B]"
      : "text-[#2B1A12]";

  if (trimmed === "EterNova") {
    return (
      <span
        className={`font-display text-[22px] leading-none font-bold tracking-[-0.4px] ${className}`}
      >
        <span className={primaryColor}>Eter</span>
        <span
          className={`transition-colors duration-[800ms] ease-out ${accentColor}`}
        >
          Nova
        </span>
      </span>
    );
  }

  return (
    <span
      className={`font-display text-[22px] leading-none font-bold tracking-[-0.4px] ${primaryColor} ${className}`}
    >
      {trimmed}
    </span>
  );
}
