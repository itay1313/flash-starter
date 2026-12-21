import { useId } from "react";

/** Inquiry field (Flash1 DSM). A baseline rule, no box. Focus draws the rule in gold. */
export function InquiryField({ label, type = "text", autoComplete }: { label: string; type?: string; autoComplete?: string }) {
  const id = useId();
  return (
    <div data-flash-id="inquiry-field" className="group flex flex-col gap-8">
      <label htmlFor={id} className="font-text text-overline uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          className="peer w-full rounded-input border-0 border-b border-border-strong bg-transparent py-8 font-heading text-h4 text-foreground outline-none"
        />
        <span aria-hidden="true" className="fx-rule absolute inset-x-0 bottom-0 h-2 bg-primary" />
      </div>
    </div>
  );
}
