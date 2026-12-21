"use client";

import { useEffect, useRef } from "react";

/**
 * A long statement that fills in word by word as it is scrolled through:
 * words not yet read stay muted. Screen readers and reduced motion get it whole.
 */
export function WordFill({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el?.style.setProperty("--fx-fill", String(words.length));
      return;
    }
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const start = innerHeight * 0.85;
      const end = innerHeight * 0.25;
      const t = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.6)));
      el.style.setProperty("--fx-fill", (t * words.length).toFixed(2));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [words.length]);
  return (
    <p ref={ref} className={className} data-fx="wordfill">
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="fx-fill-word" style={{ "--fx-n": String(i) } as React.CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
