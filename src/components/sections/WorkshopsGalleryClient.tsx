"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Quote, X } from "lucide-react";
import type { WorkshopPhoto, WorkshopQuote } from "@/types/database";
import { Card } from "@/components/ui/Card";

interface WorkshopsGalleryClientProps {
  photos: WorkshopPhoto[];
  quotes: WorkshopQuote[];
}

interface OriginOffset {
  x: number;
  y: number;
  scale: number;
}

export function WorkshopsGalleryClient({
  photos,
  quotes,
}: WorkshopsGalleryClientProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [originOffset, setOriginOffset] = useState<OriginOffset>({
    x: 0,
    y: 0,
    scale: 0.9,
  });

  const openLightbox = (idx: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const thumbCx = rect.left + rect.width / 2;
    const thumbCy = rect.top + rect.height / 2;
    const estimatedDialogWidth = Math.min(768, window.innerWidth - 32);
    const scale = Math.max(0.25, Math.min(0.85, rect.width / estimatedDialogWidth));

    setOriginOffset({
      x: thumbCx - cx,
      y: thumbCy - cy,
      scale,
    });
    setActiveIndex(idx);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;
  const topPhotos = photos.slice(0, 3);
  const bottomPhotos = photos.slice(3);

  const hasPhotos = photos.length > 0;
  const hasQuotes = quotes.length > 0;

  if (!hasPhotos && !hasQuotes) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Photo Gallery (only rendered when photos exist) */}
      {hasPhotos && (
        <div
          className={`${
            hasQuotes ? "lg:col-span-7" : "lg:col-span-12"
          } flex flex-col gap-4`}
        >
          {topPhotos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={(e) => openLightbox(0, e.currentTarget)}
                className="group relative sm:col-span-2 sm:row-span-2 min-h-[240px] sm:min-h-[320px] overflow-hidden rounded-[10px] border border-[#DDD0BC] bg-[#2B1A12] text-left shadow-[0_2px_10px_rgba(43,26,18,0.06)] hover:border-[#A8692B] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Image
                  src={topPhotos[0].image_url}
                  alt={topPhotos[0].alt_text || topPhotos[0].caption}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-[4px] bg-[#2B1A12]/85 px-2.5 py-1 text-xs font-medium text-[#FFFBF5]">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lightbox</span>
                </span>
              </button>

              {topPhotos.slice(1).map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={(e) => openLightbox(idx + 1, e.currentTarget)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[#DDD0BC] bg-[#2B1A12] text-left shadow-[0_2px_10px_rgba(43,26,18,0.06)] hover:border-[#A8692B] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Image
                    src={photo.image_url}
                    alt={photo.alt_text || photo.caption}
                    fill
                    sizes="(max-width: 640px) 100vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}

          {bottomPhotos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {bottomPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={(e) => openLightbox(idx + 3, e.currentTarget)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[#DDD0BC] bg-[#2B1A12] text-left shadow-[0_2px_10px_rgba(43,26,18,0.06)] hover:border-[#A8692B] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Image
                    src={photo.image_url}
                    alt={photo.alt_text || photo.caption}
                    fill
                    sizes="(max-width: 640px) 100vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Feedback Quotes (only rendered when quotes exist) */}
      {hasQuotes && (
        <div
          className={`${
            hasPhotos
              ? "lg:col-span-5 flex flex-col gap-5"
              : "lg:col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          }`}
        >
          {quotes.map((item) => (
            <Card
              key={item.id}
              variant="light"
              className="p-6 sm:p-7 flex flex-col justify-between gap-4"
            >
              <Quote className="h-5 w-5 text-[#A8692B]" aria-hidden="true" />

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#2B1A12]/90">
                “{item.quote}”
              </p>

              <div className="border-t border-[#DDD0BC] pt-3">
                <p className="text-sm font-semibold text-[#2B1A12]">
                  {item.author_label}
                </p>
                <p className="text-xs text-[#6B5848]">
                  {item.institution_label}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Lightbox Modal with Zoom-from-Thumbnail & Swipe Navigation */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Workshop photo lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1A12]/80 p-4 backdrop-blur-xs"
            onClick={() => setActiveIndex(null)}
          >
            <motion.div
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
              drag={shouldReduceMotion ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) {
                  setActiveIndex((activeIndex + 1) % photos.length);
                } else if (info.offset.x > 60) {
                  setActiveIndex(
                    (activeIndex - 1 + photos.length) % photos.length
                  );
                }
              }}
              className="relative w-full max-w-3xl rounded-[10px] bg-[#FFFBF5] border border-[#DDD0BC] p-4 sm:p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#2B1A12]/80 text-[#FFFBF5] hover:bg-[#5C3A21] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[#2B1A12]">
                <AnimatePresence mode="wait">
                  <motion.div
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
                  </motion.div>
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
                      setActiveIndex(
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
                      setActiveIndex((activeIndex + 1) % photos.length)
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#DDD0BC] text-[#2B1A12] hover:bg-[#EDE3D3] active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
