"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small dot that inverts what it passes over, in place of the pointer, and
 * a label that grows from it over anything marked data-cursor="View". Mouse
 * and trackpad only: touch and keyboard never see it, and the real pointer
 * comes back if the dot cannot run.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = dot.current;
    if (!el) return;
    document.documentElement.dataset.cursor = "dot";
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      cx += (x - cx) * (still ? 1 : 0.22);
      cy += (y - cy) * (still ? 1 : 0.22);
      el.style.setProperty("--fx-cx", `${cx.toFixed(1)}px`); // flash-check-ignore: pointer position
      el.style.setProperty("--fx-cy", `${cy.toFixed(1)}px`); // flash-check-ignore: pointer position
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.dataset.on = "";
      const target = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(target?.getAttribute("data-cursor") ?? null);
    };
    const out = () => delete el.dataset.on;
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", out);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", out);
      delete document.documentElement.dataset.cursor;
    };
  }, []);
  return (
    <div ref={dot} aria-hidden="true" className="fx-cursor" data-label={label ? "" : undefined}>
      <span className="fx-cursor-label">{label}</span>
    </div>
  );
}
