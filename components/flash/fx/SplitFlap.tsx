"use client";

import { cx } from "../cx";

/**
 * A departures-board readout. Each character sits in its own cell, and a
 * cell flips when its character changes: the old leaf falls, the new one
 * lands. Mechanical, no bounce. Screen readers get the value once, as text.
 */
export function SplitFlap({ value, label, className }: { value: string; label?: string; className?: string }) {
  return (
    <span className={cx("fx-flap", className)} role="text" aria-label={label ?? value}>
      {[...value].map((ch, i) =>
        ch === ":" || ch === " " || ch === "." ? (
          <span key={i} aria-hidden="true" className="fx-flap-sep">
            {ch}
          </span>
        ) : (
          <span key={i} aria-hidden="true" className="fx-flap-cell">
            <span key={ch} className="fx-flap-leaf">
              {ch}
            </span>
          </span>
        ),
      )}
    </span>
  );
}
