"use client";

import { useEffect, useRef, useState, type ElementType } from "react";

/**
 * Words come out of the blur one after another, the first time the text is
 * seen. Screen readers get the sentence whole; reduced motion shows it at once.
 */
export function Reveal({ text, as: Tag = "span", step = 70 }: { text: string; as?: ElementType; step?: number }) {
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
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const words = text.split(" ");
  return (
    <Tag ref={ref} data-fx="reveal" data-shown={shown || undefined}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="fx-word" style={{ animationDelay: `${i * step}ms` }}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
