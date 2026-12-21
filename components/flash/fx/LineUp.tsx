"use client";

import { useEffect, useRef, useState, type ElementType } from "react";

/** Each line rises out of a mask, one after another, when it comes into view. */
export function LineUp({ lines, as: Tag = "span", step = 90 }: { lines: string[]; as?: ElementType; step?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} data-fx="lineup" data-shown={shown || undefined}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((l, i) => (
        <span key={i} aria-hidden="true" className="block overflow-hidden pb-[calc(var(--space-2)*4)]">
          <span className="fx-line block" style={{ transitionDelay: `${i * step}ms` }}>
            {l}
          </span>
        </span>
      ))}
    </Tag>
  );
}
