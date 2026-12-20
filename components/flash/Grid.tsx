import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";
import { registry, type GridVariant } from "./registry";

const columns: Partial<Record<string, string>> = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-2 lg:grid-cols-3",
  "4": "grid-cols-2 lg:grid-cols-4",
};

const gaps = { 8: "gap-8", 16: "gap-16", 24: "gap-24", 32: "gap-32" } as const;

export interface GridProps {
  columns?: GridVariant;
  gap?: keyof typeof gaps;
  as?: "div" | "ul" | "ol";
  children: ReactNode;
  className?: string;
}

export function Grid({ columns: cols = "3", gap = 24, as = "div", children, className }: GridProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      data-flash-id={registry.Grid.id}
      data-flash-variant={cols}
      className={cx("grid grid-cols-1", columns[cols] ?? columns["3"], gaps[gap], className)}
    >
      {children}
    </Tag>
  );
}
