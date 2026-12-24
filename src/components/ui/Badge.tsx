import type { ReactNode } from "react";

export type BadgeVariant =
  | "blue"
  | "teal"
  | "navy"
  | "slate"
  | "amber"
  | "cs"
  | "entc"
  | "cad"
  | "chemical"
  | "statusNew"
  | "statusSeen"
  | "statusContacted"
  | "statusClosed";

const badgeStyles: Record<BadgeVariant, string> = {
  blue: "bg-[#EDE3D3] text-[#5C3A21] border-[#D9A05B]",
  teal: "bg-[#3A6B4C] text-[#FFFBF5] border-[#3A6B4C]",
  navy: "bg-[#2B1A12] text-[#F7F1E8] border-[#2B1A12]",
  slate: "bg-[#EDE3D3] text-[#6B5848] border-[#DDD0BC]",
  amber: "bg-[#D9A05B]/20 text-[#824B18] border-[#D9A05B]",
  cs: "bg-[#7A4A5E] text-[#FFFBF5] border-[#7A4A5E]",
  entc: "bg-[#6B7A3A] text-[#FFFBF5] border-[#6B7A3A]",
  cad: "bg-[#B5562F] text-[#FFFBF5] border-[#B5562F]",
  chemical: "bg-[#8A6A52] text-[#FFFBF5] border-[#8A6A52]",
  statusNew: "bg-[#A8692B] text-[#FFFBF5] border-[#A8692B]",
  statusSeen: "bg-[#EDE3D3] text-[#6B5848] border-[#C9B9A3]",
  statusContacted: "bg-[#5C3A21] text-[#FFFBF5] border-[#5C3A21]",
  statusClosed: "bg-[#F3ECE2] text-[#7A6B60] border-[#DDD0BC]",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = "blue",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-xs font-semibold tracking-wide transition-colors duration-200 ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
