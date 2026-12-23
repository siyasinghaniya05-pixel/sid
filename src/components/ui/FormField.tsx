"use client";

import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  alwaysFloat?: boolean;
  darkSurface?: boolean;
  shakeKey?: number;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  alwaysFloat = false,
  darkSurface = false,
  shakeKey = 0,
  children,
  className = "",
}: FormFieldProps) {
  const shouldReduceMotion = useReducedMotion();

  const labelBg = darkSurface ? "bg-[#2B1A12]" : "bg-[#FFFBF5]";

  const floatStateClasses = alwaysFloat
    ? `-top-2.5 left-2.5 text-xs px-1.5 ${labelBg} rounded-[2px] ${
        darkSurface ? "text-[#D9A05B]" : "text-[#5C3A21]"
      }`
    : `top-2.5 left-3.5 text-sm group-focus-within:-top-2.5 group-focus-within:left-2.5 group-focus-within:text-xs group-focus-within:px-1.5 group-focus-within:${labelBg} group-focus-within:rounded-[2px] group-focus-within:text-[#5C3A21] group-[:has(input:not(:placeholder-shown))]:-top-2.5 group-[:has(input:not(:placeholder-shown))]:left-2.5 group-[:has(input:not(:placeholder-shown))]:text-xs group-[:has(input:not(:placeholder-shown))]:px-1.5 group-[:has(input:not(:placeholder-shown))]:${labelBg} group-[:has(input:not(:placeholder-shown))]:rounded-[2px] group-[:has(textarea:not(:placeholder-shown))]:-top-2.5 group-[:has(textarea:not(:placeholder-shown))]:left-2.5 group-[:has(textarea:not(:placeholder-shown))]:text-xs group-[:has(textarea:not(:placeholder-shown))]:px-1.5 group-[:has(textarea:not(:placeholder-shown))]:${labelBg} group-[:has(textarea:not(:placeholder-shown))]:rounded-[2px]`;

  return (
    <div className={`space-y-1.5 pt-1 ${className}`}>
      <motion.div
        key={error && shakeKey > 0 ? `shake-${shakeKey}` : "idle"}
        animate={
          error && shakeKey > 0 && !shouldReduceMotion
            ? { x: [0, -6, 6, -5, 5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="group relative"
      >
        {children}
        <label
          htmlFor={htmlFor}
          className={`pointer-events-none absolute z-10 font-medium transition-all duration-200 ease-out origin-left ${
            darkSurface ? "text-[#6B5848]" : "text-[#6B5848]"
          } ${floatStateClasses}`}
        >
          {label}
          {required && (
            <span className="ml-1 text-[#A8692B]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      </motion.div>

      {hint && !error && (
        <p id={`${htmlFor}-hint`} className="text-xs text-[#6B5848]">
          {hint}
        </p>
      )}

      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key={error}
            id={`${htmlFor}-error`}
            role="alert"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
            }
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`text-xs font-medium ${
              darkSurface ? "text-[#FCA5A5]" : "text-rose-700"
            }`}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const baseInputClass =
  "w-full rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-3.5 py-2.5 text-sm text-[#2B1A12] placeholder:text-[#6B5848]/70 placeholder:opacity-0 focus:placeholder:opacity-100 transition-all duration-200 focus:border-[#5C3A21] focus:outline-none focus:ring-3 focus:ring-[#D9A05B]/35 disabled:bg-[#EDE3D3] disabled:text-[#6B5848]";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(function Input({ className = "", hasError, placeholder = " ", ...props }, ref) {
  return (
    <input
      ref={ref}
      placeholder={placeholder}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} ${
        hasError
          ? "border-rose-600 focus:border-rose-600 focus:ring-rose-500/20"
          : ""
      } ${className}`}
      {...props}
    />
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(function Textarea(
  { className = "", hasError, rows = 4, placeholder = " ", ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      placeholder={placeholder}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} resize-y ${
        hasError
          ? "border-rose-600 focus:border-rose-600 focus:ring-rose-500/20"
          : ""
      } ${className}`}
      {...props}
    />
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
>(function Select({ className = "", hasError, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} placeholder:opacity-100 ${
        hasError
          ? "border-rose-600 focus:border-rose-600 focus:ring-rose-500/20"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});
