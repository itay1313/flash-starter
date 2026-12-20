import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";
import { registry, type CardVariant } from "./registry";

const variants: Partial<Record<string, string>> = {
  outline: "bg-background border border-border",
  filled: "bg-surface",
  raised: "bg-surface-raised shadow-2 border border-border",
  // Inverted swaps to the dark palette, so muted text and buttons inside keep their contrast.
  inverted: "dark bg-background text-foreground border border-border",
};

export interface CardProps {
  variant?: CardVariant;
  as?: "div" | "article" | "li" | "figure";
  children: ReactNode;
  className?: string;
}

export function Card({ variant = "outline", as = "div", children, className }: CardProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      data-flash-id={registry.Card.id}
      data-flash-variant={variant}
      className={cx("flex flex-col gap-stack rounded-card p-card", variants[variant] ?? variants.outline, className)}
    >
      {children}
    </Tag>
  );
}
