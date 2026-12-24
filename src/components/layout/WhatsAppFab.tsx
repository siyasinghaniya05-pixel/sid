"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";

export function WhatsAppFab({
  whatsappNumber,
  companyName = siteConfig.name,
}: {
  whatsappNumber?: string;
  companyName?: string;
}) {
  const pathname = usePathname();
  const [hovered, setHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  if (pathname?.startsWith("/admin")) return null;

  const digits = (whatsappNumber ?? "").replace(/\D/g, "");
  if (!digits) return null;

  const prefillText = `Hello ${companyName}, I visited your website and would like to inquire about your projects or workshops.`;
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(prefillText)}`;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 6 }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }
            }
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="hidden sm:inline-flex items-center rounded-[4px] border border-[#DDD0BC] bg-[#2B1A12] px-3 py-1.5 text-xs font-medium text-[#F7F1E8] shadow-md whitespace-nowrap pointer-events-none"
          >
            Chat with us
          </motion.span>
        )}
      </AnimatePresence>

      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat with us"
        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3A6B4C] text-[#FFFBF5] shadow-[0_6px_18px_rgba(43,26,18,0.22)] hover:bg-[#2B1A12] transition-colors"
      >
        <MessageCircle className="h-[22px] w-[22px]" aria-hidden="true" />
      </motion.a>
    </div>
  );
}
