"use client";

import { useState } from "react";
import { Box, Layers, Wrench } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { CardLink } from "@/components/ui/CardLink";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const whatWeDoItems = [
  {
    title: "Custom Client Projects",
    icon: Wrench,
    comingSoon: false,
    description:
      "End-to-end embedded systems, computer vision pipelines, and industrial prototypes engineered to specification.",
    href: "/services#custom-projects",
    cta: "Explore client work",
  },
  {
    title: "Ready-to-Use Projects",
    icon: Box,
    comingSoon: false,
    description:
      "Pre-tested robotics kits, edge AI modules, and documented firmware stacks built for labs and capstones.",
    href: "/projects",
    cta: "Browse project kits",
  },
  {
    title: "AI Engineering Platform",
    icon: Layers,
    comingSoon: true,
    description:
      "A unified workspace combining voice commands and hand gestures for CAD modeling, circuit simulation, and review.",
    href: "/services#ai-platform",
    cta: "Request early access",
  },
];

export function WhatWeDoGrid() {
  const [fadingIndex, setFadingIndex] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
      {whatWeDoItems.map((item, idx) => {
        const Icon = item.icon;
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
                <p className="text-base leading-6 text-[#2B1A12]/85 text-pretty">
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
