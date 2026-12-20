import type { ReactNode } from "react";
import { cx } from "./cx";
import { registry, type BadgeVariant } from "./registry";

const variants: Partial<Record<string, string>> = {
  neutral: "bg-muted text-foreground",
  accent: "bg-accent-subtle text-accent-text",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
};

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = "neutral", children, className }: BadgeProps) {
  return (
    <span
      data-flash-id={registry.Badge.id}
      data-flash-variant={variant}
      className={cx(
        "inline-flex items-center gap-4 rounded-badge px-12 py-4 font-text text-caption font-medium",
        variants[variant] ?? variants.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
}
