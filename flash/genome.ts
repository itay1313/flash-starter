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
  return { name, source, tokens, components, kit };
}
