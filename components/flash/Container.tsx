import type { ReactNode } from "react";
import { cx } from "./cx";
import { registry, type ContainerVariant } from "./registry";

const widths: Partial<Record<string, string>> = {
  page: "max-w-container",
  prose: "max-w-prose",
};

export interface ContainerProps {
  width?: ContainerVariant;
  children: ReactNode;
  className?: string;
}

export function Container({ width = "page", children, className }: ContainerProps) {
  return (
    <div
      data-flash-id={registry.Container.id}
      data-flash-variant={width}
      className={cx("mx-auto w-full px-page-x", widths[width] ?? widths.page, className)}
    >
      {children}
    </div>
  );
}
