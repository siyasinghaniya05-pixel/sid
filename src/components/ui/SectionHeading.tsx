import type { ReactNode } from "react";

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

  return (
    <div
      className={`${
        isCenter ? "text-center mx-auto max-w-2xl" : "max-w-2xl"
      } flex flex-col gap-3 ${className}`}
    >
      {eyebrow && (
        <span
          className={`text-xs font-semibold tracking-[0.8px] uppercase ${
            isDark ? "text-[#D9A05B]" : "text-[#824B18]"
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold tracking-[-0.4px] ${
          isDark ? "text-[#F7F1E8]" : "text-[#2B1A12]"
        }`}
      >
        {title}{" "}
        {accentWord && (
          <span className={isDark ? "text-[#D9A05B]" : "text-[#A8692B]"}>
            {accentWord}
          </span>
        )}
      </h2>
      {subtitle && (
        <p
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
