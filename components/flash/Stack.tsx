import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";
import { registry, type StackVariant } from "./registry";

/** Gaps come from the spacing scale only. Tailwind needs the full class names. */
const gaps = {
  4: "gap-4",
  8: "gap-8",
  12: "gap-12",
  16: "gap-16",
  24: "gap-24",
  32: "gap-32",
  48: "gap-48",
  64: "gap-64",
} as const;

const aligns = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" } as const;
const justifies = { start: "justify-start", center: "justify-center", between: "justify-between", end: "justify-end" } as const;

export interface StackProps {
  direction?: StackVariant;
  gap?: keyof typeof gaps;
  align?: keyof typeof aligns;
  justify?: keyof typeof justifies;
  wrap?: boolean;
  as?: "div" | "ul" | "ol" | "nav" | "header" | "footer" | "form" | "dl";
  children: ReactNode;
  className?: string;
}

export function Stack({
  direction = "column",
  gap = 16,
  align,
  justify,
  wrap,
  as = "div",
  children,
  className,
}: StackProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      data-flash-id={registry.Stack.id}
      data-flash-variant={direction}
      className={cx(
        "flex",
        direction === "row" ? "flex-row" : "flex-col",
        gaps[gap],
        align && aligns[align],
        justify && justifies[justify],
        wrap && "flex-wrap",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
