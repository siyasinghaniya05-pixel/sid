"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Expand, Quote } from "lucide-react";
import type { WorkshopPhoto, WorkshopQuote } from "@/types/database";
import { Card } from "@/components/ui/Card";
import type { OriginOffset } from "@/components/sections/WorkshopsLightbox";

const WorkshopsLightbox = dynamic(
  () =>
    import("@/components/sections/WorkshopsLightbox").then(
      (m) => m.WorkshopsLightbox
    ),
  { ssr: false }
);

interface WorkshopsGalleryClientProps {
  photos: WorkshopPhoto[];
  quotes: WorkshopQuote[];
}

export function WorkshopsGalleryClient({
  photos,
  quotes,
}: WorkshopsGalleryClientProps) {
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
    const scale = Math.max(
      0.25,
      Math.min(0.85, rect.width / estimatedDialogWidth)
    );

    setOriginOffset({
      x: thumbCx - cx,
      y: thumbCy - cy,
      scale,
    });
    setActiveIndex(idx);
  };

  const topPhotos = photos.slice(0, 3);
  const bottomPhotos = photos.slice(3);

  const hasPhotos = photos.length > 0;
  const hasQuotes = quotes.length > 0;

  if (!hasPhotos && !hasQuotes) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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
                  src={topPhotos[0].thumbnail_url || topPhotos[0].image_url}
                  alt={topPhotos[0].alt_text || topPhotos[0].caption}
                  fill
                  loading="lazy"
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
                    src={photo.thumbnail_url || photo.image_url}
                    alt={photo.alt_text || photo.caption}
                    fill
                    loading="lazy"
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
                    src={photo.thumbnail_url || photo.image_url}
                    alt={photo.alt_text || photo.caption}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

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

      {activeIndex !== null && (
        <WorkshopsLightbox
          photos={photos}
          activeIndex={activeIndex}
          originOffset={originOffset}
          onChangeIndex={setActiveIndex}
        />
      )}
    </div>
  );
}
