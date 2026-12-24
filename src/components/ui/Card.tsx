"use client";

import { useState, type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  variant?: "light" | "dark" | "glass";
  hover?: boolean;
  fadeOut?: boolean;
  className?: string;
}

const cardVariants = {
  light:
    "bg-[#FFFBF5] text-[#2B1A12] border border-[#DDD0BC] shadow-[0_2px_10px_rgba(43,26,18,0.04)]",
  dark: "bg-[#2B1A12] text-[#F7F1E8] border border-[#D9A05B]/30 shadow-[0_4px_16px_rgba(43,26,18,0.18)]",
  glass:
    "bg-white/[0.04] text-[#F7F1E8] border border-[#F7F1E8]/15 shadow-[0_4px_16px_rgba(43,26,18,0.16)]",
};

export function Card({
  children,
  variant = "light",
  hover = true,
  fadeOut = false,
  className = "",
}: CardProps) {
  const [flashing, setFlashing] = useState(false);

  const handlePointerDown = () => {
    if (!hover) return;
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 180);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      className={`rounded-[10px] p-7 sm:p-8 transition-all duration-200 ease-out ${
        fadeOut ? "opacity-90" : "opacity-100"
      } ${cardVariants[variant]} ${
        hover
          ? variant === "light"
            ? "hover:-translate-y-1 active:translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 hover:border-[#A8692B] hover:shadow-[0_10px_24px_rgba(43,26,18,0.1)]"
            : "hover:-translate-y-1 active:translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 hover:border-[#D9A05B]"
          : ""
      } ${flashing ? "!border-[#A8692B] ring-2 ring-[#D9A05B]/30" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
