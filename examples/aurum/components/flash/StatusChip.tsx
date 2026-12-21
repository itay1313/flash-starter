import { cx } from "./cx";

export type Status = "transit" | "delayed" | "arrived";

const looks: Record<Status, { label: string; dot: string; text: string }> = {
  transit: { label: "In transit", dot: "fx-live bg-primary", text: "text-foreground" },
  delayed: { label: "Delayed", dot: "bg-warning", text: "text-warning" },
  arrived: { label: "Arrived", dot: "bg-success", text: "text-success" },
};

/**
 * Status chip. Aurum has no badge, so this is built from its roles. The
 * word carries the state as well as the colour, for readers who cannot tell
 * success from warning apart. In transit pulses; delayed holds still.
 */
export function StatusChip({ status, className }: { status: Status; className?: string }) {
  const l = looks[status];
  return (
    <span data-flash-id="status-chip" data-flash-variant={status} className={cx("inline-flex items-center gap-8 font-text text-body-2", l.text, className)}>
      <span aria-hidden="true" className={cx("size-8 shrink-0 rounded-full", l.dot)} />
      {l.label}
    </span>
  );
}
