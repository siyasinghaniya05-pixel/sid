import type { ReactNode } from "react";

interface PageBannerProps {
  /** Small uppercase section label shown above the heading (12px). */
  label: string;
  /** Primary heading text. */
  title: string;
  /** Optional emphasized second part rendered in caramel (#A8692B). */
  accentWord?: string;
  /** One-sentence summary (<= 100 chars recommended), clamped to 2 lines. */
  intro: string;
  children?: ReactNode;
}

export function PageBanner({
  label,
  title,
  accentWord,
  intro,
  children,
}: PageBannerProps) {
  return (
    <section className="bg-[#EDE3D3] border-b border-[#DDD0BC] pt-6 pb-5 sm:pt-8 sm:pb-6 lg:pt-10 lg:pb-8">
      <div className="mx-auto max-w-7xl px-6">
        <span className="block text-[12px] leading-4 font-semibold uppercase tracking-[0.8px] text-[#824B18] mb-[6px]">
          {label}
        </span>
        <h1 className="font-display text-[28px] lg:text-[38px] leading-[1.15] font-bold tracking-[-0.6px] text-[#2B1A12] mb-2 max-w-3xl text-balance">
          {title}{" "}
          {accentWord && <span className="text-[#A8692B]">{accentWord}</span>}
        </h1>
        <p className="text-[15px] lg:text-base leading-[1.35] text-[#2B1A12]/85 max-w-[640px] line-clamp-2">
          {intro}
        </p>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  );
}
