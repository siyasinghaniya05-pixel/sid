"use client";

import Link from "next/link";
import { useMotionPreferences } from "@/lib/motion";

interface FormSuccessCheckProps {
  title: string;
  message: string;
  showHomeLink?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Animated checkmark-in-circle success feedback card shared across forms.
 */
export function FormSuccessCheck({
  title,
  message,
  showHomeLink = true,
  actionLabel,
  onAction,
}: FormSuccessCheckProps) {
  const { motionEnabled } = useMotionPreferences();

  return (
    <div className="form-panel text-center space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D3]">
        <svg
          viewBox="0 0 48 48"
          className="h-12 w-12"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="#B9803F"
            strokeWidth="2"
            className={motionEnabled ? "bp11-draw" : undefined}
            style={
              motionEnabled
                ? ({
                    "--dash-len": 126,
                    "--draw-dur": "420ms",
                    "--draw-delay": "0ms",
                  } as React.CSSProperties)
                : undefined
            }
          />
          <path
            d="M15.5 24.5 L21.5 30.5 L33 18.5"
            stroke="#5C3A21"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={motionEnabled ? "bp11-draw" : undefined}
            style={
              motionEnabled
                ? ({
                    "--dash-len": 32,
                    "--draw-dur": "280ms",
                    "--draw-delay": "240ms",
                  } as React.CSSProperties)
                : undefined
            }
          />
        </svg>
      </div>

      <h3 className="font-heading text-xl font-bold text-[#2B1A12]">{title}</h3>
      <p className="text-sm sm:text-base text-[#6B5848] max-w-md mx-auto">
        {message}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#5C3A21] px-5 py-2.5 text-sm font-semibold text-[#FFFBF5] hover:bg-[#462B17] transition-colors cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
        {showHomeLink && (
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-5 py-2.5 text-sm font-semibold text-[#5C3A21] hover:border-[#B9803F] transition-colors"
          >
            Back to home
          </Link>
        )}
      </div>
    </div>
  );
}
