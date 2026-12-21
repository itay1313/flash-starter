/**
 * A label whose letters roll up one after another on hover, the next copy
 * rising from below. The parent sets the trigger with the class fx-roll-host.
 */
export function Roll({ text }: { text: string }) {
  const chars = [...text];
  return (
    <span className="fx-roll" aria-label={text} role="text">
      {chars.map((c, i) => (
        <span key={i} aria-hidden="true" className="fx-roll-char" style={{ transitionDelay: `${i * 18}ms` }} data-char={c === " " ? "\u00a0" : c}>
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </span>
  );
}
