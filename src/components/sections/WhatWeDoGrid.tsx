"use client";

import { useState } from "react";
import { Box, Layers, Wrench } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Card } from "@/components/ui/Card";
import { CardLink } from "@/components/ui/CardLink";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const CARD_ICONS = [Wrench, Box, Layers] as const;

export function WhatWeDoGrid() {
  const [fadingIndex, setFadingIndex] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
      {siteConfig.whatWeDo.map((item, idx) => {
        const Icon = CARD_ICONS[idx % CARD_ICONS.length];
        return (
          <FadeIn key={item.title} delay={idx * 0.06}>
            <Card
              variant="light"
              fadeOut={fadingIndex === idx}
              className="flex h-full flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <Icon
                    className="h-7 w-7 text-[#5C3A21]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {item.comingSoon && (
                    <span className="rounded-[4px] bg-[#EDE3D3] border border-[#D9A05B] px-2.5 py-1 text-xs font-semibold text-[#2B1A12]">
                      Coming Soon
                    </span>
                  )}
                </div>
                <h3 className="font-heading text-[22px] leading-[30px] font-semibold text-[#2B1A12]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-[15px] leading-6 text-[#2B1A12]/85 text-pretty">
                  {item.description}
                </p>
              </div>

              <CardLink
                href={item.href}
                onCardFadeChange={(fading) =>
                  setFadingIndex(fading ? idx : null)
                }
              >
                {item.cta}
              </CardLink>
            </Card>
          </FadeIn>
        );
      })}
    </div>
  );
}
