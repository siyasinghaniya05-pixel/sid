import { Box } from "lucide-react";

interface LogoMarkProps {
  className?: string;
  darkSurface?: boolean;
}

/**
 * PLACEHOLDER LOGO MARK (Stitch Brown & Cream aesthetic)
 * Replace with your official startup logo asset when ready.
 */
export function LogoMark({
  className = "h-8 w-8",
  darkSurface = false,
}: LogoMarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] border border-[#D9A05B] ${
        darkSurface
          ? "bg-transparent text-[#D9A05B]"
          : "bg-[#EDE3D3] text-[#5C3A21]"
      } ${className}`}
      aria-hidden="true"
    >
      <Box className="h-[18px] w-[18px]" strokeWidth={1.75} />
    </span>
  );
}
