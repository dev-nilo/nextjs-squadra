"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

type ButtonColor = "primary" | "secondary" | "danger" | "default";
type ButtonVariant = "solid" | "flat" | "light";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  isDisabled?: boolean;
  isIconOnly?: boolean;
  radius?: "full";
  startContent?: React.ReactNode;
}

// SPIKE #183, neobrutalism. `solid` is a flat fill in the stroke with a hard shadow;
// `flat` is the surface in the stroke with a small one; `light` has neither.
// Pressed (`active:`, what a phone shows) it sinks into its shadow; with a mouse it
// lifts 2px on hover. With reduced motion only the shadow changes.
const COLOR_STYLES: Record<ButtonColor, Record<ButtonVariant, string>> = {
  primary: {
    solid: "bg-primary text-primary-foreground",
    flat: "bg-content1 text-primary",
    light: "bg-transparent text-primary hover:bg-primary/10 active:bg-primary/15",
  },
  secondary: {
    solid: "bg-secondary text-secondary-foreground",
    flat: "bg-content1 text-secondary",
    light: "bg-transparent text-secondary hover:bg-secondary/10 active:bg-secondary/15",
  },
  danger: {
    solid: "bg-danger text-danger-foreground",
    flat: "bg-content1 text-danger",
    light: "bg-transparent text-danger hover:bg-danger/10 active:bg-danger/15",
  },
  default: {
    solid: "bg-content1 text-foreground",
    flat: "bg-content1 text-foreground",
    light: "bg-transparent text-foreground hover:bg-default-100 active:bg-default-200",
  },
};

// The stroke, the shadow and how it moves, by weight: `solid` md/lg carries the 4px shadow,
// `solid` sm and every `flat` the 2px one. Each sinks by its own shadow's depth.
const PESO = {
  grande:
    "border-2 border-tinta shadow-duro active:shadow-none motion-safe:active:translate-x-1 motion-safe:active:translate-y-1 " +
    "mouse:hover:shadow-duro-lg motion-safe:mouse:hover:-translate-x-0.5 motion-safe:mouse:hover:-translate-y-0.5",
  pequeno:
    "border-2 border-tinta shadow-duro-sm active:shadow-none motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 " +
    "mouse:hover:shadow-duro motion-safe:mouse:hover:-translate-x-0.5 motion-safe:mouse:hover:-translate-y-0.5",
  nenhum: "",
};

function peso(variant: ButtonVariant, size: ButtonSize): keyof typeof PESO {
  if (variant === "light") return "nenhum";
  return variant === "solid" && size !== "sm" ? "grande" : "pequeno";
}

// A small button keeps its look, but its tap area reaches 44px (the pseudo-element).
// Heights are minimums: a long label ("Passar o fut pra …") wraps inside the button
// instead of spilling out of it. `lg` is narrower on phones, so "Não vou" fits half a card.
const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "min-h-8 py-1 px-3 text-sm gap-1.5 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
  md: "min-h-10 py-1.5 px-4 text-sm gap-2",
  lg: "min-h-12 py-2 px-4 sm:px-6 text-base gap-2",
};

const ICON_ONLY_SIZE: Record<ButtonSize, string> = {
  sm: "h-8 w-8 after:absolute after:-inset-1.5 after:content-['']",
  md: "h-10 w-10 after:absolute after:-inset-0.5 after:content-['']",
  lg: "h-12 w-12",
};

const SPINNER_SIZE: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    color = "default",
    variant = "solid",
    size = "md",
    isLoading = false,
    isDisabled = false,
    isIconOnly = false,
    radius: _radius, // SPIKE #183: radius 0 everywhere, round only for avatars
    startContent,
    className = "",
    children,
    disabled,
    type = "button",
    ...props
  },
  ref,
) {
  const spinner = <Loader2 size={SPINNER_SIZE[size]} className="animate-spin" />;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled || disabled || isLoading}
      className={`relative inline-flex shrink-0 items-center justify-center text-center font-semibold transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta ${
        isIconOnly ? ICON_ONLY_SIZE[size] : SIZE_STYLES[size]
      } ${PESO[peso(variant, size)]} ${COLOR_STYLES[color][variant]} ${className}`}
      {...props}
    >
      {isIconOnly ? (
        isLoading ? (
          spinner
        ) : (
          children
        )
      ) : (
        <>
          {isLoading ? spinner : startContent}
          {children}
        </>
      )}
    </button>
  );
});
