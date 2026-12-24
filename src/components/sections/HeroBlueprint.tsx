"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useMotionPreferences } from "@/lib/motion";

interface HeroBlueprintProps {
  variant?: "full" | "compact";
  className?: string;
}

const ANIM_LABEL = "Illustration: from idea to design, build, and delivery";

/**
 * Animated "Idea to Solution" line-art blueprint visual.
 * Uses coffee (#5C3A21), caramel (#B9803F / #A8692B), and cream (#F7F1E8) tokens.
 * Contains no interactive links, buttons, or click targets.
 */
export function HeroBlueprint({
  variant = "full",
  className = "",
}: HeroBlueprintProps) {
  const uid = useId().replace(/:/g, "");
  const { motionEnabled } = useMotionPreferences();
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const loopActive = motionEnabled && inView && !tabHidden;

  if (variant === "compact") {
    return (
      <div
        ref={rootRef}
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
            {/* Dashed connectors drawn once */}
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

            {/* 1. Idea */}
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

            {/* 2. Design */}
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

            {/* 3. Build */}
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

            {/* 4. Deliver */}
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

  return (
    <div
      ref={rootRef}
      className={`pointer-events-none select-none relative pb-2 pr-2 ${className}`}
      style={
        {
          "--bp-play": loopActive ? "running" : "paused",
        } as React.CSSProperties
      }
    >
      {/* Thin caramel offset frame behind visual */}
      <div
        aria-hidden="true"
        className="absolute top-2 left-2 right-0 bottom-0 rounded-[10px] border border-[var(--caramel)]"
      />

      {/* Transparent container with faint 8% caramel blueprint grid */}
      <div className="relative z-10 w-full aspect-[4/3] rounded-[10px] border border-[var(--border-tan)] bg-[var(--cream)] overflow-hidden">
        <svg
          viewBox="0 0 520 390"
          fill="none"
          role="img"
          aria-label={ANIM_LABEL}
          className="h-full w-full"
        >
          <defs aria-hidden="true">
            <pattern
              id={`${uid}-grid`}
              width="26"
              height="26"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 26 0 L 0 0 0 26"
                fill="none"
                stroke="#B9803F"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>

            {/* Sequential reveal masks for the three dashed curve segments */}
            <mask id={`${uid}-seg1-mask`}>
              <path
                d="M 82 195 C 130 195, 150 145, 198 145"
                stroke="white"
                strokeWidth="6"
                strokeLinecap="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 140,
                    "--draw-dur": "420ms",
                    "--draw-delay": "950ms",
                  } as React.CSSProperties
                }
              />
            </mask>
            <mask id={`${uid}-seg2-mask`}>
              <path
                d="M 198 145 C 248 145, 272 195, 322 195"
                stroke="white"
                strokeWidth="6"
                strokeLinecap="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 145,
                    "--draw-dur": "420ms",
                    "--draw-delay": "1950ms",
                  } as React.CSSProperties
                }
              />
            </mask>
            <mask id={`${uid}-seg3-mask`}>
              <path
                d="M 322 195 C 370 195, 390 145, 438 145"
                stroke="white"
                strokeWidth="6"
                strokeLinecap="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 140,
                    "--draw-dur": "420ms",
                    "--draw-delay": "2950ms",
                  } as React.CSSProperties
                }
              />
            </mask>
          </defs>

          <g aria-hidden="true">
            {/* Blueprint background grid fading in */}
            <rect
              x="0"
              y="0"
              width="520"
              height="390"
              fill={`url(#${uid}-grid)`}
              className={motionEnabled ? "bp11-grid" : undefined}
            />

            {/* Subtle top-left technical framing tick marks */}
            <path
              d="M24 34V24H34 M496 356V366H486"
              stroke="#B9803F"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeLinecap="round"
            />

            {/* Curved dashed connectors revealed sequentially */}
            <path
              d="M 82 195 C 130 195, 150 145, 198 145"
              stroke="#B9803F"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              mask={`url(#${uid}-seg1-mask)`}
            />
            <path
              d="M 198 145 C 248 145, 272 195, 322 195"
              stroke="#B9803F"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              mask={`url(#${uid}-seg2-mask)`}
            />
            <path
              d="M 322 195 C 370 195, 390 145, 438 145"
              stroke="#B9803F"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              mask={`url(#${uid}-seg3-mask)`}
            />

            {/* ---------------- STAGE 1: IDEA (center 82, 195) ---------------- */}
            <g>
              {/* Node highlight ring during 8s loop */}
              <circle
                cx="82"
                cy="195"
                r="42"
                stroke="#B9803F"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-node-0" : "opacity-0"}
              />
              {/* Cream badge */}
              <circle
                cx="82"
                cy="195"
                r="38"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 245,
                    "--draw-dur": "450ms",
                    "--draw-delay": "250ms",
                  } as React.CSSProperties
                }
              />
              {/* Rough notebook sheet outline behind bulb */}
              <path
                d="M66 177 H92 L98 183 V213 H66 Z M92 177 V183 H98"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.35"
                strokeLinejoin="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 140,
                    "--draw-dur": "400ms",
                    "--draw-delay": "420ms",
                  } as React.CSSProperties
                }
              />
              {/* Lightbulb outline over notebook */}
              <path
                d="M82 179a9 9 0 0 0-5.4 16.2c1.1 1 1.7 2.2 1.9 3.6h7c.2-1.4.8-2.6 1.9-3.6A9 9 0 0 0 82 179Z"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                strokeLinejoin="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 85,
                    "--draw-dur": "400ms",
                    "--draw-delay": "580ms",
                  } as React.CSSProperties
                }
              />
              {/* Bulb filament + base + tiny sketch rays in caramel */}
              <path
                d="M79 203h6 M80 206h4 M82 173v3 M71 177l2 2 M93 177l-2 2"
                stroke="#B9803F"
                strokeWidth="1.4"
                strokeLinecap="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 40,
                    "--draw-dur": "300ms",
                    "--draw-delay": "720ms",
                  } as React.CSSProperties
                }
              />
              <text
                x="82"
                y="255"
                textAnchor="middle"
                fill="#824B18"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.1"
              >
                IDEA
              </text>
            </g>

            {/* ---------------- STAGE 2: DESIGN (center 198, 145) ---------------- */}
            <g>
              <circle
                cx="198"
                cy="145"
                r="42"
                stroke="#B9803F"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-node-1" : "opacity-0"}
              />
              <circle
                cx="198"
                cy="145"
                r="38"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 245,
                    "--draw-dur": "450ms",
                    "--draw-delay": "1250ms",
                  } as React.CSSProperties
                }
              />
              {/* Wireframe isometric cube */}
              <path
                d="M198 124 L215 133.5 V152.5 L198 162 L181 152.5 V133.5 Z M198 143 V162 M198 143 L215 133.5 M198 143 L181 133.5"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                strokeLinejoin="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 165,
                    "--draw-dur": "500ms",
                    "--draw-delay": "1420ms",
                  } as React.CSSProperties
                }
              />
              {/* Hidden wireframe edge */}
              <path
                d="M198 124 V143"
                stroke="#B9803F"
                strokeWidth="1.2"
                strokeDasharray="2 3"
              />
              {/* Dimension line with ticks + "120" label */}
              <path
                d="M180 172 H216 M180 169 V175 M216 169 V175"
                stroke="#B9803F"
                strokeWidth="1.35"
                strokeLinecap="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 60,
                    "--draw-dur": "320ms",
                    "--draw-delay": "1680ms",
                  } as React.CSSProperties
                }
              />
              <rect x="188" y="167" width="20" height="10" fill="var(--cream)" />
              <text
                x="198"
                y="175"
                textAnchor="middle"
                fill="#824B18"
                fontSize="8.5"
                fontWeight="600"
              >
                120
              </text>
              <text
                x="198"
                y="205"
                textAnchor="middle"
                fill="#824B18"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.1"
              >
                DESIGN
              </text>
            </g>

            {/* ---------------- STAGE 3: BUILD (center 322, 195) ---------------- */}
            <g>
              <circle
                cx="322"
                cy="195"
                r="42"
                stroke="#B9803F"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-node-2" : "opacity-0"}
              />
              <circle
                cx="322"
                cy="195"
                r="38"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 245,
                    "--draw-dur": "450ms",
                    "--draw-delay": "2250ms",
                  } as React.CSSProperties
                }
              />
              {/* Circuit traces */}
              <path
                d="M296 187 H306 L310 191 H313 M296 203 H308 L313 198 M331 191 H338 L342 187 H348 M331 199 H340 L344 203 H348 M318 182 V174 M326 208 V216"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 150,
                    "--draw-dur": "480ms",
                    "--draw-delay": "2420ms",
                  } as React.CSSProperties
                }
              />
              {/* Central chip outline */}
              <rect
                x="313"
                y="186"
                width="18"
                height="18"
                rx="2.5"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 80,
                    "--draw-dur": "380ms",
                    "--draw-delay": "2620ms",
                  } as React.CSSProperties
                }
              />
              {/* Solder node dots in caramel */}
              <circle cx="296" cy="187" r="2.3" fill="#B9803F" />
              <circle cx="296" cy="203" r="2.3" fill="#B9803F" />
              <circle cx="348" cy="187" r="2.3" fill="#B9803F" />
              <circle cx="348" cy="203" r="2.3" fill="#B9803F" />
              <circle cx="318" cy="174" r="2.3" fill="#B9803F" />
              <circle cx="326" cy="216" r="2.3" fill="#B9803F" />

              <text
                x="322"
                y="255"
                textAnchor="middle"
                fill="#824B18"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.1"
              >
                BUILD
              </text>
            </g>

            {/* ---------------- STAGE 4: DELIVER (center 438, 145) ---------------- */}
            <g>
              <circle
                cx="438"
                cy="145"
                r="42"
                stroke="#B9803F"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-node-3" : "opacity-0"}
              />
              {/* Single soft pulse ring right after checkmark draws */}
              {motionEnabled && (
                <circle
                  cx="438"
                  cy="145"
                  r="38"
                  stroke="#B9803F"
                  strokeWidth="1.75"
                  className="bp11-ring-pulse"
                />
              )}
              <circle
                cx="438"
                cy="145"
                r="38"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 245,
                    "--draw-dur": "450ms",
                    "--draw-delay": "3250ms",
                  } as React.CSSProperties
                }
              />
              {/* Finished device / project box outline */}
              <rect
                x="419"
                y="129"
                width="38"
                height="28"
                rx="3.5"
                fill="var(--cream)"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 140,
                    "--draw-dur": "420ms",
                    "--draw-delay": "3420ms",
                  } as React.CSSProperties
                }
              />
              <line
                x1="419"
                y1="162"
                x2="457"
                y2="162"
                stroke="var(--coffee)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Checkmark inside caramel circle (draws last) */}
              <circle
                cx="438"
                cy="143"
                r="10"
                fill="var(--cream)"
                stroke="#B9803F"
                strokeWidth="1.5"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 66,
                    "--draw-dur": "300ms",
                    "--draw-delay": "3620ms",
                  } as React.CSSProperties
                }
              />
              <path
                d="M433.5 143.5 L436.8 146.8 L443 140"
                stroke="var(--coffee)"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={motionEnabled ? "bp11-draw" : undefined}
                style={
                  {
                    "--dash-len": 22,
                    "--draw-dur": "260ms",
                    "--draw-delay": "3780ms",
                  } as React.CSSProperties
                }
              />

              <text
                x="438"
                y="205"
                textAnchor="middle"
                fill="#824B18"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.1"
              >
                DELIVER
              </text>
            </g>

            {/* Travelling caramel dot along path after sequence finishes (hidden under reduced motion) */}
            {motionEnabled && (
              <circle
                cx="0"
                cy="0"
                r="4.5"
                fill="#B9803F"
                className="bp11-traveler"
              />
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
