"use client";

import { useEffect } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { WorkshopPhoto } from "@/types/database";

export interface OriginOffset {
  x: number;
  y: number;
  scale: number;
}

interface WorkshopsLightboxProps {
  photos: WorkshopPhoto[];
  activeIndex: number | null;
  originOffset: OriginOffset;
  onChangeIndex: (next: number | null) => void;
}

export function WorkshopsLightbox({
  photos,
  activeIndex,
  originOffset,
  onChangeIndex,
}: WorkshopsLightboxProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChangeIndex(null);
      if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % photos.length);
      }
      if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length, onChangeIndex]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Workshop photo lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1A12]/80 p-4 backdrop-blur-xs"
          onClick={() => onChangeIndex(null)}
        >
          <m.div
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: originOffset.x,
                    y: originOffset.y,
                    scale: originOffset.scale,
                  }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, x: 0, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: originOffset.x,
                    y: originOffset.y,
                    scale: originOffset.scale,
                  }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-3xl rounded-[10px] bg-[#FFFBF5] border border-[#DDD0BC] p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onChangeIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#2B1A12]/80 text-[#FFFBF5] hover:bg-[#5C3A21] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[#2B1A12]">
              <AnimatePresence mode="wait">
                <m.div
                  key={activePhoto.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activePhoto.image_url}
                    alt={activePhoto.alt_text || activePhoto.caption}
                    fill
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-contain"
                  />
                </m.div>
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 px-1">
              <p className="text-sm sm:text-base font-medium text-[#2B1A12]">
                {activePhoto.caption}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    onChangeIndex(
                      (activeIndex - 1 + photos.length) % photos.length
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#DDD0BC] text-[#2B1A12] hover:bg-[#EDE3D3] active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    onChangeIndex((activeIndex + 1) % photos.length)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#DDD0BC] text-[#2B1A12] hover:bg-[#EDE3D3] active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
      </AnimatePresence>
    </LazyMotion>
  );
}
