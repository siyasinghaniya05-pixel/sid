"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface AnimatedSelectProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: SelectOption[];
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  className?: string;
}

export const AnimatedSelect = forwardRef<HTMLButtonElement, AnimatedSelectProps>(
  function AnimatedSelect(
    {
      id,
      value,
      onChange,
      onBlur,
      options,
      placeholder = "Select an option",
      hasError = false,
      disabled = false,
      className = "",
    },
    ref
  ) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const listboxId = useId();

    const selectedOption = options.find((opt) => opt.value === value);

    useEffect(() => {
      if (!open) return;

      const handleOutside = (e: PointerEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          setOpen(false);
          onBlur?.();
        }
      };

      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
          onBlur?.();
        }
      };

      document.addEventListener("pointerdown", handleOutside);
      window.addEventListener("keydown", handleKey);
      return () => {
        document.removeEventListener("pointerdown", handleOutside);
        window.removeEventListener("keydown", handleKey);
      };
    }, [open, onBlur]);

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) {
          setOpen(true);
          return;
        }
        const currentIndex = options.findIndex((o) => o.value === value);
        const nextIndex =
          e.key === "ArrowDown"
            ? (currentIndex + 1) % options.length
            : (currentIndex - 1 + options.length) % options.length;
        onChange(options[nextIndex].value);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    return (
      <div ref={containerRef} className={`relative ${className}`}>
        <button
          ref={ref}
          id={id}
          type="button"
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-invalid={hasError || undefined}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
          onBlur={() => {
            if (!open) onBlur?.();
          }}
          className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border bg-[#F7F1E8] px-3.5 py-2.5 text-left text-sm transition-all duration-200 cursor-pointer disabled:bg-[#EDE3D3] disabled:cursor-not-allowed ${
            open
              ? "border-[#5C3A21] ring-3 ring-[#D9A05B]/35"
              : hasError
                ? "border-[#9E3B2B] focus:border-[#9E3B2B] focus:ring-3 focus:ring-[#9E3B2B]/20"
                : "border-[#DDD0BC] focus:border-[#5C3A21] focus:outline-none focus:ring-3 focus:ring-[#D9A05B]/35"
          }`}
        >
          <span
            className={
              selectedOption ? "text-[#2B1A12]" : "text-[#6B5848]/60"
            }
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span
            className={`shrink-0 text-[#5C3A21] transition-transform duration-200 ease-out motion-reduce:transition-none ${
              open ? "rotate-180" : "rotate-0"
            }`}
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            className="animate-error-slide absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-[6px] border border-[#DDD0BC] bg-[#FFFBF5] py-1 shadow-[0_10px_24px_rgba(43,26,18,0.14)]"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    onBlur?.();
                  }}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#EDE3D3] font-semibold text-[#5C3A21]"
                      : "text-[#2B1A12] hover:bg-[#F7F1E8]"
                  }`}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 text-[#A8692B]"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }
);
