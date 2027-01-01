"use client";

import {
  forwardRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "teal"
  | "navy"
  | "outline-light"
  | "outline-dark"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "btn-light-sweep bg-[#5C3A21] text-[#F7F1E8] border border-transparent hover:bg-[#462B17] disabled:hover:bg-[#5C3A21]",
  teal: "bg-[#D9A05B] text-[#2B1A12] font-semibold border border-transparent hover:bg-[#C68B45] disabled:hover:bg-[#D9A05B]",
  navy: "bg-[#2B1A12] text-[#F7F1E8] border border-transparent hover:bg-[#1D110C] disabled:hover:bg-[#2B1A12]",
  "outline-light":
    "bg-transparent text-[#F7F1E8] border border-[#F7F1E8]/40 hover:bg-[#F7F1E8]/10 hover:border-[#F7F1E8] disabled:hover:bg-transparent",
  "outline-dark":
    "bg-transparent text-[#5C3A21] border border-[#5C3A21] hover:bg-[#EDE3D3] disabled:hover:bg-transparent",
  ghost:
    "bg-transparent text-[#F7F1E8] border border-transparent hover:bg-white/10 disabled:hover:bg-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-4 py-2.5 text-sm rounded-[4px] gap-1.5",
  md: "px-5 py-2.5 text-base rounded-[4px] gap-2",
  lg: "px-7 py-3 text-base rounded-[4px] gap-2",
};

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  "aria-label"?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      className = "",
      children,
      ...rest
    },
    ref
  ) {
    const [ripples, setRipples] = useState<Ripple[]>([]);

    const spawnRipple = (
      clientX: number,
      clientY: number,
      currentTarget: HTMLElement
    ) => {
      if (variant !== "primary") return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const rect = currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const x = clientX ? clientX - rect.left : rect.width / 2;
      const y = clientY ? clientY - rect.top : rect.height / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 260);
    };

    const arrowHoverClass =
      "[&_.lucide-arrow-right]:transition-transform [&_.lucide-arrow-right]:duration-200 [&_.lucide-arrow-right]:ease-out hover:[&_.lucide-arrow-right]:translate-x-1 disabled:hover:[&_.lucide-arrow-right]:translate-x-0";

    const base =
      "relative overflow-hidden inline-flex min-h-[44px] items-center justify-center font-medium transition-all duration-200 ease-out cursor-pointer select-none active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

    const classes = `${base} ${arrowHoverClass} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

    const rippleLayer =
      variant === "primary" &&
      ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            backgroundColor: "rgba(217, 160, 91, 0.22)",
          }}
          className="pointer-events-none absolute rounded-full animate-btn-ripple"
        />
      ));

    if ("href" in rest && rest.href !== undefined) {
      const { href, target, rel, onClick, "aria-label": ariaLabel } = rest;
      const isExternal =
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");

      if (isExternal) {
        return (
          <a
            href={href}
            target={target}
            rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
            onClick={(e) => {
              spawnRipple(e.clientX, e.clientY, e.currentTarget);
              onClick?.(e);
            }}
            aria-label={ariaLabel}
            className={classes}
          >
            {rippleLayer}
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {children}
            </span>
          </a>
        );
      }

      return (
        <Link
          href={href}
          prefetch={false}
          onClick={(e) => {
            spawnRipple(e.clientX, e.clientY, e.currentTarget);
            onClick?.(e);
          }}
          aria-label={ariaLabel}
          className={classes}
        >
          {rippleLayer}
          <span className="relative z-10 inline-flex items-center justify-center gap-2">
            {children}
          </span>
        </Link>
      );
    }

    const { onClick, disabled, ...buttonProps } =
      rest as ButtonHTMLAttributes<HTMLButtonElement>;
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        onClick={(e) => {
          if (!isDisabled) {
            spawnRipple(e.clientX, e.clientY, e.currentTarget);
          }
          onClick?.(e);
        }}
        className={classes}
        {...buttonProps}
      >
        {rippleLayer}
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {children}
        </span>
      </button>
    );
  }
);
