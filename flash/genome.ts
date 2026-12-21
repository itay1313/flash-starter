/**
 * Loads the Genome this project builds on, from the files a pull leaves in
 * the repo: tokens.css at the root, and components.json and kit.md under
 * genome/. Nothing here talks to the network.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { IMPLEMENTED } from "./implemented";
import { contrast, finalValue, parseTokens, resolveValue, themeSlot, type Token } from "./tokens-css";

export interface GenomeComponent {
  id: string;
  name: string;
  category?: string;
  description?: string;
  variants: string[];
  sizes?: string[];
  states?: string[];
  props?: Record<string, string>;
  usage?: { use?: string; avoid?: string };
}

export interface Genome {
  name: string;
  /** "built-in" for the Genome that ships with the starter, else the Flash id. */
  source: "built-in" | { genomeId: number; apiUrl: string };
  tokens: Token[];
  components: GenomeComponent[];
  /** genome/kit.md when the pull wrote one: Flash's own guidance for agents. */
  kit?: string;
  /** DESIGN.md beside tokens.css when the pull wrote one: how to compose with this system. */
  hasDesignGuide?: boolean;
  /** tokens.css keeps dark mode on :root and light under .light. */
  darkFirst: boolean;
}

export const PATHS = {
  tokensCss: "tokens.css",
  components: "genome/components.json",
  kit: "genome/kit.md",
  design: "DESIGN.md",
  builtIn: "genome/built-in.json",
  config: "genome.config.json",
} as const;

/** What the starter's components need from any Genome, shipped with the starter. */
export const STARTER_DEFAULTS = fileURLToPath(new URL("../genome/starter-defaults.css", import.meta.url));

/** The starter's own name for a component, matched without regard to case: `button` is Button. */
function componentName(raw: string): string {
  const clean = raw.replace(/[^A-Za-z0-9]/g, "");
  const known = Object.keys(IMPLEMENTED).find((k) => k.toLowerCase() === clean.toLowerCase());
  return known ?? clean.charAt(0).toUpperCase() + clean.slice(1);
}

function slug(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

/**
 * Flash writes components.json as an array of components. Older files wrap
 * it as `{ components: [...] }`, and variants can be names or objects.
 */
export function normalizeComponents(raw: unknown): GenomeComponent[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { components?: unknown }).components)
      ? (raw as { components: unknown[] }).components
      : [];
  const out: GenomeComponent[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    if (typeof c.name !== "string" || !c.name) continue;
    const names = (v: unknown): string[] =>
      Array.isArray(v)
        ? v
            .map((x) =>
              typeof x === "string"
                ? x
                : x && typeof x === "object" && typeof (x as { name?: unknown }).name === "string"
                  ? (x as { name: string }).name
                  : null,
            )
            .filter((x): x is string => !!x)
        : [];
    out.push({
      id: typeof c.id === "string" && c.id ? slug(c.id) : slug(c.name),
      name: componentName(c.name),
      category: typeof c.category === "string" ? c.category : undefined,
      description: typeof c.description === "string" ? c.description : undefined,
      variants: names(c.variants),
      sizes: names(c.sizes),
      states: names(c.states),
      props: c.props && typeof c.props === "object" ? (c.props as Record<string, string>) : undefined,
      usage: c.usage && typeof c.usage === "object" ? (c.usage as GenomeComponent["usage"]) : undefined,
    });
  }
  return out;
}

/**
 * Colour roles the starter's components use, and the roles a Genome may call
 * them instead, in order. Flash Genomes name some roles differently
 * (`brand`, `primary-subtle`), and a borrowed role keeps the Genome's own
 * look where a starter default would bring the built-in pink.
 */
export const COLOR_ALIASES: Record<string, string[]> = {
  "surface-raised": ["surface", "background"],
  surface: ["muted", "background"],
  muted: ["surface"],
  "muted-foreground": ["foreground"],
  "border-strong": ["border"],
  input: ["border-strong", "border"],
  ring: ["focus", "primary"],
  "primary-hover": ["primary"],
  secondary: ["muted", "surface"],
  "secondary-hover": ["secondary", "muted"],
  "secondary-foreground": ["foreground"],
  accent: ["primary"],
  "accent-hover": ["primary-hover", "accent"],
  "accent-foreground": ["primary-foreground"],
  "accent-subtle": ["primary-subtle", "muted"],
  "accent-text": ["brand", "primary"],
  "success-subtle": ["muted"],
  "warning-subtle": ["muted"],
  "destructive-subtle": ["muted"],
  "success-foreground": ["background"],
  "warning-foreground": ["background"],
  "destructive-foreground": ["background"],
  // Not colours, but borrowed the same way: a Genome's own faces beat the starter's.
  "font-text": ["font-body", "font-sans", "font-primary", "font-base"],
  "font-heading": ["font-display", "font-headline", "font-sans", "font-primary"],
  "font-mono": ["font-code"],
};

/**
 * Fills what the starter's components need and the pulled Genome lacks.
 * A colour borrows the Genome's nearest role; anything else takes the
 * starter's default. Ramp steps come along only when a default reads them.
 */
export function withFallbacks(pulled: Token[], defaults: Token[]): Token[] {
  const have = new Map(pulled.map((t) => [t.name, t]));
  const slots = new Set(
    pulled.map((t) => themeSlot(t)).filter((x) => x !== null).map((x) => `${x.ns}:${x.key}`),
  );
  const added: Token[] = [];
  for (const d of defaults) {
    if (d.group === "ramp") continue;
    const slot = themeSlot(d);
    // Filled already when the Genome has a token in the same place, under any name.
    if (slot ? slots.has(`${slot.ns}:${slot.key}`) : have.has(d.name)) continue;
    if (d.group === "color" || d.group === "font") {
      const alias = (COLOR_ALIASES[d.name] ?? []).find((a) => have.has(a));
      if (alias) {
        added.push({ name: d.name, value: `var(--${alias})`, resolved: finalValue(have.get(alias)!), group: d.group, fallback: `var(--${alias})` });
        continue;
      }
    }
    // A name the Genome uses for something else stays the Genome's.
    const name = have.has(d.name) ? `starter-${d.name}` : d.name;
    added.push({ ...d, name, fallback: "starter default" });
  }
  // Ramp steps a default reads, such as shadows mixing var(--neutral-1000).
  const needs = new Set(
    added.flatMap((t) => [...`${t.value} ${t.dark ?? ""}`.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1])),
  );
  for (const d of defaults) {
    if (d.group === "ramp" && needs.has(d.name) && !have.has(d.name)) added.push({ ...d, fallback: "starter default" });
  }
  return [...pulled, ...added];
}

/** Where accent text sits: the page, surfaces and an accent Badge. */
const ACCENT_TEXT_GROUNDS = ["background", "surface", "surface-raised", "accent-subtle"];
const AA = 4.5;

/**
 * A borrowed `accent-text` (the Genome's primary used as text) can be too
 * faint for small type, such as an eyebrow or a Badge. In each mode this picks
 * the nearest step of the same ramp that reaches WCAG AA on every ground it
 * sits on. A Genome's own accent-text is never changed.
 */
export function readableAccentText(tokens: Token[]): Token[] {
  const i = tokens.findIndex((t) => t.name === "accent-text" && t.fallback);
  if (i < 0) return tokens;
  const byName = new Map(tokens.map((t) => [t.name, t]));
  const modes = {
    light: (n: string) => byName.get(n)?.value,
    dark: (n: string) => {
      const t = byName.get(n);
      return t?.dark ?? t?.value;
    },
  };
  const pick = (lookup: (n: string) => string | undefined): string | undefined => {
    const grounds = ACCENT_TEXT_GROUNDS.map((g) => lookup(g) && resolveValue(lookup(g)!, lookup)).filter(
      (g): g is string => Boolean(g),
    );
    const readable = (value: string) =>
      grounds.every((g) => {
        const c = contrast(resolveValue(value, lookup), g);
        return Number.isNaN(c) || c >= AA;
      });
    // Follow the borrowing chain to the ramp step it lands on, such as primary-500.
    let v = lookup("accent-text");
    let step: RegExpExecArray | null = null;
    for (let k = 0; v && k < 12 && !step; k++) {
      const m = /^var\(--([a-z0-9-]+)\)$/i.exec(v.trim());
      if (!m) break;
      step = /^(.+)-(\d+)$/.exec(m[1]);
      v = lookup(m[1]);
    }
    if (readable("var(--accent-text)") || !step) return undefined;
    const [, family, n] = step;
    const candidates = tokens
      .map((t) => new RegExp(`^${family}-(\\d+)$`).exec(t.name))
      .filter((m): m is RegExpExecArray => m !== null)
      .sort((a, b) => Math.abs(Number(a[1]) - Number(n)) - Math.abs(Number(b[1]) - Number(n)));
    const best = candidates.find((m) => readable(`var(--${m[0]})`));
    return best ? `var(--${best[0]})` : undefined;
  };
  const light = pick(modes.light);
  const dark = pick(modes.dark);
  if (!light && !dark) return tokens;
  const t = tokens[i];
  const next: Token = {
    ...t,
    value: light ?? t.value,
    dark: dark ?? (light ? t.value : undefined),
    fallback: `${t.fallback}, a step that reads at AA`,
  };
  return tokens.map((x, k) => (k === i ? next : x));
}

export function loadGenome(root: string): Genome {
  const tokensPath = join(root, PATHS.tokensCss);
  if (!existsSync(tokensPath)) {
    throw new Error(
      `No ${PATHS.tokensCss} in ${root}. Run \`pnpm flash pull\` to pull the Genome first.`,
    );
  }
  const { tokens, darkFirst } = parseTokens(readFileSync(tokensPath, "utf8"));
  const componentsPath = join(root, PATHS.components);
  const components = existsSync(componentsPath)
    ? normalizeComponents(JSON.parse(readFileSync(componentsPath, "utf8")))
    : [];
  const kitPath = join(root, PATHS.kit);
  const kit = existsSync(kitPath) ? readFileSync(kitPath, "utf8") : undefined;

  let name = "Flash Starter";
  let source: Genome["source"] = "built-in";
  const configPath = join(root, PATHS.config);
  if (existsSync(configPath)) {
    const config = JSON.parse(readFileSync(configPath, "utf8")) as {
      genomeId?: number;
      name?: string;
      apiUrl?: string;
    };
    if (typeof config.genomeId === "number") {
      source = { genomeId: config.genomeId, apiUrl: config.apiUrl ?? "https://flashdsm.com" };
      name = config.name ?? name;
    }
  } else if (existsSync(join(root, PATHS.builtIn))) {
    const meta = JSON.parse(readFileSync(join(root, PATHS.builtIn), "utf8")) as { name?: string };
    name = meta.name ?? name;
  }
  const all =
    source !== "built-in" && existsSync(STARTER_DEFAULTS)
      ? readableAccentText(withFallbacks(tokens, parseTokens(readFileSync(STARTER_DEFAULTS, "utf8")).tokens))
      : tokens;
  const hasDesignGuide = existsSync(join(root, PATHS.design));
  return { name, source, tokens: all, components, kit, hasDesignGuide, darkFirst };
}
