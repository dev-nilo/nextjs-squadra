"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

// 16px under a finger: iOS zooms the page in on a field with smaller text, and stays zoomed.
const TAMANHOS = {
  sm: "h-8 text-base mouse:text-sm",
  md: "h-10 text-base mouse:text-sm",
  lg: "h-12 text-base",
};

/**
 * A text field: a native <input>, on purpose. Typing, autofill, the phone's
 * keyboard for the `type` and `inputMode`, and screen readers all come with
 * it, so there's nothing for Radix to add (#149).
 */
export function Input({
  label,
  isRequired,
  isDisabled,
  startContent,
  endContent,
  size = "md",
  className = "",
  id,
  required,
  disabled,
  ...props
}: Omit<ComponentProps<"input">, "size"> & {
  /** Shown above the field. Without it, pass an aria-label. */
  label?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** A decorative icon at the start (e.g. the search glass). */
  startContent?: ReactNode;
  /** Interactive trailing slot (e.g. a show-password toggle). */
  endContent?: ReactNode;
  size?: keyof typeof TAMANHOS;
}) {
  const geradoId = useId();
  const inputId = id ?? geradoId;
  const obrigatorio = isRequired || required;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
          {label}
          {/* Seen, not read: the field itself says it's required. */}
          {obrigatorio && (
            <span aria-hidden="true" className="ml-0.5 text-danger">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative">
        {startContent && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-default-400"
          >
            {startContent}
          </span>
        )}
        <input
          id={inputId}
          required={obrigatorio}
          disabled={isDisabled || disabled}
          className={`w-full border-2 border-tinta bg-content1 px-3 text-foreground placeholder:text-default-400 transition-shadow duration-100 focus:outline-none focus:shadow-duro-sm disabled:cursor-not-allowed disabled:opacity-50 ${TAMANHOS[size]} ${startContent ? "pl-9" : ""} ${endContent ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {endContent && <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{endContent}</span>}
      </div>
    </div>
  );
}
