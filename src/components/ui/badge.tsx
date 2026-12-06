import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "muted" | "destructive";
}

/** Compact semantic badge primitive. */
export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variantClass =
    variant === "destructive"
      ? "bg-destructive/15 text-destructive border-destructive/30"
      : variant === "muted"
        ? "bg-muted text-muted-foreground border-border"
        : "bg-secondary text-secondary-foreground border-border";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[11px] font-medium leading-none",
        variantClass,
        className,
      )}
      {...props}
    />
  );
}
