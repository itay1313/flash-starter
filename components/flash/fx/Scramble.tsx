"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";

/**
 * Text that resolves the way a board does: characters cycle, then settle
 * left to right. Runs once when it scrolls into view. Screen readers and
 * reduced motion get the final text straight away.
 */
export function Scramble({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const [shown, setShown] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let raf = 0;
    let timer = 0;
    const settle = text.length * 2 + 8;
    const tick = () => {
      frame += 1;
      const fixed = Math.floor((frame - 8) / 2);
      setShown(
        [...text]
          .map((c, i) => (c === " " || c === "-" || c === "·" || i < fixed ? c : GLYPHS[(i * 7 + frame * 13) % GLYPHS.length]))
          .join(""),
      );
      if (frame < settle) raf = requestAnimationFrame(tick);
      else setShown(text);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => (raf = requestAnimationFrame(tick)), delay);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [text, delay]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
