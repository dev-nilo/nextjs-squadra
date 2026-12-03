"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./input";

/** Input with a show/hide toggle. Use for every password field. */
export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type" | "endContent">) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Input
      {...props}
      type={visivel ? "text" : "password"}
      endContent={
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          aria-pressed={visivel}
          // 36px to fit the field, its tap area 44px (the pseudo-element).
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-default-400 transition-colors after:absolute after:-inset-1 after:content-[''] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          {visivel ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      }
    />
  );
}
