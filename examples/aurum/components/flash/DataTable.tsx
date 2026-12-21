import type { ReactNode } from "react";
import { cx } from "./cx";

export interface Column {
  key: string;
  label: string;
  align?: "start" | "end";
  className?: string;
}

/**
 * Data table (Aurum), the board. Hairline rows, tabular figures right
 * aligned, the unit in the header. A row lights a primary bar on its edge
 * when pointed at, and never scrolls sideways inside a box: on a phone the
 * quiet columns step out.
 */
export function DataTable({
  caption,
  columns,
  rows,
  className,
}: {
  caption: string;
  columns: Column[];
  rows: Record<string, ReactNode>[];
  className?: string;
}) {
  return (
    <table data-flash-id="data-table" className={cx("w-full border-collapse", className)}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-border-strong">
          {columns.map((c) => (
            <th
              key={c.key}
              scope="col"
              className={cx(
                "py-12 font-mono text-caption font-regular uppercase tracking-wide text-muted-foreground",
                c.align === "end" ? "text-right" : "text-left",
                c.className,
              )}
            >
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="fx-row border-b border-border">
            {columns.map((c) => (
              <td
                key={c.key}
                className={cx("py-16 pr-16 font-text text-body-1 last:pr-0", c.align === "end" ? "text-right tabular-nums" : "text-left", c.className)}
              >
                {r[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
