import type { ReactNode } from "react";
import { cx } from "./cx";
import { registry, type HeadingVariant } from "./registry";

const sizes: Partial<Record<string, string>> = {
  display: "text-display leading-tight tracking-tight",
  h1: "text-h1 leading-tight tracking-tight",
  h2: "text-h2 leading-snug tracking-tight",
  h3: "text-h3 leading-snug tracking-snug",
  h4: "text-h4 leading-snug tracking-snug",
};

const defaultWeight: Partial<Record<string, "regular" | "medium" | "bold">> = { display: "bold", h1: "bold", h2: "bold" };
const weights = { regular: "font-regular", medium: "font-medium", bold: "font-bold" };

export interface HeadingProps {
  /** The HTML level, for the page outline. */
  level: 1 | 2 | 3 | 4;
  /** The look. Defaults to the size that matches the level. */
  size?: HeadingVariant;
  /** A face that reads best light, such as a serif display, sets regular. */
  weight?: "regular" | "medium" | "bold";
  id?: string;
  children: ReactNode;
  className?: string;
}

export function Heading({ level, size, weight, id, children, className }: HeadingProps) {
  const Tag = `h${level}` as const;
  const look = size ?? (["h1", "h1", "h2", "h3", "h4"][level] as HeadingVariant);
  return (
    <Tag
      id={id}
      data-flash-id={registry.Heading.id}
      data-flash-variant={look}
      className={cx("font-heading text-balance", sizes[look] ?? sizes.h2, weights[weight ?? defaultWeight[look] ?? "medium"], className)}
    >
      {children}
    </Tag>
  );
}
