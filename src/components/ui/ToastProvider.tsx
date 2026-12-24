"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

interface ToastContextValue {
  showToast: (
    message: string,
    variant?: ToastVariant,
    action?: ToastAction
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      variant: ToastVariant = "success",
      action?: ToastAction
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant, action }]);
      window.setTimeout(
        () => {
          dismiss(id);
        },
        action ? 7000 : 4000
      );
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed top-20 right-4 z-[70] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const Icon =
              toast.variant === "error"
                ? AlertCircle
                : toast.variant === "info"
                  ? Info
                  : CheckCircle2;

            return (
              <motion.div
                key={toast.id}
                layout
                drag={shouldReduceMotion ? false : "x"}
                dragConstraints={{ left: 0, right: 160 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 60) dismiss(toast.id);
                }}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 32 }
                }
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 40 }
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={() => dismiss(toast.id)}
                role="status"
                className={`pointer-events-auto cursor-pointer flex items-start gap-3 rounded-[10px] border px-4 py-3 shadow-[0_10px_24px_rgba(43,26,18,0.14)] ${
                  toast.variant === "error"
                    ? "bg-[#FFFBF5] border-rose-300 text-rose-800"
                    : toast.variant === "info"
                      ? "bg-[#FFFBF5] border-[#D9A05B] text-[#2B1A12]"
                      : "bg-[#2B1A12] border-[#D9A05B]/50 text-[#F7F1E8]"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    toast.variant === "error"
                      ? "text-rose-600"
                      : toast.variant === "info"
                        ? "text-[#A8692B]"
                        : "text-[#D9A05B]"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex-1 flex items-center justify-between gap-2.5 min-w-0">
                  <p className="text-sm font-medium leading-snug">
                    {toast.message}
                  </p>
                  {toast.action && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.action?.onClick();
                        dismiss(toast.id);
                      }}
                      className="shrink-0 rounded-[4px] bg-[#5C3A21] px-2.5 py-1 text-xs font-semibold text-[#FFFBF5] hover:bg-[#A8692B] transition-colors cursor-pointer"
                    >
                      {toast.action.label}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismiss(toast.id);
                  }}
                  aria-label="Dismiss notification"
                  className="opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
