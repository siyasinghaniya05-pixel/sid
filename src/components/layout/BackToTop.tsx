"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useMotionPreferences } from "@/lib/motion";

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function BackToTop() {
  const { motionEnabled } = useMotionPreferences();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;
    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setVisible(scrollTop > 400);
      setProgress(ratio);
      rafId = null;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: motionEnabled ? "smooth" : "auto",
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-20 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#FFFBF5] text-[#5C3A21] shadow-[0_6px_18px_rgba(43,26,18,0.14)] hover:bg-[#EDE3D3] transition-all duration-200 ease-out cursor-pointer ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        className="pointer-events-none absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="#DDD0BC"
          strokeWidth="2"
        />
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="#A8692B"
          strokeWidth="2"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          strokeLinecap="round"
        />
      </svg>
      <ArrowUp className="relative z-10 h-4 w-4" aria-hidden="true" />
    </button>
  );
}
