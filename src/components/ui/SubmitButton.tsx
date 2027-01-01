"use client";

import type { ReactNode } from "react";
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
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={isSubmitting || isSent}
      className={className}
    >
      {isSent ? (
        <span key="sent" className="inline-flex items-center gap-2 animate-check-pop">
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>Sent</span>
        </span>
      ) : isSubmitting ? (
        <span key="submitting" className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{submittingLabel}</span>
        </span>
      ) : (
        <span key="idle" className="inline-flex items-center gap-2">
          {idleIcon}
          <span>{idleLabel}</span>
        </span>
      )}
    </Button>
  );
}
