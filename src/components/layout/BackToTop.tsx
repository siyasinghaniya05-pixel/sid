"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed bottom-20 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#DDD0BC] bg-[#FFFBF5] text-[#5C3A21] shadow-[0_6px_18px_rgba(43,26,18,0.14)] hover:border-[#A8692B] hover:bg-[#EDE3D3] hover:scale-[1.06] active:scale-[0.96] transition-all duration-200 cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
