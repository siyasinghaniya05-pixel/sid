"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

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
  const shouldReduceMotion = useReducedMotion();
  const [flashing, setFlashing] = useState(false);

  const handleTapStart = () => {
    if (!hover || shouldReduceMotion) return;
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 180);
  };

  return (
    <motion.div
      animate={{ opacity: fadeOut ? 0.9 : 1 }}
      whileHover={
        hover && !shouldReduceMotion
          ? { y: -4 }
          : undefined
      }
      whileTap={
        hover && !shouldReduceMotion
          ? { y: 2 }
          : undefined
      }
      onTapStart={handleTapStart}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`rounded-[10px] p-7 sm:p-8 transition-[border-color,box-shadow] duration-200 ease-out ${
        cardVariants[variant]
      } ${
        hover
          ? variant === "light"
            ? "hover:border-[#A8692B] hover:shadow-[0_10px_24px_rgba(43,26,18,0.1)]"
            : "hover:border-[#D9A05B]"
          : ""
      } ${flashing ? "border-[#D9A05B]!" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}
