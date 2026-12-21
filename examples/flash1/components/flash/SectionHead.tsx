/** The opening row of every section: a number and name, what it holds, and a note, in mono over a hairline. */
export function SectionHead({ n, name, holds, note }: { n: string; name: string; holds: string; note: string }) {
  return (
    <div data-flash-id="section-head" className="grid grid-cols-2 gap-16 border-b border-border pb-16 font-mono text-caption uppercase tracking-wide text-muted-foreground md:grid-cols-3">
      <span>
        ({n}) <span className="text-foreground">{name}</span>
      </span>
      <span className="hidden md:block">{holds}</span>
      <span className="text-right">{note}</span>
    </div>
  );
}
