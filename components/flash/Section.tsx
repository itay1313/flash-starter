import type { ReactNode } from "react";
import { cx } from "./cx";
import { registry, type SectionVariant } from "./registry";

const tones: Partial<Record<string, string>> = {
  default: "bg-background text-foreground",
  surface: "bg-surface text-foreground",
  // The inverted band swaps to the dark palette, so every component inside
  // keeps its contrast without a special case.
  inverted: "dark bg-background text-foreground",
};

export interface SectionProps {
  tone?: SectionVariant;
  /** The id of the section's heading, so the region has a name. */
  labelledBy?: string;
  /** Marks which library section this is. */
  name?: string;
  id?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ tone = "default", labelledBy, name, id, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-flash-id={registry.Section.id}
      data-flash-variant={tone}
      data-flash-section={name}
      className={cx("py-section", tones[tone] ?? tones.default, className)}
    >
      {children}
    </section>
  );
}
