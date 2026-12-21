import Image from "next/image";
import { cx } from "./cx";

/**
 * A printed proof of a page: the screenshot on paper, with its Genome and
 * where the code lives under it.
 */
export function Proof({
  src,
  alt,
  genome,
  note,
  path,
  className,
}: {
  src: string;
  alt: string;
  genome: string;
  note: string;
  path: string;
  className?: string;
}) {
  return (
    <figure data-flash-id="proof" className={cx("fx-proof flex flex-col gap-16", className)}>
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-2">
        <Image src={src} alt={alt} width={1440} height={900} className="fx-proof-image block h-auto w-full" sizes="(min-width: 768px) 60vw, 100vw" />
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-8 border-b border-border pb-12">
        <span className="font-heading text-h4 font-bold text-foreground">{genome}</span>
        <span className="font-mono text-caption text-muted-foreground">
          {note} · {path}
        </span>
      </figcaption>
    </figure>
  );
}
