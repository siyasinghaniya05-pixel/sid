"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";

const EarlyAccessModal = dynamic(
  () =>
    import("@/components/forms/EarlyAccessModal").then(
      (mod) => mod.EarlyAccessModal
    ),
  { ssr: false }
);

export function HomePlatformSection() {
  const [earlyAccessOpen, setEarlyAccessOpen] = useState(false);
  const [openingModal, setOpeningModal] = useState(false);

  const handleOpenEarlyAccess = () => {
    if (openingModal) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setEarlyAccessOpen(true);
      return;
    }
    setOpeningModal(true);
    window.setTimeout(() => {
      setOpeningModal(false);
      setEarlyAccessOpen(true);
    }, 280);
  };

  return (
    <>
      <section id="eternova-platform" className="section-dark">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-[4px] bg-[#D9A05B]/15 border border-[#D9A05B] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
                {siteConfig.platform.tag}
              </span>
            </div>
            <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold tracking-[-0.4px] text-[#F7F1E8]">
              {siteConfig.platform.name}
            </h2>
            <span className="heading-rule !bg-[#D9A05B]" aria-hidden="true" />
            <p className="text-base leading-6 text-[#F7F1E8]/85 max-w-xl">
              {siteConfig.platform.line}
            </p>
            <div className="pt-2">
              <Button
                type="button"
                variant="teal"
                size="lg"
                loading={openingModal}
                onClick={handleOpenEarlyAccess}
              >
                <span>{siteConfig.platform.ctaLabel}</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BrandVisualBlock
              icon={Layers}
              label={`${siteConfig.platform.name} · ${siteConfig.platform.tag}`}
              theme="dark"
            />
          </div>
        </div>
      </section>

      {earlyAccessOpen && (
        <EarlyAccessModal
          open={earlyAccessOpen}
          onClose={() => setEarlyAccessOpen(false)}
        />
      )}
    </>
  );
}
