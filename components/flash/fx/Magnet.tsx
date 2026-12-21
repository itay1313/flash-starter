"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Leans its child toward a pointer that comes close, then lets go on a soft spring. */
export function Magnet({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const pull = Math.hypot(dx, dy) < Math.max(r.width, r.height) ? strength : 0;
      el.style.transform = `translate3d(${dx * pull}px, ${dy * pull}px, 0)`; // flash-check-ignore: computed motion, not a size
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [strength]);
  return (
    <span ref={ref} data-fx="magnet" className="inline-block">
      {children}
    </span>
  );
}
