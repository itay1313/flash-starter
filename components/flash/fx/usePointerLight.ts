"use client";

import { useEffect, type RefObject } from "react";

/**
 * The pointer is a light. Writes --fx-x and --fx-y (where it is, in % of the
 * element, and allowed outside it), --fx-near (0 far away, 1 on top) and,
 * with tilt, --fx-rx and --fx-ry (a few degrees, toward the light). CSS reads
 * them; nothing re-renders. Reduced motion parks the light and skips tilt.
 */
export function usePointerLight(ref: RefObject<HTMLElement | null>, opts: { reach?: number; tilt?: number } = {}) {
  const { reach = 1.2, tilt = 0 } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const x = (last.clientX - r.left) / r.width;
      const y = (last.clientY - r.top) / r.height;
      const dx = Math.max(0, Math.abs(x - 0.5) - 0.5);
      const dy = Math.max(0, Math.abs(y - 0.5) - 0.5);
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      el.style.setProperty("--fx-x", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--fx-y", `${(y * 100).toFixed(1)}%`);
      el.style.setProperty("--fx-near", near.toFixed(3));
      if (tilt) {
        const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
        el.style.setProperty("--fx-rx", `${inside ? ((0.5 - y) * tilt).toFixed(2) : 0}deg`);
        el.style.setProperty("--fx-ry", `${inside ? ((x - 0.5) * tilt).toFixed(2) : 0}deg`);
      }
    };
    const move = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      el.style.setProperty("--fx-near", "0");
      el.style.setProperty("--fx-rx", "0deg");
      el.style.setProperty("--fx-ry", "0deg");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    el.addEventListener("pointerleave", () => tilt && leave());
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [ref, reach, tilt]);
}
