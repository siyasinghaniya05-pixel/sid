"use client";

import { useState, type ReactNode } from "react";
import { Spotlight } from "@/components/ui/MotionPrimitives";
import { useMotionPreferences } from "@/lib/motion";

interface CardProps {
  children: ReactNode;
  variant?: "light" | "dark" | "glass";
  hover?: boolean;
  fadeOut?: boolean;
  className?: string;
}

const cardVariants = {
  light: "bg-[#FFFBF5] text-[#2B1A12] border border-[#DDD0BC]",
  dark: "bg-[#2B1A12] text-[#F7F1E8] border border-[#F7F1E8]/15",
  glass: "bg-white/[0.04] text-[#F7F1E8] border border-[#F7F1E8]/15",
};

export function Card({
  children,
  variant = "light",
  hover = true,
  fadeOut = false,
  className = "",
}: CardProps) {
  const [flashing, setFlashing] = useState(false);
  const { motionEnabled, isFinePointer, isPhone } = useMotionPreferences();

  const handlePointerDown = () => {
    if (!hover || !motionEnabled) return;
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 180);
  };

  const cardInner = (
    <div
      onPointerDown={handlePointerDown}
      className={`group/card relative overflow-hidden rounded-[12px] p-7 sm:p-8 transition-all duration-200 ease-out ${
        fadeOut ? "opacity-90" : "opacity-100"
      } ${cardVariants[variant]} ${
        hover && motionEnabled
          ? variant === "light"
            ? "hover:-translate-y-1 active:translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 hover:border-[#B9803F]"
            : "hover:-translate-y-1 active:translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 hover:border-[#D9A05B]"
          : ""
      } ${flashing ? "!border-[#B9803F] ring-2 ring-[#D9A05B]/30" : ""} ${className}`}
    >
      {children}
      {hover && motionEnabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#A8692B] transition-transform duration-[250ms] ease-out group-hover/card:scale-x-100"
        />
      )}
    </div>
  );

  if (hover && variant === "light" && motionEnabled && isFinePointer && !isPhone) {
    return <Spotlight className="h-full rounded-[12px]">{cardInner}</Spotlight>;
  }

  return cardInner;
}
