import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cx, focusRing } from "./cx";
import { registry, type TextLinkVariant } from "./registry";

const variants: Partial<Record<string, string>> = {
  default: "text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground",
  muted: "text-muted-foreground hover:text-foreground",
};

export interface TextLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: TextLinkVariant;
}

export function TextLink({ variant = "default", className, ...rest }: TextLinkProps) {
  return (
    <Link
      data-flash-id={registry.TextLink.id}
      data-flash-variant={variant}
      className={cx("rounded-4 transition-colors", focusRing, variants[variant] ?? variants.default, className)}
      {...rest}
    />
  );
}
