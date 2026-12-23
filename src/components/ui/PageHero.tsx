import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle: string;
  children?: ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  children,
}: PageHeroProps) {
  return (
    <section className="bg-[#EDE3D3] border-b border-[#DDD0BC] py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 flex flex-col gap-5">
        <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
          {eyebrow}
        </span>
        <h1 className="font-display text-[32px] leading-[40px] md:text-[54px] md:leading-[62px] font-bold tracking-[-0.6px] text-[#2B1A12] max-w-3xl text-balance">
          {title}{" "}
          {accentWord && <span className="text-[#A8692B]">{accentWord}</span>}
        </h1>
        <p className="text-base sm:text-lg leading-7 text-[#2B1A12]/85 max-w-2xl text-pretty">
          {subtitle}
        </p>
        {children && <div className="pt-2">{children}</div>}
      </div>
    </section>
  );
}
