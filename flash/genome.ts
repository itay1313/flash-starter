/**
 * Loads the Genome this project builds on, from the files a pull leaves in
 * the repo: tokens.css at the root, and components.json and kit.md under
 * genome/. Nothing here talks to the network.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTokensCss, type Token } from "./tokens-css";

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
}

export const PATHS = {
  tokensCss: "tokens.css",
  components: "genome/components.json",
  kit: "genome/kit.md",
  builtIn: "genome/built-in.json",
  defaults: "genome/starter-defaults.css",
  config: "genome.config.json",
} as const;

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
      name: c.name.replace(/[^A-Za-z0-9]/g, ""),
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
};

/**
 * Fills what the starter's components need and the pulled Genome lacks.
 * A colour borrows the Genome's nearest role; anything else takes the
 * starter's default. Ramp steps come along only when a default reads them.
 */
export function withFallbacks(pulled: Token[], defaults: Token[]): Token[] {
  const have = new Map(pulled.map((t) => [t.name, t]));
  const added: Token[] = [];
  for (const d of defaults) {
    if (have.has(d.name) || d.group === "ramp") continue;
    if (d.group === "color") {
      const alias = (COLOR_ALIASES[d.name] ?? []).find((a) => have.has(a));
      if (alias) {
        added.push({ name: d.name, value: `var(--${alias})`, group: "color", fallback: `var(--${alias})` });
        continue;
      }
    }
    added.push({ ...d, fallback: "starter default" });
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

export function loadGenome(root: string): Genome {
  const tokensPath = join(root, PATHS.tokensCss);
  if (!existsSync(tokensPath)) {
    throw new Error(
      `No ${PATHS.tokensCss} in ${root}. Run \`pnpm flash pull\` to pull the Genome first.`,
    );
  }
  const tokens = parseTokensCss(readFileSync(tokensPath, "utf8"));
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
  const defaultsPath = join(root, PATHS.defaults);
  const all =
    source !== "built-in" && existsSync(defaultsPath)
      ? withFallbacks(tokens, parseTokensCss(readFileSync(defaultsPath, "utf8")))
      : tokens;
  return { name, source, tokens: all, components, kit };
}
