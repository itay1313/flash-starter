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
import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
  const path = join(root, PATHS.config);
  if (!existsSync(path)) return null;
  const id = (JSON.parse(readFileSync(path, "utf8")) as { genomeId?: unknown }).genomeId;
  return typeof id === "number" ? id : null;
}

export interface PullOptions {
  root: string;
  /** Link to this Genome first: sign in, pick it, link, then pull. */
  genome?: number;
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

  if (opts.genome !== undefined) {
    log(`Signing in to Flash. In the browser, choose Genome ${opts.genome}.`);
    if (!run(["login"], root).ok) return "failed";
    if (!run(["link"], root).ok) return "failed";
    const linked = linkedGenomeId(root);
    if (linked !== null && linked !== opts.genome) {
      log(`The sign-in chose Genome ${linked}, not ${opts.genome}. Run \`pnpm flash pull --genome ${opts.genome}\` again and pick ${opts.genome} in the browser.`);
      return "wrong-genome";
    }
  }

  if (linkedGenomeId(root) === null && opts.genome === undefined) {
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
