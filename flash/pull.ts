/**
 * `flash pull`: brings the Genome into this repo, then regenerates.
 *
 * The pull itself is Flash's own `@flashdsm/genome` CLI, not a copy of it:
 *   login  the browser sign-in, where you pick the Genome
 *   link   writes genome.config.json for that Genome
 *   pull   writes tokens.css, genome/components.json and genome/kit.md
 *
 * Without genome.config.json the project runs on the built-in Genome, and
 * pull only regenerates.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PATHS } from "./genome";

export type Runner = (args: string[], cwd: string) => { ok: boolean; output?: string };

export const GENOME_CLI = ["-y", "@flashdsm/genome@latest"];

/** Runs `npx @flashdsm/genome <args>` with the terminal attached, for the browser sign-in. */
export const npxRunner: Runner = (args, cwd) => {
  const r = spawnSync("npx", [...GENOME_CLI, ...args], { cwd, stdio: "inherit", shell: process.platform === "win32" });
  return { ok: r.status === 0 };
};

/**
 * Where the pull writes. AGENTS.md is generated from the Genome by this
 * starter, so the Genome's own copy goes under genome/ instead of the root.
 */
export const STARTER_OUTPUTS = {
  tokensCss: "tokens.css",
  tokensDtcg: "genome/design-tokens.json",
  agentsMd: "genome/AGENTS.genome.md",
  genomeDir: "genome/",
};

export function pointOutputs(root: string): boolean {
  const path = join(root, PATHS.config);
  if (!existsSync(path)) return false;
  const config = JSON.parse(readFileSync(path, "utf8")) as { outputs?: Record<string, string> };
  const outputs = { ...(config.outputs ?? {}), ...STARTER_OUTPUTS };
  if (JSON.stringify(outputs) === JSON.stringify(config.outputs)) return false;
  writeFileSync(path, `${JSON.stringify({ ...config, outputs }, null, 2)}\n`);
  return true;
}

export function linkedGenomeId(root: string): number | null {
  return linkedGenome(root)?.id ?? null;
}

export function linkedGenome(root: string): { id: number; name?: string } | null {
  const path = join(root, PATHS.config);
  if (!existsSync(path)) return null;
  const c = JSON.parse(readFileSync(path, "utf8")) as { genomeId?: unknown; name?: unknown };
  return typeof c.genomeId === "number"
    ? { id: c.genomeId, name: typeof c.name === "string" ? c.name : undefined }
    : null;
}

export interface PullOptions {
  root: string;
  /** Link to this Genome first: sign in, pick it, link, then pull. */
  genome?: number;
  /** Sign in and link to whichever Genome is picked in the browser. */
  link?: boolean;
  /** For dev and build: pull when linked, and never fail the build if Flash is unreachable. */
  ifLinked?: boolean;
  run?: Runner;
  log?: (line: string) => void;
}

export type PullOutcome = "built-in" | "pulled" | "offline" | "failed" | "wrong-genome";

export function pull(opts: PullOptions): PullOutcome {
  const run = opts.run ?? npxRunner;
  const log = opts.log ?? ((l: string) => console.log(l));
  const { root } = opts;

  if (opts.genome !== undefined || opts.link) {
    log(
      opts.genome !== undefined
        ? `Signing in to Flash. The page lists Genomes by name: pick the one whose editor URL ends in /ds/${opts.genome}/.`
        : "Signing in to Flash. Pick the Genome this project builds on.",
    );
    const configPath = join(root, PATHS.config);
    const before = existsSync(configPath) ? readFileSync(configPath, "utf8") : null;
    if (!run(["login"], root).ok) return "failed";
    if (!run(["link"], root).ok) return "failed";
    const linked = linkedGenome(root);
    if (linked) log(`Linked to ${linked.name ?? "Genome"} (${linked.id}).`);
    if (opts.genome !== undefined && linked && linked.id !== opts.genome) {
      // Put the link back as it was, so the next dev or build does not pull the wrong Genome.
      if (before === null) rmSync(configPath, { force: true });
      else writeFileSync(configPath, before);
      log(`That is ${linked.name ?? "another Genome"} (${linked.id}), not ${opts.genome}. Nothing was pulled and the link is as it was. Run the command again and pick the other one, or \`pnpm flash pull --link\` to keep this one.`);
      return "wrong-genome";
    }
  }

  if (linkedGenomeId(root) === null && opts.genome === undefined && !opts.link) {
    if (!opts.ifLinked) log("Not linked to a Genome in Flash: using the built-in Genome. `pnpm flash pull --genome <id>` pulls yours.");
    return "built-in";
  }

  pointOutputs(root);
  const ok = run(["pull", "--confirm", "--cwd", root], root).ok;
  if (ok) return "pulled";
  if (opts.ifLinked) {
    log("Could not pull from Flash (offline, or not signed in on this machine). Building with the Genome files already in the repo.");
    return "offline";
  }
  return "failed";
}
