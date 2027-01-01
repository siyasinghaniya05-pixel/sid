"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useMotionPreferences } from "@/lib/motion";

const HeroBlueprintDesktop = dynamic(
  () =>
    import("@/components/sections/HeroBlueprintDesktop").then(
      (m) => m.HeroBlueprintDesktop
    ),
  { ssr: false }
);

function subscribeMinMd(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getMinMdSnapshot() {
  return typeof window !== "undefined"
    ? window.matchMedia("(min-width: 768px)").matches
    : false;
}

interface HeroBlueprintProps {
  variant?: "full" | "compact";
  className?: string;
}

const ANIM_LABEL = "Illustration: from idea to design, build, and delivery";

/**
 * Animated "Idea to Solution" line-art blueprint visual.
 * Tablet/desktop 4:3 SVG is code-split so phone bundles stay lean.
 */
export function HeroBlueprint({
  variant = "full",
  className = "",
}: HeroBlueprintProps) {
  const isTabletOrDesktop = useSyncExternalStore(
    subscribeMinMd,
    getMinMdSnapshot,
    () => false
  );
  const { motionEnabled } = useMotionPreferences();

  if (variant === "full") {
    if (!isTabletOrDesktop) return null;
    return <HeroBlueprintDesktop className={className} />;
  }

  return (
    <div
      className={`pointer-events-none select-none w-full h-[72px] rounded-[8px] border border-[var(--caramel)]/50 bg-[var(--cream)] px-2 ${className}`}
    >
      <svg
        viewBox="0 0 328 72"
        fill="none"
        role="img"
        aria-label={ANIM_LABEL}
        className="h-full w-full"
      >
        <g aria-hidden="true">
          <line
            x1="56"
            y1="26"
            x2="106"
            y2="26"
            stroke="var(--burnt-caramel)"
            strokeWidth="1.25"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <line
            x1="138"
            y1="26"
            x2="188"
            y2="26"
            stroke="var(--burnt-caramel)"
            strokeWidth="1.25"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <line
            x1="220"
            y1="26"
            x2="270"
            y2="26"
            stroke="var(--burnt-caramel)"
            strokeWidth="1.25"
            strokeDasharray="3 3"
            opacity="0.7"
          />

          <g transform="translate(24, 10)">
            <circle
              cx="16"
              cy="16"
              r="15"
              fill="var(--cream)"
              stroke="var(--coffee)"
              strokeWidth="1.4"
            />
            <path
              d="M16 9a5 5 0 0 0-3 9c.7.6 1 1.3 1 2h4c0-.7.3-1.4 1-2a5 5 0 0 0-3-9Z"
              stroke="var(--coffee)"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={motionEnabled ? "bp11-draw" : undefined}
              style={
                {
                  "--dash-len": 60,
                  "--draw-dur": "450ms",
                  "--draw-delay": "100ms",
                } as React.CSSProperties
              }
            />
            <line
              x1="14"
              y1="22.5"
              x2="18"
              y2="22.5"
              stroke="var(--burnt-caramel)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <text
              x="16"
              y="49"
              textAnchor="middle"
              fill="var(--caramel-label)"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
            >
              IDEA
            </text>
          </g>

          <g transform="translate(106, 10)">
            <circle
              cx="16"
              cy="16"
              r="15"
              fill="var(--cream)"
              stroke="var(--coffee)"
              strokeWidth="1.4"
            />
            <path
              d="M16 8 23 12v8l-7 4-7-4v-8l7-4Zm0 8v8m0-8 7-4m-7 4-7-4"
              stroke="var(--coffee)"
              strokeWidth="1.35"
              strokeLinejoin="round"
              className={motionEnabled ? "bp11-draw" : undefined}
              style={
                {
                  "--dash-len": 80,
                  "--draw-dur": "450ms",
                  "--draw-delay": "380ms",
                } as React.CSSProperties
              }
            />
            <text
              x="16"
              y="49"
              textAnchor="middle"
              fill="var(--caramel-label)"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
            >
              DESIGN
            </text>
          </g>

          <g transform="translate(188, 10)">
            <circle
              cx="16"
              cy="16"
              r="15"
              fill="var(--cream)"
              stroke="var(--coffee)"
              strokeWidth="1.4"
            />
            <rect
              x="11"
              y="11"
              width="10"
              height="10"
              rx="1.5"
              stroke="var(--coffee)"
              strokeWidth="1.35"
              className={motionEnabled ? "bp11-draw" : undefined}
              style={
                {
                  "--dash-len": 50,
                  "--draw-dur": "450ms",
                  "--draw-delay": "660ms",
                } as React.CSSProperties
              }
            />
            <path
              d="M7 14h4M7 18h4M21 14h4M21 18h4"
              stroke="var(--burnt-caramel)"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <text
              x="16"
              y="49"
              textAnchor="middle"
              fill="var(--caramel-label)"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
            >
              BUILD
            </text>
          </g>

          <g transform="translate(270, 10)">
            <circle
              cx="16"
              cy="16"
              r="15"
              fill="var(--cream)"
              stroke="var(--burnt-caramel)"
              strokeWidth="1.5"
            />
            <path
              d="M11.5 16.5 14.5 19.5 21 13"
              stroke="var(--coffee)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={motionEnabled ? "bp11-draw" : undefined}
              style={
                {
                  "--dash-len": 28,
                  "--draw-dur": "400ms",
                  "--draw-delay": "940ms",
                } as React.CSSProperties
              }
            />
            <text
              x="16"
              y="49"
              textAnchor="middle"
              fill="var(--caramel-label)"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
            >
              DELIVER
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
