import { cx } from "./cx";

export interface Stop {
  label: string;
  place: string;
  time: string;
  state: "done" | "active" | "next";
}

/**
 * Progress indicator (Aurum), the route stepper. Done legs are solid, the
 * leg in progress carries a pulse that travels it (motion is status), the
 * rest wait as hairlines.
 */
export function ProgressIndicator({ stops, className }: { stops: Stop[]; className?: string }) {
  return (
    <ol data-flash-id="progress-indicator" className={cx("grid gap-24 md:grid-cols-4 md:gap-0", className)}>
      {stops.map((s, i) => (
        <li
          key={s.label}
          aria-current={s.state === "active" ? "step" : undefined}
          className="relative flex gap-16 md:flex-col md:gap-16"
        >
          <div className="relative flex items-center md:h-16" aria-hidden="true">
            <span
              className={cx(
                "relative z-10 grid size-16 place-items-center rounded-full",
                s.state === "next" ? "border-2 border-border-strong bg-background" : "bg-primary",
                s.state === "active" && "fx-live-node",
              )}
            />
            {i < stops.length - 1 ? (
              <span className={cx("fx-leg", s.state === "done" && "fx-leg-done", s.state === "active" && "fx-leg-active")} />
            ) : null}
          </div>
          <div className="flex flex-col gap-4 md:pr-24">
            <span className="font-mono text-caption uppercase tracking-wide text-muted-foreground">{s.label}</span>
            <span className={cx("font-heading text-h4 font-semibold", s.state === "next" ? "text-muted-foreground" : "text-foreground")}>
              {s.place}
            </span>
            <span className="font-text text-body-2 tabular-nums text-muted-foreground">{s.time}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
