import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";
import { registry, type TextVariant } from "./registry";

const variants: Partial<Record<string, string>> = {
  "body-1": "font-text text-body-1 leading-normal",
  "body-2": "font-text text-body-2 leading-normal",
  label: "font-text text-label font-medium leading-snug",
  caption: "font-text text-caption leading-normal",
  overline: "font-mono text-overline uppercase tracking-wide",
  mono: "font-mono text-body-2 leading-normal",
};

const tones = {
  default: "",
  muted: "text-muted-foreground",
  accent: "text-accent-text",
} as const;

export interface TextProps {
  variant?: TextVariant;
  tone?: keyof typeof tones;
  as?: "p" | "span" | "div" | "li" | "blockquote" | "figcaption" | "cite" | "dt" | "dd" | "small";
  children: ReactNode;
  className?: string;
}

export function Text({ variant = "body-1", tone = "default", as = "p", children, className }: TextProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      data-flash-id={registry.Text.id}
      data-flash-variant={variant}
      className={cx("text-pretty", variants[variant] ?? variants["body-1"], tones[tone], className)}
    >
      {children}
    </Tag>
  );
}
