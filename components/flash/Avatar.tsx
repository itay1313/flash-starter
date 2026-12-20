import { cx } from "./cx";
import { registry, type AvatarVariant } from "./registry";

const variants: Partial<Record<string, string>> = {
  neutral: "bg-muted text-foreground",
  accent: "bg-accent text-accent-foreground",
};

export interface AvatarProps {
  name: string;
  /** A photo. Without one the avatar shows the person's initials. */
  src?: string;
  variant?: AvatarVariant;
  className?: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function Avatar({ name, src, variant = "neutral", className }: AvatarProps) {
  return (
    <span
      data-flash-id={registry.Avatar.id}
      data-flash-variant={variant}
      className={cx(
        "inline-flex size-avatar shrink-0 items-center justify-center overflow-hidden rounded-full font-text text-label font-medium",
        variants[variant] ?? variants.neutral,
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
      {src ? null : <span className="sr-only">{name}</span>}
    </span>
  );
}
