"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

interface SubmitButtonProps {
  isSubmitting: boolean;
  isSent: boolean;
  idleLabel: string;
  submittingLabel: string;
  idleIcon?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function SubmitButton({
  isSubmitting,
  isSent,
  idleLabel,
  submittingLabel,
  idleIcon,
  variant = "primary",
  size = "lg",
  className = "",
}: SubmitButtonProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={isSubmitting || isSent}
      className={className}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isSent ? (
          <motion.span
            key="sent"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="inline-flex items-center gap-2"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Sent</span>
          </motion.span>
        ) : isSubmitting ? (
          <motion.span
            key="submitting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{submittingLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="inline-flex items-center gap-2"
          >
            {idleIcon}
            <span>{idleLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}
