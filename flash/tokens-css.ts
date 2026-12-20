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
  /** The value in light mode, as written (it may be `var(--primary-500)`). */
  value: string;
  /** The value in dark mode, when it differs. */
  dark?: string;
  /** The light value with every var() followed to the end: `#e45232`. */
  resolved?: string;
  group: TokenGroup;
  /**
   * Set when the pulled Genome lacks this token and the starter filled it:
   * the token it borrows (`var(--primary)`) or "starter default".
   */
  fallback?: string;
}

export interface ParsedTokens {
  tokens: Token[];
  /** :root holds dark mode and light lives under .light (Flash writes some Genomes this way). */
  darkFirst: boolean;
}

const DECLARATION = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi;

/**
 * The bodies of every top-level rule whose selector list matches, in order,
 * so a Genome that splits :root into primitives and roles keeps both.
 */
function blockBody(css: string, selector: RegExp): string {
  const bodies: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") {
      if (depth === 0) {
        const head = css.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, "").trim();
        if (selector.test(head)) {
          let d = 0;
          let j = i;
          for (; j < css.length; j++) {
            if (css[j] === "{") d++;
            if (css[j] === "}" && --d === 0) break;
          }
          bodies.push(css.slice(i + 1, j));
          i = j;
          start = j + 1;
          continue;
        }
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) start = i + 1;
    } else if (ch === ";" && depth === 0) {
      start = i + 1;
    }
  }
  return bodies.join("\n");
}

/** Declarations directly in a rule body, skipping nested blocks. */
function declarations(body: string): Map<string, string> {
  const flat = body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{[^{}]*\}/g, "");
  const out = new Map<string, string>();
  for (const m of flat.matchAll(DECLARATION)) out.set(m[1], m[2].trim());
  return out;
}

const COLOR_VALUE = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color\()/i;
const LENGTH_VALUE = /^(-?\d*\.?\d+(px|rem|em|%|vw|vh)|clamp\(|calc\(|min\(|max\(|0$)/i;
const NUMBER_VALUE = /^\d+(\.\d+)?$/;

/** Which family a custom property belongs to, from its name and (resolved) value. */
export function groupOf(name: string, value: string): TokenGroup {
  if (/^(space|spacing)-/.test(name)) return "space";
  if (/^size-/.test(name)) return "size";
  if (/^radius-/.test(name)) return "radius";
  if (/^(type|font-size|text)-/.test(name) && LENGTH_VALUE.test(value)) return "type";
  if (/^type-/.test(name)) return "type";
  if (/^(leading|line-height)-/.test(name)) return "leading";
  if (/^(tracking|letter-spacing)-/.test(name)) return "tracking";
  if (/^(weight|font-weight)-/.test(name)) return "weight";
  if (/^font-/.test(name)) return NUMBER_VALUE.test(value) ? "weight" : LENGTH_VALUE.test(value) ? "type" : "font";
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

/** Follows `var(--a)` to `var(--b)` to a value. Anything else is returned as it is. */
export function resolveValue(value: string, lookup: (name: string) => string | undefined): string {
  let v = value.trim();
  for (let i = 0; i < 12; i++) {
    const m = /^var\(--([a-z0-9-]+)(?:\s*,\s*([^)]+))?\)$/i.exec(v);
    if (!m) return v;
    const next = lookup(m[1]) ?? m[2];
    if (next === undefined) return v;
    v = next.trim();
  }
  return v;
}

export function parseTokens(css: string): ParsedTokens {
  const root = declarations(blockBody(css, /(^|,)\s*:root\s*($|,)/));
  const darkBlock = declarations(blockBody(css, /(^|,)\s*\.dark\s*($|,)/));
  const lightBlock = declarations(blockBody(css, /(^|,)\s*\.light\s*($|,)/));
  const darkFirst = darkBlock.size === 0 && lightBlock.size > 0;
  const light = darkFirst ? new Map([...root, ...lightBlock]) : root;
  const dark = darkFirst ? root : new Map([...root, ...darkBlock]);

  const tokens: Token[] = [];
  const names = new Set([...light.keys(), ...dark.keys()]);
  for (const name of names) {
    const value = light.get(name) ?? dark.get(name)!;
    const d = dark.get(name);
    const resolved = resolveValue(value, (n) => light.get(n));
    const token: Token = { name, value, group: groupOf(name, resolved) };
    if (resolved !== value) token.resolved = resolved;
    if (d !== undefined && d !== value) token.dark = d;
    tokens.push(token);
  }
  return { tokens, darkFirst };
}

export function parseTokensCss(css: string): Token[] {
  return parseTokens(css).tokens;
}

/** The final light value of a token. */
export function finalValue(t: Token): string {
  return t.resolved ?? t.value;
}

/**
 * Where a token lands in the Tailwind theme: its namespace and the key after
 * the dash. Numbered spacing and radius are keyed by their px value, so
 * `gap-8` is 8px on every Genome, whether it names that step space-8 or space-2.
 */
export function themeSlot(t: Token): { ns: string; key: string } | null {
  const px = toPx(finalValue(t));
  const strip = (re: RegExp) => t.name.replace(re, "");
  switch (t.group) {
    case "color":
      return { ns: "color", key: t.name };
    case "space":
    case "size":
      if (/^(starter-)?space-\d+$/.test(t.name) && px !== null) return { ns: "spacing", key: String(px) };
      return { ns: "spacing", key: strip(/^(starter-)?(space|spacing|size)-/) };
    case "radius":
      if (/^(starter-)?radius-\d+$/.test(t.name) && px !== null) return { ns: "radius", key: String(px) };
      return { ns: "radius", key: strip(/^(starter-)?radius-/) };
    case "type":
      return { ns: "text", key: strip(/^(starter-)?(type|font-size|text|font)-/) };
    case "leading":
      return { ns: "leading", key: strip(/^(starter-)?(leading|line-height)-/) };
    case "tracking":
      return { ns: "tracking", key: strip(/^(starter-)?(tracking|letter-spacing)-/) };
    case "weight":
      return { ns: "font-weight", key: strip(/^(starter-)?(weight|font-weight|font)-/) };
    case "font":
      return { ns: "font", key: strip(/^(starter-)?(font-family|font)-/) };
    case "shadow":
      return { ns: "shadow", key: strip(/^(starter-)?shadow-/) };
    case "ease":
      return { ns: "ease", key: strip(/^(starter-)?ease-/) };
    default:
      return null;
  }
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
