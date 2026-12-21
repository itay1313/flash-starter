"use client";

import { useRef, type ReactNode } from "react";
import { cx } from "./cx";
import { usePointerLight } from "./fx/usePointerLight";

/**
 * Piece tile (Flash1 DSM). One jewel on noir, the caption in the display
 * face. A vitrine: the pointer is the lamp, the stone tilts a little toward
 * it. Never crop the stone.
 */
export function PieceTile({
  art,
  name,
  detail,
  number,
  size = "md",
  className,
}: {
  art: ReactNode;
  name: string;
  detail: string;
  number: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerLight(ref, { reach: 0.6, tilt: 6 });
  return (
    <figure data-flash-id="piece-tile" data-flash-variant={size} role="group" aria-label={name} className={cx("flex h-full flex-col gap-16", className)}>
      <div ref={ref} data-fx="vitrine" className={cx("dark relative grid place-items-center overflow-hidden bg-surface", size === "lg" ? "aspect-4/5 md:aspect-auto md:flex-1" : "aspect-square")}>
        <span className="absolute left-16 top-16 font-text text-overline uppercase tracking-wide text-muted-foreground">{number}</span>
        <div className="fx-stone w-3/5 text-primary">{art}</div>
      </div>
      <figcaption className="flex items-baseline justify-between gap-16 border-b border-border pb-12">
        <span className="font-heading text-h4 text-foreground">{name}</span>
        <span className="font-text text-caption text-muted-foreground">{detail}</span>
      </figcaption>
    </figure>
  );
}
