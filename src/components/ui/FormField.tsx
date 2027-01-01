"use client";

import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from "react";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: string;
  counter?: string;
  darkSurface?: boolean;
  shakeKey?: number;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  required,
  optional,
  error,
  hint,
  counter,
  darkSurface = false,
  shakeKey = 0,
  children,
  className = "",
}: FormFieldProps) {
  return (
    <div className={`flex flex-col ${className}`}>
      <label
        htmlFor={htmlFor}
        className={`mb-[6px] block text-sm font-medium leading-5 ${
          darkSurface ? "text-[#F7F1E8]" : "text-[#2B1A12]"
        }`}
      >
        <span>{label}</span>
        {required && (
          <span
            className={`ml-1 ${darkSurface ? "text-[#D9A05B]" : "text-[#A8692B]"}`}
            aria-hidden="true"
          >
            *
          </span>
        )}
        {!required && optional && (
          <span
            className={`ml-1.5 text-xs font-normal ${
              darkSurface ? "text-[#F7F1E8]/65" : "text-[#6B5848]"
            }`}
          >
            (optional)
          </span>
        )}
      </label>

      <div
        key={error && shakeKey > 0 ? `shake-${shakeKey}` : "idle"}
        className={`w-full ${error && shakeKey > 0 ? "animate-field-shake" : ""}`}
      >
        {children}
      </div>

      {(hint || counter) && (
        <div
          id={`${htmlFor}-hint`}
          className={`mt-1.5 flex items-center justify-between gap-3 text-xs ${
            darkSurface ? "text-[#F7F1E8]/70" : "text-[#6B5848]"
          }`}
        >
          <span>{hint ?? ""}</span>
          {counter && (
            <span className="ml-auto shrink-0 tabular-nums font-medium">
              {counter}
            </span>
          )}
        </div>
      )}

      {error && (
        <p
          key={error}
          id={`${htmlFor}-error`}
          role="alert"
          className={`mt-1.5 text-xs font-medium animate-error-slide ${
            darkSurface ? "text-[#FCA5A5]" : "text-[#9E3B2B]"
          }`}
        >
          {error}
        </p>
      )}
    </div>
  );
}

const baseInputClass =
  "w-full min-h-[44px] rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-3.5 py-2.5 text-sm text-[#2B1A12] placeholder:text-[#6B5848]/60 transition-all duration-200 focus:border-[#5C3A21] focus:outline-none focus:ring-3 focus:ring-[#D9A05B]/35 disabled:bg-[#EDE3D3] disabled:text-[#6B5848]";

const errorInputClass =
  "border-[#9E3B2B] focus:border-[#9E3B2B] focus:ring-[#9E3B2B]/20";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(function Input({ className = "", hasError, ...props }, ref) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} ${hasError ? errorInputClass : ""} ${className}`}
      {...props}
    />
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(function Textarea({ className = "", hasError, rows = 4, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} min-h-[120px] px-[14px] py-[12px] resize-y ${
        hasError ? errorInputClass : ""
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
      className={`${baseInputClass} ${hasError ? errorInputClass : ""} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});
