"use client";

import type { ReactNode } from "react";
import { DrawLine } from "@/components/ui/MotionPrimitives";
import { useInViewOnce, useMotionPreferences } from "@/lib/motion";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  theme?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  children?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  accentWord,
  subtitle,
  theme = "light",
  align = "left",
  className = "",
  children,
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = theme === "dark";
  const { ref, inView, motionEnabled } = useInViewOnce({ threshold: 0.15 });
  const { isRich } = useMotionPreferences();

  return (
    <div
      ref={ref}
      className={`${
        isCenter ? "text-center mx-auto max-w-2xl" : "max-w-2xl"
      } flex flex-col gap-3 ${className}`}
    >
      {eyebrow && (
        <span
          style={
            motionEnabled && inView
              ? ({
                  "--rev-x": "0px",
                  "--rev-y": "6px",
                  animation:
                    "reveal-slide 380ms cubic-bezier(0, 0, 0.2, 1) both",
                } as React.CSSProperties)
              : undefined
          }
          className={`text-xs font-semibold tracking-[0.8px] uppercase ${
            isDark ? "text-[#D9A05B]" : "text-[#824B18]"
          }`}
        >
          {eyebrow}
        </span>
      )}

      <h2
        style={
          isRich && inView
            ? ({
                "--rev-x": "0px",
                "--rev-y": "8px",
                animation:
                  "reveal-slide 380ms cubic-bezier(0, 0, 0.2, 1) 60ms both",
              } as React.CSSProperties)
            : undefined
        }
        className={`font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold tracking-[-0.4px] ${
          isDark ? "text-[#F7F1E8]" : "text-[#2B1A12]"
        }`}
      >
        {title}{" "}
        {accentWord && (
          <span
            className={`transition-colors duration-[400ms] ease-out ${
              inView || !motionEnabled
                ? isDark
                  ? "text-[#D9A05B]"
                  : "text-[#A8692B]"
                : isDark
                  ? "text-[#F7F1E8]"
                  : "text-[#2B1A12]"
            }`}
          >
            {accentWord}
          </span>
        )}
      </h2>

      <DrawLine
        active={inView}
        duration={420}
        colorClass={isDark ? "bg-[#D9A05B]" : "bg-[#B9803F]"}
        className={`heading-rule ${isCenter ? "mx-auto" : ""}`}
      />

      {subtitle && (
        <p
          style={
            isRich && inView
              ? ({
                  "--rev-x": "0px",
                  "--rev-y": "8px",
                  animation:
                    "reveal-slide 380ms cubic-bezier(0, 0, 0.2, 1) 120ms both",
                } as React.CSSProperties)
              : undefined
          }
          className={`text-base leading-6 ${
            isDark ? "text-[#F7F1E8]/85" : "text-[#2B1A12]/85"
          }`}
        >
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}
