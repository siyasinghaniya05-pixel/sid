"use client";

import { Check } from "lucide-react";

interface AnimatedCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function AnimatedCheckbox({
  id,
  checked,
  onChange,
  label,
}: AnimatedCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex items-center gap-2.5 text-sm font-medium text-[#2B1A12] cursor-pointer select-none"
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-[4px] border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C3A21] ${
            checked
              ? "border-[#5C3A21] bg-[#5C3A21] text-[#F7F1E8]"
              : "border-[#DDD0BC] bg-[#F7F1E8]"
          }`}
        >
          {checked && (
            <span className="animate-check-pop">
              <Check
                className="h-3.5 w-3.5"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </span>
          )}
        </span>
      </span>
      <span>{label}</span>
    </label>
  );
}
