import { useId, type ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";
import { registry } from "./registry";

export interface InputProps extends Omit<ComponentPropsWithoutRef<"input">, "id"> {
  /** Always required: it is what a screen reader announces. */
  label: string;
  /** Keeps the label for screen readers while hiding it on screen. */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  id?: string;
}

export function Input({ label, hideLabel, hint, error, id, className, ...rest }: InputProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div data-flash-id={registry.Input.id} data-flash-variant={error ? "error" : "default"} className={cx("flex flex-col gap-8", className)}>
      <label htmlFor={inputId} className={cx("font-text text-label font-medium text-foreground", hideLabel && "sr-only")}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={cx(
          "h-control-md w-full rounded-input border bg-background px-input-x font-text text-body-2 text-foreground",
          "placeholder:text-muted-foreground transition-shadow outline-none focus-visible:shadow-focus",
          "disabled:opacity-50",
          error ? "border-destructive" : "border-input hover:border-foreground",
        )}
        {...rest}
      />
      {hint ? (
        <span id={hintId} className="font-text text-caption text-muted-foreground">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="font-text text-caption text-destructive">
          {error}
        </span>
      ) : null}
    </div>
  );
}
