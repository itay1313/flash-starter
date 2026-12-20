import type { ReactNode } from "react";
import { cx } from "./cx";
import { registry, type HeadingVariant } from "./registry";

const sizes: Partial<Record<string, string>> = {
  display: "text-display leading-tight tracking-tight font-bold",
  h1: "text-h1 leading-tight tracking-tight font-bold",
  h2: "text-h2 leading-snug tracking-tight font-bold",
  h3: "text-h3 leading-snug tracking-snug font-medium",
  h4: "text-h4 leading-snug tracking-snug font-medium",
};

export interface HeadingProps {
  /** The HTML level, for the page outline. */
  level: 1 | 2 | 3 | 4;
  /** The look. Defaults to the size that matches the level. */
  size?: HeadingVariant;
  id?: string;
  children: ReactNode;
  className?: string;
}

export function Heading({ level, size, id, children, className }: HeadingProps) {
  const Tag = `h${level}` as const;
  const look = size ?? (["h1", "h1", "h2", "h3", "h4"][level] as HeadingVariant);
  return (
    <Tag
      id={id}
      data-flash-id={registry.Heading.id}
      data-flash-variant={look}
      className={cx("font-heading text-balance", sizes[look] ?? sizes.h2, className)}
    >
      {children}
    </Tag>
  );
}
