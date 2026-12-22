/**
 * `flash check`: finds what is off the Genome in this project's UI code and
 * says what to use instead. It runs locally in milliseconds with no network,
 * so the Claude Code hook can run it after every edit.
 *
 * It reports:
 *   off-system-color    a colour literal (#hex, rgb(), hsl(), oklch())
 *   off-system-value    a px or rem literal in a style, a CSS file or a class
 *   arbitrary-value     a Tailwind arbitrary value such as p-[13px]
 *   unknown-class       a Tailwind class the Genome does not define (bg-blue-500, p-3)
 *   unknown-token       var(--name) where tokens.css has no --name
 *   raw-element         <button>, <a>, <input>, <h1>, <p> outside components/flash
 *   unknown-component   a component imported from outside the Genome's components
 *
 * Silence one line with a `flash-check-ignore` comment on it or on the line above.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import type { Genome } from "./genome";
import { GENERATED } from "./generate";
import { IMPLEMENTED } from "./implemented";
import { contrast, finalValue, resolveValue, themeSlot, toPx, toRgb, type Token } from "./tokens-css";

export type CheckRule =
  | "off-system-color"
  | "off-system-value"
  | "arbitrary-value"
  | "unknown-class"
  | "unknown-token"
  | "raw-element"
  | "unknown-component"
  | "low-contrast";

export interface Finding {
  file: string;
  line: number;
  rule: CheckRule;
  found: string;
  suggestion: string;
}

export interface CheckResult {
  files: number;
  findings: Finding[];
}

const UI_EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js", ".css", ".mdx"]);
/** Folders that hold no UI: matched by name anywhere, except the top-level tooling ones. */
const SKIP_DIRS = new Set(["node_modules", ".next", "out", "dist", "coverage", ".git", "test-results", "playwright-report"]);
const SKIP_TOP = new Set(["e2e", "flash", "bin", "genome", "public", "scripts", "examples"]);
const SKIP_FILES = new Set<string>([
  "tokens.css",
  ...Object.values(GENERATED),
  "next.config.ts",
  "postcss.config.mjs",
  "playwright.config.ts",
  "vitest.config.ts",
  "next-env.d.ts",
]);
const TEST_FILE = /\.(test|spec)\.[jt]sx?$/;

/** The UI files under root that check reads. */
export function uiFiles(root: string, dir = root): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith(".") && entry !== ".") continue;
    const full = join(dir, entry);
    const rel = relative(root, full).split(sep).join("/");
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(entry) && !(dir === root && SKIP_TOP.has(entry))) out.push(...uiFiles(root, full));
      continue;
    }
    if (UI_EXTENSIONS.has(extname(entry)) && !SKIP_FILES.has(rel) && !TEST_FILE.test(entry)) {
      out.push(rel);
    }
  }
  return out.sort();
}

// ---------------------------------------------------------------------------
// Suggestions
// ---------------------------------------------------------------------------

interface Sized {
  key: string;
  name: string;
  px: number;
}

interface Index {
  names: Set<string>;
  colors: { name: string; rgb: [number, number, number] }[];
  space: Sized[];
  radius: Sized[];
  type: Sized[];
  /** Each colour role's value in light and in dark, every var() followed. */
  modes: { light: Map<string, string>; dark: Map<string, string> };
  /** Theme keys by Tailwind namespace: `spacing` -> {"8", "section"}. */
  classes: Record<string, Set<string>>;
}

function indexTokens(tokens: Token[]): Index {
  const classes: Record<string, Set<string>> = {};
  const sized: Record<string, Sized[]> = { spacing: [], radius: [], text: [] };
  for (const t of tokens) {
    const slot = themeSlot(t);
    if (!slot) continue;
    (classes[slot.ns] ??= new Set()).add(slot.key);
    if (t.group === "size") (classes.container ??= new Set()).add(slot.key);
    const px = toPx(finalValue(t));
    if (px !== null && sized[slot.ns] && !sized[slot.ns].some((x) => x.key === slot.key)) {
      sized[slot.ns].push({ key: slot.key, name: t.name, px });
    }
  }
  // The theme variables app/genome-theme.css writes (--spacing-16, --radius-card) name
  // the same values on every Genome, so CSS that must work on any Genome reads those.
  const themeNames = Object.entries(classes).flatMap(([ns, keys]) => [...keys].map((k) => `${ns}-${k}`));
  const byName = new Map(tokens.map((t) => [t.name, t]));
  const lookup = {
    light: (n: string) => byName.get(n)?.value,
    dark: (n: string) => byName.get(n)?.dark ?? byName.get(n)?.value,
  };
  const modes = { light: new Map<string, string>(), dark: new Map<string, string>() };
  for (const t of tokens) {
    if (t.group !== "color") continue;
    for (const mode of ["light", "dark"] as const) {
      const v = resolveValue(lookup[mode](t.name) ?? t.value, lookup[mode]);
      if (toRgb(v)) modes[mode].set(t.name, v);
    }
  }
  return {
    modes,
    names: new Set([...tokens.map((t) => t.name), ...themeNames]),
    colors: tokens
      .filter((t) => t.group === "color")
      .flatMap((t) => {
        const rgb = toRgb(finalValue(t));
        return rgb ? [{ name: t.name, rgb }] : [];
      }),
    space: sized.spacing,
    radius: sized.radius,
    type: sized.text,
    classes,
  };
}

const has = (index: Index, ns: string, key: string) => index.classes[ns]?.has(key) ?? false;
const keys = (index: Index, ns: string) => [...(index.classes[ns] ?? [])];

function nearestColor(index: Index, value: string): string {
  const rgb = toRgb(value);
  if (!rgb) return "a colour role from tokens.css, such as `foreground` or `primary`";
  const dist = (a: [number, number, number]) =>
    (a[0] - rgb[0]) ** 2 + (a[1] - rgb[1]) ** 2 + (a[2] - rgb[2]) ** 2;
  const best = [...index.colors].sort((a, b) => dist(a.rgb) - dist(b.rgb))[0];
  if (!best) return "a colour token";
  return `\`${best.name}\` (\`bg-${best.name}\` / \`text-${best.name}\` / \`var(--${best.name})\`)`;
}

function nearest(list: Sized[], px: number): Sized | null {
  // On a tie, the larger step: a value between two steps usually wanted more room.
  return [...list].sort((a, b) => Math.abs(a.px - px) - Math.abs(b.px - px) || b.px - a.px)[0] ?? null;
}

function sizeSuggestion(index: Index, px: number, kind: "space" | "radius" | "type", prefix?: string): string {
  const list = index[kind];
  const best = nearest(list, px);
  if (!best) return `a ${kind} token`;
  const cls = prefix ? `\`${prefix}-${best.key}\`` : null;
  return `${cls ? `${cls} or ` : ""}\`var(--${best.name})\` (${best.px}px)`;
}

// ---------------------------------------------------------------------------
// Tailwind classes
// ---------------------------------------------------------------------------

const SPACING_PREFIXES = "p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|w|h|min-w|min-h|max-w|max-h|size|top|left|right|bottom|inset|inset-x|inset-y|translate-x|translate-y|scroll-m|scroll-p|basis";
const COLOR_PREFIXES = "bg|text|border|border-t|border-b|border-l|border-r|border-x|border-y|ring|ring-offset|outline|fill|stroke|from|via|to|divide|decoration|accent|caret|placeholder|shadow";
const TAILWIND_PALETTE = /^(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(-\d+)?(\/\d+)?$/;
/** What follows bg-, text-, border- and friends when it is not a colour. */
const NOT_A_COLOR =
  /^(transparent|current|inherit|none|center|left|right|justify|start|end|balance|pretty|wrap|nowrap|ellipsis|clip|solid|dashed|dotted|double|hidden|cover|contain|fixed|local|scroll|repeat|no-repeat|auto|inset|[trblxyse]|[trblxyse]-\d+|x|y|collapse|separate|offset-.*|origin-.*|linear-.*|radial-.*|conic-.*|gradient-.*|blend-.*|opacity-.*|clip-.*|spacing-.*|size-.*|position-.*|bottom|top|shadow|sm|md|lg|xl|2xl|inner|upper|lower|capitalize|ellipsis|underline|overline|line-through|ltr|rtl)$/;
const SIZE_KEYWORDS = new Set(["auto", "full", "screen", "min", "max", "fit", "px", "0", "dvh", "svh", "lvh", "dvw", "1/2", "1/3", "2/3", "1/4", "3/4"]);

/** The class strings on a line: className="...", cn("..."), cva template parts. */
/** Each class-list string on a line, split into its classes. */
function classLists(line: string): string[][] {
  const out: string[][] = [];
  for (const m of line.matchAll(/(["'`])((?:(?!\1).)*)\1/g)) {
    const text = m[2];
    // Only strings that look like class lists: words with dashes or colons.
    if (!/(^|\s)[a-z][a-z0-9-]*(-|:)[^\s]*/.test(text)) continue;
    if (/[/.]\w+\.(tsx?|css|json)|https?:|@\//.test(text)) continue;
    out.push(text.split(/\s+/).filter(Boolean));
  }
  return out;
}

function checkClass(raw: string, index: Index): Omit<Finding, "file" | "line"> | null {
  // Drop variants (hover:, md:, dark:) and the important mark.
  const cls = raw.split(":").pop()!.replace(/^!/, "").replace(/!$/, "");
  const neg = cls.startsWith("-") ? cls.slice(1) : cls;

  const arbitrary = /^([a-z-]+)-\[(.+)\]$/.exec(neg);
  if (arbitrary) {
    const [, prefix, inner] = arbitrary;
    const vars = [...inner.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1]);
    const rest = inner.replace(/var\(--[a-z0-9-]+\)/g, "").replace(/[\s,_()]|calc|\*|\+|-|\/|\d*\.?\d+(?!px|rem)/g, "");
    if (vars.length && vars.every((v) => index.names.has(v)) && !rest) return null;
    const value = inner.replace(/_/g, " ");
    if (toRgb(value)) {
      return { rule: "arbitrary-value", found: raw, suggestion: `use ${nearestColor(index, value)}` };
    }
    const px = toPx(value);
    if (px !== null) {
      const kind = prefix === "rounded" || prefix.startsWith("rounded-") ? "radius" : prefix === "text" ? "type" : "space";
      return { rule: "arbitrary-value", found: raw, suggestion: `use ${sizeSuggestion(index, px, kind, prefix)}` };
    }
    return { rule: "arbitrary-value", found: raw, suggestion: "use a Genome token class, or `[var(--token)]` with a token from tokens.css" };
  }

  const color = new RegExp(`^(${COLOR_PREFIXES})-(.+)$`).exec(neg);
  if (color) {
    const [, prefix, value] = color;
    const base = value.replace(/\/\d+$/, "");
    if (TAILWIND_PALETTE.test(value)) {
      const hex = { white: "#ffffff", black: "#000000" }[base] ?? null;
      return {
        rule: "unknown-class",
        found: raw,
        suggestion: `Tailwind's palette is off here. Use a colour role: ${hex ? nearestColor(index, hex) : `\`${prefix}-` + "foreground` / `" + `${prefix}-primary\` / \`${prefix}-muted-foreground\``}`,
      };
    }
    // A role the components ask for that this Genome's theme has no colour for:
    // Tailwind would write nothing, and the element would lose its colour.
    if (
      !has(index, "color", base) &&
      !NOT_A_COLOR.test(base) &&
      !(prefix === "text" && has(index, "text", base)) &&
      !(prefix === "shadow" && has(index, "shadow", base)) &&
      !(prefix === "accent") &&
      !/^\d/.test(base)
    ) {
      return {
        rule: "unknown-class",
        found: raw,
        suggestion: `the Genome has no colour \`${base}\`, so this class draws nothing. Use one of its roles: ${keys(index, "color").slice(0, 8).map((c) => `${prefix}-${c}`).join(", ")}`,
      };
    }
  }

  const spacing = new RegExp(`^(${SPACING_PREFIXES})-(\\d+(?:\\.\\d+)?)$`).exec(neg);
  if (spacing) {
    const [, prefix, n] = spacing;
    if (!SIZE_KEYWORDS.has(n) && !has(index, "spacing", n)) {
      return {
        rule: "unknown-class",
        found: raw,
        suggestion: `\`${n}\` is not on the spacing scale (the number is px). Use ${sizeSuggestion(index, Number(n), "space", prefix)}`,
      };
    }
  }

  const rounded = /^rounded(?:-[trblse]{1,2})?-(.+)$/.exec(neg);
  if (rounded && !has(index, "radius", rounded[1]) && !/^\[/.test(rounded[1])) {
    return { rule: "unknown-class", found: raw, suggestion: `radius \`${rounded[1]}\` is not in the Genome. Use one of: ${keys(index, "radius").map((r) => `rounded-${r}`).join(", ")}` };
  }

  const textSize = /^text-(xs|sm|base|lg|xl|\dxl)$/.exec(neg);
  // Tailwind's own names, unless the Genome defines a type size under that name (Aurum has text-2xl).
  if (textSize && !has(index, "text", textSize[1])) {
    return { rule: "unknown-class", found: raw, suggestion: `Tailwind's type scale is off here. Use one of: ${keys(index, "text").map((t) => `text-${t}`).join(", ")}` };
  }

  const shadow = /^shadow-(sm|md|lg|xl|2xl|inner)$/.exec(neg);
  if (shadow) {
    return { rule: "unknown-class", found: raw, suggestion: `Use one of: ${keys(index, "shadow").map((s) => `shadow-${s}`).join(", ")}` };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\([^)]*\)/g;
const LENGTH_LITERAL = /(?<![\w.-])(-?\d*\.?\d+)(px|rem)\b/g;
const RAW_ELEMENTS: Record<string, string> = {
  button: "Button",
  a: "TextLink, or Button with href",
  input: "Input",
  textarea: "Input",
  select: "a Genome field component (build one in components/flash if the Genome has none)",
  h1: "Heading level={1}",
  h2: "Heading level={2}",
  h3: "Heading level={3}",
  h4: "Heading level={4}",
  h5: "Heading level={4}",
  h6: "Heading level={4}",
  p: "Text",
  img: "an image component with alt text (build one in components/flash if the Genome has none)",
};
const KNOWN_PACKAGES = /^(react|react-dom|next(\/.*)?)$/;
const IGNORE = /flash-check-ignore/;

function isComment(line: string): boolean {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*");
}

/** Type at these sizes counts as large text, which WCAG holds to 3:1 instead of 4.5:1. */
const LARGE_TEXT = /^text-(display|h1|h2|h3)$/;

/**
 * Text and ground set on the same element (`bg-accent text-muted-foreground`):
 * their contrast in light and in dark, from the Genome's own values, before
 * anything renders. Classes behind a variant (hover:, dark:) or with an opacity
 * (`text-foreground/60`) are left to the axe pass in `flash look`.
 */
function checkContrast(classes: string[], index: Index): Omit<Finding, "file" | "line"> | null {
  const plain = classes.filter((c) => !c.includes(":") && !c.includes("/"));
  const role = (prefix: string) =>
    plain.map((c) => (c.startsWith(prefix) ? c.slice(prefix.length) : "")).find((k) => k && has(index, "color", k));
  const fg = role("text-");
  const bg = role("bg-");
  if (!fg || !bg) return null;
  const min = plain.some((c) => LARGE_TEXT.test(c)) ? 3 : 4.5;
  for (const mode of ["light", "dark"] as const) {
    const a = index.modes[mode].get(fg);
    const b = index.modes[mode].get(bg);
    if (!a || !b) continue;
    const ratio = contrast(a, b);
    if (ratio < min) {
      const better = ["foreground", `${bg}-foreground`].filter((k) => has(index, "color", k) && k !== fg);
      return {
        rule: "low-contrast",
        found: `text-${fg} on bg-${bg}: ${ratio.toFixed(2)}:1 in ${mode}, needs ${min}:1`,
        suggestion: better.length ? `use ${better.map((k) => `text-${k}`).join(" or ")}` : "pick a text role that reaches WCAG AA on this ground",
      };
    }
  }
  return null;
}

export function checkSource(file: string, text: string, genome: Genome, index = indexTokens(genome.tokens)): Finding[] {
  const findings: Finding[] = [];
  const lines = text.split("\n");
  const isCss = file.endsWith(".css");
  const inComponents = file.startsWith("components/flash/");
  const known = new Set([...Object.keys(IMPLEMENTED), ...genome.components.map((c) => c.name)]);
  const push = (line: number, f: Omit<Finding, "file" | "line">) => findings.push({ file, line: line + 1, ...f });

  // Components imported from a package other than React and Next: unknown to the Genome.
  if (!isCss) {
    for (const m of text.matchAll(/import\s+(?:type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g)) {
      const [, what, from] = m;
      if (/^import\s+type/.test(m[0])) continue;
      if (from.startsWith(".") || from.startsWith("@/") || KNOWN_PACKAGES.test(from)) continue;
      const names = [...what.matchAll(/\b([A-Z][A-Za-z0-9]*)\b/g)].map((x) => x[1]);
      const used = names.filter((n) => new RegExp(`<${n}[\\s/>]`).test(text));
      if (!used.length) continue;
      const line = text.slice(0, m.index).split("\n").length - 1;
      for (const n of used) {
        push(line, {
          rule: "unknown-component",
          found: `${n} from "${from}"`,
          suggestion: known.has(n)
            ? `import ${n} from "@/components/flash"`
            : `not a Genome component. Use one from @/components/flash, or build ${n} there from tokens`,
        });
      }
    }
  }

  lines.forEach((line, i) => {
    if (IGNORE.test(line) || (i > 0 && IGNORE.test(lines[i - 1]))) return;
    if (isComment(line)) return;
    if (/^\s*import\s/.test(line)) return;

    for (const m of line.matchAll(COLOR_LITERAL)) {
      // A fragment such as "#faq" never matches (the \b needs hex to the end); a
      // five or seven digit hex is not a colour either.
      if (m[0].startsWith("#") && !toRgb(m[0])) continue;
      // Inside an arbitrary class such as bg-[#f00]: reported once, as arbitrary-value.
      if (/\[[^\]\s]*$/.test(line.slice(0, m.index))) continue;
      push(i, { rule: "off-system-color", found: m[0], suggestion: `use ${nearestColor(index, m[0])}` });
    }

    if (isCss || /style=\{\{|style:\s*\{/.test(line) || /^\s*[a-zA-Z]+:\s*["'`]?-?\d/.test(line)) {
      for (const m of line.matchAll(LENGTH_LITERAL)) {
        if (/\[[^\]]*$/.test(line.slice(0, m.index))) continue; // inside an arbitrary class, reported there
        if (Number(m[1]) === 0) continue;
        const px = m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
        const prop = line.slice(0, m.index).toLowerCase();
        const kind = /radius/.test(prop) ? "radius" : /font-size|fontsize/.test(prop) ? "type" : "space";
        push(i, { rule: "off-system-value", found: m[0], suggestion: `use ${sizeSuggestion(index, px, kind)}` });
      }
    }

    // React style objects take unitless numbers as px: { padding: 13 }.
    if (!isCss && /style=\{\{/.test(line)) {
      for (const m of line.matchAll(/\b(padding\w*|margin\w*|gap|rowGap|columnGap|fontSize|borderRadius|width|height|top|left|right|bottom|inset)\s*:\s*(-?\d*\.?\d+)(?![\w%.])/g)) {
        if (Number(m[2]) === 0) continue;
        const kind = m[1] === "borderRadius" ? "radius" : m[1] === "fontSize" ? "type" : "space";
        push(i, { rule: "off-system-value", found: `${m[1]}: ${m[2]}`, suggestion: `use ${sizeSuggestion(index, Number(m[2]), kind)}` });
      }
    }

    for (const m of line.matchAll(/var\(--([a-z0-9-]+)/gi)) {
      const name = m[1];
      if (name.startsWith("tw-") || index.names.has(name)) continue;
      // --fx-* are written at run time by the pointer effects (components/flash/fx), not tokens.
      if (name.startsWith("fx-")) continue;
      // Variables a CSS file defines for itself are fine.
      if (isCss && new RegExp(`--${name}\\s*:`).test(text)) continue;
      push(i, { rule: "unknown-token", found: `var(--${name})`, suggestion: "no such token in tokens.css. Pick one from AGENTS.md > Tokens" });
    }

    if (!isCss) {
      for (const classes of classLists(line)) {
        for (const cls of classes) {
          const f = checkClass(cls, index);
          if (f) push(i, f);
        }
        const low = checkContrast(classes, index);
        if (low) push(i, low);
      }
      if (!inComponents) {
        for (const m of line.matchAll(/<(button|a|input|textarea|select|h[1-6]|p|img)[\s>/]/g)) {
          push(i, { rule: "raw-element", found: `<${m[1]}>`, suggestion: `use ${RAW_ELEMENTS[m[1]]} from @/components/flash` });
        }
      }
    }
  });
  return findings;
}

export function check(root: string, genome: Genome, files?: string[]): CheckResult {
  const list = (files?.length ? files : uiFiles(root))
    .map((f) => relative(root, join(root, f)).split(sep).join("/"))
    .filter((f) => UI_EXTENSIONS.has(extname(f)) && !SKIP_FILES.has(f) && existsSync(join(root, f)));
  const index = indexTokens(genome.tokens);
  const findings = list.flatMap((f) => checkSource(f, readFileSync(join(root, f), "utf8"), genome, index));
  return { files: list.length, findings };
}

export function formatFindings(result: CheckResult): string {
  if (!result.findings.length) {
    return `flash check: ${result.files} file${result.files === 1 ? "" : "s"}, all on the Genome.`;
  }
  const lines = result.findings.map((f) => `  ${f.file}:${f.line}  ${f.rule}  ${f.found}\n      -> ${f.suggestion}`);
  const filesWith = new Set(result.findings.map((f) => f.file)).size;
  return [
    `flash check: ${result.findings.length} finding${result.findings.length === 1 ? "" : "s"} in ${filesWith} of ${result.files} files`,
    "",
    ...lines,
    "",
    "Fix each with the suggested token or component, or add a `flash-check-ignore` comment where a literal is intended.",
  ].join("\n");
}
