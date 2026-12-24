"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMotionPreferences } from "@/lib/motion";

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

/**
 * Faint caramel blueprint schematic (circuit traces, thin gear outline,
 * pulsing nodes, and "120" measurement dimension ticks).
 * Hidden on phone, 60% size on tablet, full max-w-[520px] aligned right on desktop.
 */
export function HeroBlueprintSvg({ className = "" }: { className?: string }) {
  const isTabletOrDesktop = useSyncExternalStore(
    subscribeMinMd,
    getMinMdSnapshot,
    () => false
  );
  const { motionEnabled } = useMotionPreferences();
  const svgRef = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    if (!isTabletOrDesktop) return;
    const el = svgRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isTabletOrDesktop]);

  useEffect(() => {
    if (!isTabletOrDesktop) return;
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [isTabletOrDesktop]);

  if (!isTabletOrDesktop) {
    return null;
  }

  const loopActive = motionEnabled && inView && !tabHidden;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 520 340"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none w-full max-w-[520px] text-[#B9803F] opacity-[0.28] ${className}`}
      style={
        {
          "--bp-play": loopActive ? "running" : "paused",
        } as React.CSSProperties
      }
    >
      {/* 1. Right-angle circuit traces drawing sequentially (0..1.5s) */}
      <path
        d="M28 72 H132 V124 H216"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={motionEnabled ? "blueprint-draw" : undefined}
        style={
          {
            "--dash-len": 240,
            "--draw-dur": "900ms",
            "--draw-delay": "0ms",
          } as React.CSSProperties
        }
      />
      <path
        d="M52 248 H156 V196 H262 V146"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={motionEnabled ? "blueprint-draw" : undefined}
        style={
          {
            "--dash-len": 320,
            "--draw-dur": "1000ms",
            "--draw-delay": "350ms",
          } as React.CSSProperties
        }
      />
      <path
        d="M216 124 H290 V222 H428 V174 H492"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={motionEnabled ? "blueprint-draw" : undefined}
        style={
          {
            "--dash-len": 400,
            "--draw-dur": "1100ms",
            "--draw-delay": "700ms",
          } as React.CSSProperties
        }
      />

      {/* 2. Thin engineering gear outline overlapping traces (950..2100ms) */}
      <g>
        <circle
          cx="352"
          cy="142"
          r="46"
          stroke="currentColor"
          strokeWidth="1.35"
          className={motionEnabled ? "blueprint-draw" : undefined}
          style={
            {
              "--dash-len": 300,
              "--draw-dur": "950ms",
              "--draw-delay": "950ms",
            } as React.CSSProperties
          }
        />
        <circle
          cx="352"
          cy="142"
          r="18"
          stroke="currentColor"
          strokeWidth="1.2"
          className={motionEnabled ? "blueprint-draw" : undefined}
          style={
            {
              "--dash-len": 130,
              "--draw-dur": "700ms",
              "--draw-delay": "1200ms",
            } as React.CSSProperties
          }
        />
        <path
          d="M346 84 H358 L361 95 M343 95 L346 84 M346 200 H358 L361 189 M343 189 L346 200 M294 136 V148 L305 151 M305 133 L294 136 M410 136 V148 L399 151 M399 133 L410 136 M307 97 L315 89 L324 98 M314 106 L307 97 M397 187 L389 195 L380 186 M390 178 L397 187 M389 89 L397 97 L388 106 M380 98 L389 89 M315 195 L307 187 L316 178 M324 186 L315 195"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={motionEnabled ? "blueprint-draw" : undefined}
          style={
            {
              "--dash-len": 380,
              "--draw-dur": "1000ms",
              "--draw-delay": "1350ms",
            } as React.CSSProperties
          }
        />
      </g>

      {/* 3. Small circuit node circles pulsing softly after draw completes */}
      {[
        { cx: 28, cy: 72, delay: "2500ms" },
        { cx: 216, cy: 124, delay: "2900ms" },
        { cx: 156, cy: 196, delay: "3300ms" },
        { cx: 290, cy: 222, delay: "3700ms" },
        { cx: 428, cy: 174, delay: "4100ms" },
        { cx: 492, cy: 174, delay: "4500ms" },
      ].map((node, i) => (
        <circle
          key={i}
          cx={node.cx}
          cy={node.cy}
          r="4.2"
          fill="currentColor"
          className={motionEnabled ? "blueprint-pulse" : undefined}
          style={
            motionEnabled
              ? ({
                  "--pulse-delay": node.delay,
                  animationPlayState: loopActive ? "running" : "paused",
                } as React.CSSProperties)
              : undefined
          }
        />
      ))}

      {/* 4. Arrow-ended measurement dimension line & "120" tick label fading in last */}
      <g
        style={
          motionEnabled
            ? {
                opacity: inView ? 1 : 0,
                transition: "opacity 500ms ease-out 2100ms",
              }
            : undefined
        }
      >
        <line
          x1="288"
          y1="268"
          x2="428"
          y2="268"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <line
          x1="288"
          y1="258"
          x2="288"
          y2="278"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <line
          x1="428"
          y1="258"
          x2="428"
          y2="278"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M296 264 L288 268 L296 272 M420 264 L428 268 L420 272"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="358"
          y="262"
          textAnchor="middle"
          fontFamily="monospace"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
        >
          120
        </text>
      </g>
    </svg>
  );
}
