import type { ReactNode } from "react";
import { cx } from "../cx";

/**
 * Two-ink print. The words print in ink, and a second pass in the accent
 * lands a little out of register, then snaps into place: the page lining up
 * on its system. Pointing at it knocks the second pass off again. The ink
 * layer is the text; the accent pass is hidden from screen readers.
 */
export function Register({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span data-fx="register" className={cx("relative inline-block", className)}>
      <span className="relative z-10">{children}</span>
      <span aria-hidden="true" className="fx-register-pass">
        {children}
      </span>
    </span>
  );
}
