"use client";

import { useState } from "react";
import { ArrowRight, Hand } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { EarlyAccessModal } from "@/components/forms/EarlyAccessModal";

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
      <section
        id="platform"
        className="bg-[#2B1A12] text-[#F7F1E8] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#D9A05B]">
              Human-Centered Interaction
            </span>
            <h2 className="font-heading text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-bold tracking-[-0.4px] text-[#F7F1E8] text-balance">
              <span className="text-[#D9A05B]">Voice and gesture-based</span>{" "}
              engineering design, built for real studio workflows.
            </h2>
            <p className="text-base leading-6 text-[#F7F1E8]/85 max-w-xl text-pretty">
              Inspect 3D assemblies, adjust parametric constraints, and query
              schematic nets hands-free—connecting natural human intent directly
              to production CAD and simulation tools.
            </p>
            <div className="pt-2">
              <Button
                type="button"
                variant="teal"
                size="lg"
                loading={openingModal}
                onClick={handleOpenEarlyAccess}
              >
                <span>Get Early Access</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BrandVisualBlock
              icon={Hand}
              label="Voice & Gesture Engineering Platform"
              theme="dark"
            />
          </div>
        </div>
      </section>

      <EarlyAccessModal
        open={earlyAccessOpen}
        onClose={() => setEarlyAccessOpen(false)}
      />
    </>
  );
}
