import type { LucideIcon } from "lucide-react";

interface BrandVisualBlockProps {
  icon: LucideIcon;
  label?: string;
  theme?: "light" | "dark";
  offsetFrame?: boolean;
  className?: string;
}

/**
 * Clean brand-colored visual block with a line icon.
 * Used in place of stock/demo photos wherever real photography is not uploaded.
 */
export function BrandVisualBlock({
  icon: Icon,
  label,
  theme = "light",
  offsetFrame = false,
  className = "",
}: BrandVisualBlockProps) {
  const isDark = theme === "dark";

  const inner = (
    <div
      className={`relative z-10 flex aspect-[4/3] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[10px] border p-8 text-center ${
        isDark
          ? "border-[#D9A05B]/40 bg-[#3A2318] text-[#F7F1E8]"
          : "border-[#DDD0BC] bg-[#EDE3D3] text-[#2B1A12]"
      } ${className}`}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(to right, rgba(217,160,91,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,160,91,0.08) 1px, transparent 1px)"
          : "linear-gradient(to right, rgba(92,58,33,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(92,58,33,0.07) 1px, transparent 1px)",
        backgroundSize: "36px 36px",
      }}
    >
      <div
        className={`flex h-20 w-20 items-center justify-center rounded-[10px] border ${
          isDark
            ? "border-[#D9A05B]/50 bg-[#2B1A12] text-[#D9A05B]"
            : "border-[#D9A05B] bg-[#FFFBF5] text-[#5C3A21] shadow-[0_4px_14px_rgba(43,26,18,0.06)]"
        }`}
      >
        <Icon className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
      </div>
      {label && (
        <span
          className={`text-xs font-semibold uppercase tracking-[0.8px] ${
            isDark ? "text-[#D9A05B]" : "text-[#824B18]"
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );

  if (!offsetFrame) return inner;

  return (
    <div className="relative pb-3 pr-3">
      <div
        aria-hidden="true"
        className="absolute top-3 left-3 right-0 bottom-0 rounded-[10px] border border-[#D9A05B]"
      />
      {inner}
    </div>
  );
}
