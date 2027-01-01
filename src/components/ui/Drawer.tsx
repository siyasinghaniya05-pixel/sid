"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useMotionPreferences } from "@/lib/motion";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Responsive slide-over drawer (right edge on desktop, swipe-down bottom sheet on phone).
 * Traps keyboard focus while open and restores focus to the trigger element on close.
 */
export function Drawer({ open, onClose, title, children }: DrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dragStartY = useRef<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const { motionEnabled, isPhone } = useMotionPreferences();

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (first ?? panel).focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (nodes.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch justify-end bg-[#2B1A12]/50 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          if (!isPhone) return;
          dragStartY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(e) => {
          if (!isPhone || dragStartY.current === null) return;
          const delta = (e.touches[0]?.clientY ?? 0) - dragStartY.current;
          if (delta > 0) setDragOffsetY(delta);
        }}
        onTouchEnd={() => {
          if (dragOffsetY > 75) {
            setDragOffsetY(0);
            dragStartY.current = null;
            onClose();
          } else {
            setDragOffsetY(0);
            dragStartY.current = null;
          }
        }}
        style={{
          transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
        }}
        className={`relative w-full md:max-w-xl max-h-[90vh] md:max-h-none md:h-full overflow-y-auto bg-[#FFFBF5] border-t md:border-t-0 md:border-l border-[#DDD0BC] rounded-t-[16px] md:rounded-none shadow-2xl focus:outline-none ${
          motionEnabled
            ? isPhone
              ? "drawer-sheet-in"
              : "drawer-right-in"
            : ""
        }`}
      >
        {/* Mobile swipe indicator */}
        <div
          aria-hidden="true"
          className="md:hidden mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#DDD0BC]"
        />

        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#DDD0BC] bg-[#FFFBF5] px-6 py-4">
          <h2
            id={titleId}
            className="font-heading text-lg font-bold text-[#2B1A12] truncate"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#DDD0BC] text-[#5C3A21] hover:bg-[#EDE3D3] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
