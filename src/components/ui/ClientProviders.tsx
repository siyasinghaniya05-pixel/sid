"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/ToastProvider";

const BackToTop = dynamic(
  () => import("@/components/layout/BackToTop").then((m) => m.BackToTop),
  { ssr: false }
);

export function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <BackToTop />
    </ToastProvider>
  );
}
