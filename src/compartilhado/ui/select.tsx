"use client";

import { useId, type ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

/**
 * A field to pick one of a few options: a native <select>, on purpose. On a
 * phone a tap opens the system's own picker (the iPhone's wheel, Android's
 * list), and keyboard and screen readers come with it, so there's nothing for
 * Radix to add (#149).
 */
export function Select({
  label,
  size = "md",
  className = "",
  children,
  id,
  ...props
}: Omit<ComponentProps<"select">, "size"> & {
  /** Shown above the field. Without it, pass an aria-label. */
  label?: string;
  size?: "sm" | "md";
}) {
  const geradoId = useId();
  const selectId = id ?? geradoId;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={`peer w-full appearance-none rounded-xl border border-default-200 bg-default-100 pl-3 pr-8 text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${
            // 16px under a finger, or iOS zooms in on focus (see Input).
            size === "sm" ? "h-8 text-base mouse:text-sm" : "h-10 text-base mouse:text-sm"
          }`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-default-400 peer-disabled:opacity-50"
        />
      </div>
    </div>
  );
}
