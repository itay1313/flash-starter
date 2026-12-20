/**
 * Reads tokens.css, the file every Genome pull writes, into a typed list of
 * tokens. tokens.css is the contract between the Genome and this starter:
 * light values on :root, dark overrides on .dark, one custom property each.
 */

export type TokenGroup =
  | "color"
  | "ramp"
  | "space"
  | "size"
  | "radius"
  | "type"
  | "leading"
  | "tracking"
  | "weight"
  | "font"
  | "shadow"
  | "duration"
  | "ease"
  | "border"
  | "effect"
  | "other";

export interface Token {
  /** The custom property without the leading dashes: `muted-foreground`. */
  name: string;
  /** The value on :root. */
  value: string;
  /** The value under .dark, when the Genome sets one. */
  dark?: string;
  group: TokenGroup;
  /**
   * Set when the pulled Genome lacks this token and the starter filled it:
   * the token it borrows (`var(--primary)`) or "starter default".
   */
  fallback?: string;
}

const DECLARATION = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi;

function blockBody(css: string, selector: RegExp): string {
  const match = selector.exec(css);
  if (!match) return "";
  let depth = 0;
  const start = css.indexOf("{", match.index);
  for (let i = start; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(start + 1, i);
    }
  }
  return css.slice(start + 1);
}

function declarations(body: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of body.matchAll(DECLARATION)) out.set(m[1], m[2].trim());
  return out;
}

const COLOR_VALUE = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color\()/i;
const LENGTH_VALUE = /^(-?\d*\.?\d+(px|rem|em|%|vw|vh)|clamp\(|calc\(|min\(|max\(|0$)/i;

/** Which family a custom property belongs to, from its name and value. */
export function groupOf(name: string, value: string): TokenGroup {
  if (/^(space)-/.test(name)) return "space";
  if (/^spacing-/.test(name)) return "space";
  if (/^size-/.test(name)) return "size";
  if (/^radius-/.test(name)) return "radius";
  if (/^type-/.test(name)) return "type";
  if (/^leading-/.test(name)) return "leading";
  if (/^tracking-/.test(name)) return "tracking";
  if (/^weight-/.test(name)) return "weight";
  if (/^font-/.test(name)) return "font";
  if (/^shadow-/.test(name)) return "shadow";
  if (/^duration-/.test(name)) return "duration";
  if (/^ease-/.test(name)) return "ease";
  if (/^border-/.test(name) && !COLOR_VALUE.test(value)) return "border";
  if (/^(blur|opacity|backdrop|blend)-/.test(name)) return "effect";
  if (COLOR_VALUE.test(value)) return /-\d+$/.test(name) ? "ramp" : "color";
  // Component spacing such as `button-padding-x: 16px` in Flash's own files.
  if (/(padding|gap|gutter|spacing)/.test(name) && LENGTH_VALUE.test(value)) {
    return "space";
  }
  return "other";
}

export function parseTokensCss(css: string): Token[] {
  const light = declarations(blockBody(css, /:root\s*\{/));
  const dark = declarations(blockBody(css, /\.dark\s*\{/));
  const tokens: Token[] = [];
  for (const [name, value] of light) {
    const token: Token = { name, value, group: groupOf(name, value) };
    const d = dark.get(name);
    if (d !== undefined && d !== value) token.dark = d;
    tokens.push(token);
  }
  // A token that exists only in dark mode still exists.
  for (const [name, value] of dark) {
    if (!light.has(name)) tokens.push({ name, value, dark: value, group: groupOf(name, value) });
  }
  return tokens;
}

/** `#abc`, `#aabbcc` or `rgb(1 2 3)` as [r, g, b], or null for anything else. */
export function toRgb(value: string): [number, number, number] | null {
  const v = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(v);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(v);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

/** WCAG relative luminance. */
export function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours. */
export function contrast(a: string, b: string): number {
  const ra = toRgb(a);
  const rb = toRgb(b);
  if (!ra || !rb) return NaN;
  const [hi, lo] = [luminance(ra), luminance(rb)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** A length in px, when it is a plain px or rem value. */
export function toPx(value: string): number | null {
  const m = /^(-?\d*\.?\d+)(px|rem)?$/.exec(value.trim());
  if (!m) return null;
  const n = Number(m[1]);
  return m[2] === "rem" ? n * 16 : n;
}
