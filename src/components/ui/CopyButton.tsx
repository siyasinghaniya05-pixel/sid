"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  value: string;
  label: string;
  copiedLabel?: string;
  onCopied?: () => void;
  onError?: () => void;
  className?: string;
}

export function CopyButton({
  value,
  label,
  copiedLabel = "Copied",
  onCopied,
  onError,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      onError?.();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-[6px] border border-[#DDD0BC] bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-medium text-[#5C3A21] hover:bg-[#EDE3D3] hover:text-[#2B1A12] transition-colors cursor-pointer ${className}`}
    >
      {copied ? (
        <Check
          className="h-3.5 w-3.5 shrink-0 text-[#3A6B4C] transition-transform duration-150 scale-100"
          aria-hidden="true"
        />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
