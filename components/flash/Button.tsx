import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx, focusRing } from "./cx";
import { registry, type ButtonSize, type ButtonVariant } from "./registry";

/** One recipe per Genome variant. A variant the Genome adds later falls back to primary. */
const variants: Partial<Record<string, string>> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary-hover border border-border",
  ghost: "bg-transparent text-foreground hover:bg-muted",
  accent: "bg-accent text-accent-foreground hover:bg-accent-hover",
};

const sizes: Partial<Record<string, string>> = {
  sm: "h-control-sm px-16 text-label",
  md: "h-control-md px-button-x text-body-2",
  lg: "h-control-lg px-32 text-body-1",
};

const base =
  "inline-flex items-center justify-center gap-8 rounded-button font-text font-medium whitespace-nowrap " +
  "transition-colors duration-[var(--duration-fast)] ease-standard " +
  "disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none";

interface Common {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type AsButton = Common & ComponentPropsWithoutRef<"button"> & { href?: undefined };
type AsLink = Common & Omit<ComponentPropsWithoutRef<typeof Link>, "href"> & { href: string };

export type ButtonProps = AsButton | AsLink;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", className, children, ...rest } = props;
  const classes = cx(base, focusRing, variants[variant] ?? variants.primary, sizes[size] ?? sizes.md, className);
  const data = { "data-flash-id": registry.Button.id, "data-flash-variant": variant };
  if ("href" in rest && rest.href !== undefined) {
    const { href, ...link } = rest as AsLink;
    return (
      <Link href={href} className={classes} {...data} {...link}>
        {children}
      </Link>
    );
  }
  const { type = "button", ...button } = rest as AsButton;
  return (
    <button type={type} className={classes} {...data} {...button}>
      {children}
    </button>
  );
}
