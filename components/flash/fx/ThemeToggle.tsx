"use client";

import { cx, focusRing } from "../cx";

/** Day and night: the gallery by daylight, or the vitrine at night. */
export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Switch day and night"
      onClick={() => document.documentElement.classList.toggle("dark")}
      className={cx("fx-roll-host grid size-40 place-items-center rounded-full border border-border-strong transition-colors hover:border-foreground", focusRing)}
    >
      <span aria-hidden="true" className="size-12 rounded-full bg-foreground" />
    </button>
  );
}
