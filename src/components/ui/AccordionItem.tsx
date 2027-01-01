"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionItemProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function AccordionItem({
  title,
  children,
  defaultOpen = false,
}: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-heading text-base font-semibold text-[#2B1A12] hover:bg-[#EDE3D3]/50 transition-colors cursor-pointer"
      >
        <span>{title}</span>
        <span
          className={`shrink-0 text-[#5C3A21] transition-transform duration-200 ease-out motion-reduce:transition-none ${
            open ? "rotate-180" : "rotate-0"
          }`}
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100 border-t border-[#DDD0BC]" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 py-4 text-sm text-[#6B5848]">{children}</div>
        </div>
      </div>
    </div>
  );
}
