import type { ReactNode } from "react";

type Tom = "danger" | "warning" | "success" | "info";

// The -600 text shades keep 4.5:1 on their own tint, on the page and in a modal, in both themes.
const TONS: Record<Tom, string> = {
  danger: "bg-danger/10 text-danger-600",
  warning: "bg-warning/10 text-warning-600",
  success: "bg-success/10 text-success-600",
  info: "bg-default-100 text-default-700",
};

/**
 * An inline status box, next to what it's about. A plain box: Radix has no
 * Alert, and there's no behaviour to get right but the role (#149). Only
 * `danger` interrupts a screen reader (`role="alert"`): something failed and
 * needs doing. The rest wait their turn (`role="status"`).
 */
export function Alert({
  tone = "info",
  className = "",
  id,
  children,
}: {
  tone?: Tom;
  className?: string;
  /** For a field's aria-describedby, when the alert is about that field. */
  id?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      role={tone === "danger" ? "alert" : "status"}
      className={`border-2 border-current px-3 py-2 text-sm font-medium ${TONS[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
