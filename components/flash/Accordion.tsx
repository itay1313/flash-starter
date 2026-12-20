import type { ReactNode } from "react";
import { cx, focusRing } from "./cx";
import { registry } from "./registry";

export interface AccordionItem {
  question: string;
  answer: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  className?: string;
}

/**
 * details and summary give keyboard, screen reader and no-JavaScript support
 * for free; the browser announces each question as expanded or collapsed.
 */
export function Accordion({ items, className }: AccordionProps) {
  return (
    <div data-flash-id={registry.Accordion.id} className={cx("flex flex-col border-t border-border", className)}>
      {items.map((item) => (
        <details key={item.question} className="group border-b border-border">
          <summary
            className={cx(
              "flex cursor-pointer list-none items-center justify-between gap-16 rounded-8 py-20",
              "font-heading text-h4 font-medium text-foreground [&::-webkit-details-marker]:hidden",
              focusRing,
            )}
          >
            {item.question}
            <span aria-hidden="true" className="text-h4 text-muted-foreground transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="max-w-prose pb-24 font-text text-body-1 leading-normal text-muted-foreground">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
