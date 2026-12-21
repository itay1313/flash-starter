"use client";

import { useState } from "react";
import { cx, focusRing } from "./cx";

/**
 * A command to paste, with a copy button that says when it worked. The
 * command stays selectable text, so copying by hand works too.
 */
export function CommandLine({ command, className }: { command: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div data-flash-id="command-line" className={cx("flex items-stretch overflow-hidden rounded-button border border-border-strong bg-background", className)}>
      <code tabIndex={0} aria-label={`Command: ${command}`} className="flex min-w-0 flex-1 items-center gap-12 overflow-x-auto px-16 py-12 font-mono outline-none focus-visible:shadow-focus text-body-2 text-foreground">
        <span aria-hidden="true" className="text-accent-text">
          $
        </span>
        <span className="whitespace-nowrap">{command}</span>
      </code>
      <button
        type="button"
        onClick={copy}
        data-flash-id="button"
        data-flash-variant="primary"
        data-fx="press"
        className={cx("shrink-0 bg-primary px-20 font-text text-label font-medium text-primary-foreground hover:bg-primary-hover", focusRing)}
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
