/** Joins class names, skipping the empty ones. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/** The shared focus ring every interactive component uses. */
export const focusRing =
  "outline-none focus-visible:shadow-focus focus-visible:ring-0";
