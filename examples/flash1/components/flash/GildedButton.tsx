"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { cx, focusRing } from "./cx";
import { usePointerLight } from "./fx/usePointerLight";

/**
 * Gilded button (Flash1 DSM). Gold fill for the one action per page that
 * deserves it; hairline for everything else. The gold is lit: the pointer is
 * the light, a highlight runs round the rim toward it, and a glint crosses
 * the face on hover.
 */
export function GildedButton({
  href,
  variant = "gold",
  children,
  className,
}: {
  /** A link when set; otherwise a submit button. */
  href?: string;
  variant?: "gold" | "hairline";
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  usePointerLight(ref, { reach: 1.6 });
  const Tag = (href ? Link : "button") as typeof Link;
  return (
    <Tag
      ref={ref}
      href={href as string}
      {...(href ? {} : { type: "submit" })}
      data-flash-id="gilded-button"
      data-flash-variant={variant}
      data-fx={variant === "gold" ? "specular glint press" : "hairline press"}
      className={cx(
        "relative inline-flex h-control-lg items-center justify-center gap-12 overflow-hidden rounded-button",
        "font-text text-label font-medium uppercase tracking-wide whitespace-nowrap",
        variant === "gold" ? "bg-primary px-40 text-primary-foreground" : "px-0 text-foreground",
        focusRing,
        className,
      )}
    >
      {variant === "gold" ? <span aria-hidden="true" className="fx-glint" /> : null}
      <span className="relative">{children}</span>
      <span aria-hidden="true" className="fx-arrow relative">
        →
      </span>
    </Tag>
  );
}
