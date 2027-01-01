"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useInViewOnce, useMotionPreferences } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  className?: string;
  /** Disable on phone (< 640px) if needed */
  desktopOnly?: boolean;
}

export function Reveal({
  children,
  delay = 0,
  duration = 400,
  y = 12,
  x = 0,
  className = "",
  desktopOnly = false,
}: RevealProps) {
  const { ref, inView, motionEnabled } = useInViewOnce();
  const { isPhone } = useMotionPreferences();

  const effectiveActive = motionEnabled && !(desktopOnly && isPhone);
  const clampedDuration = isPhone ? Math.min(duration, 300) : duration;
  const clampedDelay = isPhone ? Math.min(delay, 160) : delay;

  return (
    <div
      ref={ref}
      style={
        effectiveActive && inView
          ? ({
              "--rev-x": `${x}px`,
              "--rev-y": `${y}px`,
              animation: `reveal-slide ${clampedDuration}ms cubic-bezier(0, 0, 0.2, 1) ${clampedDelay}ms both`,
            } as React.CSSProperties)
          : undefined
      }
      className={className}
    >
      {children}
    </div>
  );
}

const noopSubscribe = () => () => {};
const getTrue = () => true;
const getFalse = () => false;
export function FadeIn({
  children,
  delay = 0,
  className = "",
  yOffset = 12,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  yOffset?: number;
}) {
  return (
    <Reveal
      delay={Math.round(delay * 1000)}
      duration={350}
      y={yOffset}
      className={className}
    >
      {children}
    </Reveal>
  );
}

interface DrawLineProps {
  direction?: "horizontal" | "vertical";
  delay?: number;
  duration?: number;
  className?: string;
  colorClass?: string;
  /** Controlled trigger override (if omitted, uses viewport entry) */
  active?: boolean;
}

export function DrawLine({
  direction = "horizontal",
  delay = 0,
  duration = 500,
  className = "",
  colorClass = "bg-[#A8692B]",
  active,
}: DrawLineProps) {
  const { ref, inView, motionEnabled } = useInViewOnce();
  const isDrawn = active !== undefined ? !motionEnabled || active : inView;
  const isHoriz = direction === "horizontal";

  return (
    <div ref={ref} className={`overflow-hidden ${className}`} aria-hidden="true">
      <span
        style={
          motionEnabled
            ? {
                transitionProperty: "clip-path, transform, opacity",
                transitionDuration: `${duration}ms`,
                transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
                transitionDelay: `${delay}ms`,
                clipPath: isDrawn
                  ? "inset(0 0 0 0)"
                  : isHoriz
                    ? "inset(0 100% 0 0)"
                    : "inset(0 0 100% 0)",
              }
            : undefined
        }
        className={`block h-full w-full ${colorClass}`}
      />
    </div>
  );
}

interface MarqueeProps {
  items: string[];
  desktopSeconds?: number;
  mobileSeconds?: number;
  className?: string;
}

export function Marquee({
  items,
  desktopSeconds = 40,
  mobileSeconds = 30,
  className = "",
}: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { motionEnabled, isPhone } = useMotionPreferences();
  const mounted = useSyncExternalStore(noopSubscribe, getTrue, getFalse);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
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

  const loopDuration = isPhone ? mobileSeconds : desktopSeconds;
  const shouldPlay = motionEnabled && inView && !tabHidden && !paused;

  if (!motionEnabled) {
    return (
      <div
        ref={containerRef}
        className={`flex flex-wrap items-center gap-2 py-1 ${className}`}
      >
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-3 py-1 text-xs font-medium text-[#2B1A12] whitespace-nowrap"
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      className={`relative overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${className}`}
      aria-label="Engineering tools marquee"
    >
      <div
        style={{
          animationDuration: `${loopDuration}s`,
          animationPlayState: shouldPlay ? "running" : "paused",
        }}
        className="flex w-max items-center gap-2.5 marquee-rtl"
      >
        {(mounted && inView ? [0, 1] : [0]).map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 || undefined}
            className="flex shrink-0 items-center gap-2.5 pr-2.5"
          >
            {items.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="domain-chip px-3 py-1 text-xs"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface SpotlightProps {
  children: ReactNode;
  className?: string;
}

export function Spotlight({ children, className = "" }: SpotlightProps) {
  const { motionEnabled, isFinePointer, isPhone } = useMotionPreferences();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const active = motionEnabled && isFinePointer && !isPhone;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!active || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      wrapperRef.current?.style.setProperty("--spot-x", `${x}px`);
      wrapperRef.current?.style.setProperty("--spot-y", `${y}px`);
      wrapperRef.current?.style.setProperty("--spot-opacity", "1");
    });
  };

  const handleMouseLeave = () => {
    if (!wrapperRef.current) return;
    wrapperRef.current.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group/spot relative ${className}`}
    >
      {active && (
        <span
          aria-hidden="true"
          style={{
            opacity: "var(--spot-opacity, 0)",
            background:
              "radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255, 251, 245, 0.12), transparent 72%)",
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200"
        />
      )}
      {children}
    </div>
  );
}
