import type { ReactNode } from "react";

/** A band that runs sideways forever. The second copy is for the eye only. */
export function Marquee({ children, slow = false, className }: { children: ReactNode; slow?: boolean; className?: string }) {
  return (
    <div className={`fx-marquee overflow-hidden ${className ?? ""}`} data-slow={slow || undefined}>
      <div className="fx-marquee-track flex w-max">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
