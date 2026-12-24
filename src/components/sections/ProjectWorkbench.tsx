"use client";

import { useEffect, useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { useInViewOnce } from "@/lib/motion";

export interface ProjectWorkbenchProps {
  activeIndex: number;
  onSelectSheet?: (index: number) => void;
  onPauseChange?: (paused: boolean) => void;
  className?: string;
}

const SHEET_OFFSETS = [
  { x: 24, y: 24 },
  { x: 136, y: 98 },
  { x: 248, y: 174 },
] as const;

export function ProjectWorkbench({
  activeIndex,
  onSelectSheet,
  onPauseChange,
  className = "",
}: ProjectWorkbenchProps) {
  const uid = useId().replace(/:/g, "");
  const labels = siteConfig.servicesWorkbench.labels;
  const { ref, inView, motionEnabled } = useInViewOnce({ threshold: 0.15 });
  const [drawSettled, setDrawSettled] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!motionEnabled || !inView || drawSettled) return;
    const t = window.setTimeout(() => setDrawSettled(true), 4050);
    return () => window.clearTimeout(t);
  }, [motionEnabled, inView, drawSettled]);

  const initialAnimate = motionEnabled && inView && !drawSettled;
  const loopActive = motionEnabled && inView && !tabHidden;

  // Render inactive sheets first, then active sheet last so SVG paint order places it on top.
  // Before initial draw settles, keep natural stack order [2, 1, 0] to avoid DOM reordering mid-draw.
  const paintOrder =
    !motionEnabled || drawSettled
      ? ([0, 1, 2].filter((i) => i !== activeIndex).concat(activeIndex) as number[])
      : [2, 1, 0];

  const getDrawProps = (sheetIdx: number, dashLen: number, innerOffsetMs = 0) => {
    if (!motionEnabled) return {};
    if (drawSettled) return {};
    if (!inView) {
      return {
        style: {
          strokeDasharray: dashLen,
          strokeDashoffset: dashLen,
        } as React.CSSProperties,
      };
    }
    const baseDelay = 300 + sheetIdx * 1200 + innerOffsetMs;
    return {
      className: "pw14-draw",
      style: {
        "--pw-dash": dashLen,
        "--pw-dur": `${Math.max(400, 1200 - innerOffsetMs)}ms`,
        "--pw-delay": `${baseDelay}ms`,
      } as React.CSSProperties,
    };
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => onPauseChange?.(true)}
      onMouseLeave={() => onPauseChange?.(false)}
      onTouchStart={() => onPauseChange?.(true)}
      onTouchEnd={() => onPauseChange?.(false)}
      onTouchCancel={() => onPauseChange?.(false)}
      style={
        {
          "--pw-play": loopActive ? "running" : "paused",
        } as React.CSSProperties
      }
      className={`relative select-none pb-2 pr-2 ${className}`}
    >
      {/* Thin caramel offset frame behind workbench */}
      <div
        aria-hidden="true"
        className="absolute top-2 left-2 right-0 bottom-0 rounded-[10px] border border-[var(--caramel)]"
      />

      {/* Workbench canvas: 200px tall on phone, 480:340 proportional on tablet & desktop */}
      <div className="relative z-10 h-[200px] md:h-auto md:aspect-[480/340] w-full rounded-[10px] border border-[var(--border-tan)] bg-[var(--cream)] overflow-hidden">
        <svg
          viewBox="0 0 480 340"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          role="img"
          aria-label="Illustration: software, hardware, and CAD with simulation deliverables"
          className="h-full w-full"
        >
          <defs aria-hidden="true">
            <pattern
              id={`${uid}-wb-grid`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#B9803F"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <g aria-hidden="true">
            <rect
              x="0"
              y="0"
              width="480"
              height="340"
              fill={`url(#${uid}-wb-grid)`}
            />

            {paintOrder.map((idx) => {
              const offset = SHEET_OFFSETS[idx];
              const isFront = idx === activeIndex;
              const liftY = isFront && motionEnabled ? -6 : 0;
              const enterDelay = idx * 150;
              const cardStroke = isFront ? "#B9803F" : "var(--coffee)";
              const cardStrokeWidth = isFront ? 1.75 : 1.5;

              const enterStyle: React.CSSProperties =
                motionEnabled && !inView && !drawSettled
                  ? { opacity: 0, transform: "translate3d(0, 12px, 0)" }
                  : initialAnimate
                    ? ({
                        "--pw-enter-delay": `${enterDelay}ms`,
                      } as React.CSSProperties)
                    : {};

              return (
                <g
                  key={idx}
                  transform={`translate(${offset.x}, ${offset.y + liftY})`}
                  onClick={() => {
                    setDrawSettled(true);
                    onSelectSheet?.(idx);
                  }}
                  style={{
                    transition: motionEnabled
                      ? "transform 240ms ease-out"
                      : undefined,
                  }}
                >
                  <g
                    className={initialAnimate ? "pw14-sheet-enter" : undefined}
                    style={enterStyle}
                  >
                    {/* Sheet backing card in Ivory */}
                    <rect
                      x="0"
                      y="0"
                      width="206"
                      height="140"
                      rx="6"
                      fill="var(--ivory)"
                      stroke={cardStroke}
                      strokeWidth={cardStrokeWidth}
                    />

                    {/* Sheet 0: SOFTWARE */}
                    {idx === 0 && (
                      <>
                        {/* Code window frame */}
                        <rect
                          x="14"
                          y="14"
                          width="178"
                          height="90"
                          rx="4"
                          fill="var(--ivory)"
                          stroke="var(--espresso)"
                          strokeWidth="1.5"
                          {...getDrawProps(0, 540, 0)}
                        />
                        <line
                          x1="14"
                          y1="30"
                          x2="192"
                          y2="30"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          {...getDrawProps(0, 180, 120)}
                        />
                        <circle cx="24" cy="22" r="2.2" fill="#B9803F" />
                        <circle cx="32" cy="22" r="2.2" fill="#B9803F" />
                        <circle cx="40" cy="22" r="2.2" fill="#B9803F" />

                        {/* Three skeleton code lines */}
                        <line
                          x1="24"
                          y1="46"
                          x2="84"
                          y2="46"
                          stroke="var(--espresso)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          {...getDrawProps(0, 62, 220)}
                        />
                        <line
                          x1="24"
                          y1="60"
                          x2="72"
                          y2="60"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          {...getDrawProps(0, 50, 320)}
                        />
                        <line
                          x1="24"
                          y1="74"
                          x2="88"
                          y2="74"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          {...getDrawProps(0, 66, 420)}
                        />
                        {/* Blinking cursor (only on front sheet) */}
                        <line
                          x1="77"
                          y1="56"
                          x2="77"
                          y2="64"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          className={
                            isFront && motionEnabled && drawSettled
                              ? "pw14-cursor-loop"
                              : isFront && !motionEnabled
                                ? "opacity-100"
                                : "opacity-0"
                          }
                        />

                        {/* Divider + Small dashboard bar & line chart */}
                        <line
                          x1="102"
                          y1="38"
                          x2="102"
                          y2="94"
                          stroke="var(--border-tan)"
                          strokeWidth="1.25"
                        />
                        <rect
                          x="114"
                          y="72"
                          width="12"
                          height="20"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          {...getDrawProps(0, 64, 480)}
                        />
                        <rect
                          x="134"
                          y="60"
                          width="12"
                          height="32"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          {...getDrawProps(0, 88, 540)}
                        />
                        <rect
                          x="154"
                          y="66"
                          width="12"
                          height="26"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          {...getDrawProps(0, 76, 600)}
                        />
                        <path
                          d="M114 64 L136 48 L156 54 L178 40"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={
                            isFront && motionEnabled && drawSettled
                              ? "pw14-chart-loop"
                              : undefined
                          }
                          {...(!drawSettled ? getDrawProps(0, 84, 650) : {})}
                        />
                      </>
                    )}

                    {/* Sheet 1: HARDWARE */}
                    {idx === 1 && (
                      <>
                        {/* PCB outline */}
                        <rect
                          x="18"
                          y="14"
                          width="170"
                          height="90"
                          rx="4"
                          fill="var(--ivory)"
                          stroke="var(--espresso)"
                          strokeWidth="1.5"
                          {...getDrawProps(1, 520, 0)}
                        />
                        {/* Corner mounting pads */}
                        <circle
                          cx="26"
                          cy="22"
                          r="2.5"
                          stroke="#B9803F"
                          strokeWidth="1.4"
                        />
                        <circle
                          cx="180"
                          cy="22"
                          r="2.5"
                          stroke="#B9803F"
                          strokeWidth="1.4"
                        />
                        <circle
                          cx="26"
                          cy="96"
                          r="2.5"
                          stroke="#B9803F"
                          strokeWidth="1.4"
                        />
                        <circle
                          cx="180"
                          cy="96"
                          r="2.5"
                          stroke="#B9803F"
                          strokeWidth="1.4"
                        />

                        {/* PCB traces */}
                        <path
                          d="M28 60 H68 L84 76 H136 M48 40 H78 L86 48 M120 48 H148 L158 38 M120 64 H166 V84"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          {...getDrawProps(1, 280, 180)}
                        />

                        {/* Central IC chip outline + pins */}
                        <rect
                          x="86"
                          y="42"
                          width="34"
                          height="34"
                          rx="2.5"
                          fill="var(--ivory)"
                          stroke="var(--espresso)"
                          strokeWidth="1.5"
                          {...getDrawProps(1, 140, 380)}
                        />
                        <path
                          d="M80 51H86 M80 59H86 M80 67H86 M120 51H126 M120 59H126 M120 67H126"
                          stroke="var(--coffee)"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          {...getDrawProps(1, 40, 520)}
                        />

                        {/* Two small nodes */}
                        <circle
                          cx="28"
                          cy="60"
                          r="3.2"
                          fill="var(--ivory)"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="136"
                          cy="76"
                          r="3.2"
                          fill="var(--ivory)"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                        />

                        {/* Traveling caramel dot on trace (front sheet only) */}
                        {isFront && motionEnabled && drawSettled && (
                          <circle
                            cx="0"
                            cy="0"
                            r="3.4"
                            fill="#B9803F"
                            className="pw14-pcb-dot"
                          />
                        )}
                      </>
                    )}

                    {/* Sheet 2: CAD & SIMULATION */}
                    {idx === 2 && (
                      <>
                        {/* Wireframe gear / mechanical part */}
                        <path
                          d="M52 24 H62 L64 31 L70 34 L76 30 L83 37 L79 43 L82 49 L89 51 V61 L82 63 L79 69 L83 75 L76 82 L70 78 L64 81 L62 88 H52 L50 81 L44 78 L38 82 L31 75 L35 69 L32 63 L25 61 V51 L32 49 L35 43 L31 37 L38 30 L44 34 L50 31 Z"
                          fill="var(--ivory)"
                          stroke="var(--espresso)"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                          {...getDrawProps(2, 270, 0)}
                        />
                        <circle
                          cx="57"
                          cy="56"
                          r="11"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          {...getDrawProps(2, 70, 260)}
                        />
                        {/* Dimension line + pulsing ticks */}
                        <line
                          x1="28"
                          y1="97"
                          x2="86"
                          y2="97"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          {...getDrawProps(2, 60, 420)}
                        />
                        <path
                          d="M28 93 V101 M86 93 V101"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          className={
                            isFront && motionEnabled && drawSettled
                              ? "pw14-dim-pulse"
                              : undefined
                          }
                        />

                        {/* Contour / Wave plot axes + wave outline */}
                        <path
                          d="M112 24 V92 H186"
                          stroke="var(--coffee)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          {...getDrawProps(2, 144, 340)}
                        />
                        <line
                          x1="112"
                          y1="58"
                          x2="184"
                          y2="58"
                          stroke="var(--border-tan)"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                        />
                        <path
                          d="M114 70 C124 34, 134 34, 146 60 C158 86, 168 86, 184 42"
                          stroke="#B9803F"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          className={
                            isFront && motionEnabled && drawSettled
                              ? "pw14-wave-loop"
                              : undefined
                          }
                          {...(!drawSettled ? getDrawProps(2, 110, 560) : {})}
                        />
                      </>
                    )}

                    {/* Caramel uppercase stage label */}
                    <text
                      x="103"
                      y="126"
                      textAnchor="middle"
                      fill="#824B18"
                      fontSize="10.5"
                      fontWeight="600"
                      letterSpacing="1.1"
                    >
                      {labels[idx]}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
