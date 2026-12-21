/**
 * Line drawings of the pieces, in hairline gold. A stand-in for photography:
 * replace them with the maison's own photographs, one stone per tile.
 */

const TAU = Math.PI * 2;
const pt = (r: number, a: number) => `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`;

/** A round brilliant from above: table, eight stars, eight kites, sixteen upper girdle facets. */
export function Brilliant({ className }: { className?: string }) {
  const at = (r: number, deg: number) => pt(r, (deg / 360) * TAU - TAU / 4);
  const lines: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    const t0 = at(46, a);
    const t1 = at(46, a + 45);
    const star = at(72, a + 22.5);
    lines.push(`M${t0} L${star} L${t1}`); // star facet
    lines.push(`M${t0} L${at(96, a)}`); // bezel edge to the main girdle point
    lines.push(`M${star} L${at(96, a)} M${star} L${at(96, a + 45)}`); // kite edges
    lines.push(`M${star} L${at(96, a + 22.5)}`); // splits the upper girdle pair
  }
  const table = Array.from({ length: 8 }, (_, i) => at(46, i * 45)).join(" ");
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="96" />
      <polygon points={table} />
      <path d={lines.join(" ")} />
    </svg>
  );
}

/** A solitaire ring, three quarters: the band, four claws and the stone's profile. */
export function Solitaire({ className }: { className?: string }) {
  return (
    <svg viewBox="0 15 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" className={className} aria-hidden="true">
      <ellipse cx="100" cy="128" rx="58" ry="52" />
      <ellipse cx="100" cy="128" rx="50" ry="45" />
      <path d="M72 62 L128 62 L100 102 Z" />
      <path d="M72 62 L82 50 L118 50 L128 62 M82 50 L92 62 L100 50 L108 62 L118 50 M86 62 L100 102 L114 62" />
      <path d="M76 66 L84 84 M124 66 L116 84 M88 98 L94 80 M112 98 L106 80" />
      <path d="M84 84 Q100 94 116 84" />
    </svg>
  );
}

/** A pear drop on a fine chain. */
export function Pendant({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" className={className} aria-hidden="true">
      <path d="M30 20 Q100 120 170 20" strokeDasharray="1.5 2.5" />
      <circle cx="100" cy="88" r="5" />
      <path d="M100 93 C72 128 76 172 100 176 C124 172 128 128 100 93 Z" />
      <path d="M100 93 L92 140 L100 176 L108 140 Z M84 128 L92 140 L84 160 M116 128 L108 140 L116 160 M92 140 L108 140" />
    </svg>
  );
}

/** A line of round stones in a fine setting. */
export function Riviere({ className }: { className?: string }) {
  const stones = Array.from({ length: 7 }, (_, i) => {
    const t = (i - 3) / 3;
    return { x: 100 + t * 80, y: 88 + t * t * 40, r: 16 - Math.abs(t) * 6 };
  });
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" className={className} aria-hidden="true">
      {stones.map((s, i) => (
        <g key={i}>
          <circle cx={s.x} cy={s.y} r={s.r} />
          <circle cx={s.x} cy={s.y} r={s.r * 0.5} />
        </g>
      ))}
    </svg>
  );
}
