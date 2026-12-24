"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CardLinkProps {
  href: string;
  children: ReactNode;
  onCardFadeChange?: (fading: boolean) => void;
  className?: string;
}

export function CardLink({
  href,
  children,
  onCardFadeChange,
  className = "",
}: CardLinkProps) {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    e.preventDefault();
    if (navigating) return;
    setNavigating(true);
    onCardFadeChange?.(true);
    window.setTimeout(() => {
      router.push(href);
    }, 160);
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`group inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#5C3A21] hover:text-[#2B1A12] transition-colors ${className}`}
    >
      <span>{children}</span>
      <ArrowRight
        className={`h-4 w-4 transition-all duration-200 ease-out ${
          navigating
            ? "translate-x-2 opacity-0"
            : "group-hover:translate-x-1"
        }`}
        aria-hidden="true"
      />
    </Link>
  );
}
