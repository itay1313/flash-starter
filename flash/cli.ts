/**
 * The `flash` command: `pnpm flash <generate | pull | check>`.
 */
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { check, formatFindings } from "./check";
import { generate } from "./generate";
import { loadGenome } from "./genome";
import { formatLook, look } from "./look";
import { pull } from "./pull";

const HELP = `Usage: pnpm flash <command>

  generate            Rewrite the generated files from the Genome in this repo
  pull                Pull the latest Genome from Flash, then generate
    --link            Sign in, pick a Genome in the browser, link this project to it
    --genome <id>     The same, and stop unless the pick is Genome <id>
    --if-linked       For dev and build: pull only when linked, never fail
  check [files]       Off-system values and unknown components, with what to
                      use instead. No files: every UI file. Exit 1 on a finding
    --json            Print the findings as JSON
    --hook            Claude Code hook mode: read the edited file from stdin
  look [url]          Screenshots at 390 and 1280 px in light and dark, an axe
                      AA pass and an overflow check, against the running site
                      (default http://localhost:3000). Pictures go to .look/
`;

function runGenerate(root: string, quiet = false): void {
  const result = generate(root, loadGenome(root));
  if (quiet && !result.written.length) return;
  for (const f of result.written) console.log(`  wrote ${f}`);
  if (!quiet && result.unchanged.length) console.log(`  ${result.unchanged.length} generated files already current`);
  if (result.filled.length) {
    console.log(`  note: the Genome lacks ${result.filled.length} tokens the components use; app/genome-fallbacks.css fills them (listed in AGENTS.md)`);
  }
  for (const c of result.report.missing) console.log(`  note: ${c.name} is in the Genome and not drawn yet (listed in AGENTS.md)`);
  for (const u of result.report.unstyledVariants) {
    console.log(`  note: ${u.component} has no recipe for ${u.variants.join(", ")} (listed in AGENTS.md)`);
  }
}

function hookFile(root: string): string | null {
  try {
    const input = JSON.parse(readFileSync(0, "utf8")) as { tool_input?: { file_path?: string } };
    const path = input.tool_input?.file_path;
    return path ? relative(root, resolve(root, path)) : null;
  } catch {
    return null;
  }
}

export function main(argv: string[], root = process.cwd()): number | Promise<number> {
  const [command, ...rest] = argv;
  const flag = (name: string) => rest.includes(name);
  const value = (name: string) => {
    const i = rest.indexOf(name);
    return i === -1 ? undefined : rest[i + 1];
  };

  if (command === "generate") {
    runGenerate(root);
    return 0;
  }

  if (command === "pull") {
    const id = value("--genome");
    if (id !== undefined && !/^\d+$/.test(id)) {
      console.error(`--genome takes the Genome's number, as in --genome 46. Got "${id}".`);
      return 2;
    }
    if (process.env.FLASH_PULL === "0" && flag("--if-linked")) {
      runGenerate(root, true);
      return 0;
    }
    const outcome = pull({ root, genome: id ? Number(id) : undefined, link: flag("--link"), ifLinked: flag("--if-linked") });
    if (outcome === "failed" || outcome === "wrong-genome") return 1;
    runGenerate(root, flag("--if-linked"));
    return 0;
  }

  if (command === "check") {
    const genome = loadGenome(root);
    if (flag("--hook")) {
      const file = hookFile(root);
      if (!file || file.startsWith("..")) return 0;
      const result = check(root, genome, [file]);
      if (!result.findings.length) return 0;
      // Exit 2 hands stderr back to Claude, which fixes the file in the same turn.
      console.error(formatFindings(result));
      return 2;
    }
    const files = rest.filter((a) => !a.startsWith("--"));
    const result = check(root, genome, files);
    console.log(flag("--json") ? JSON.stringify(result, null, 2) : formatFindings(result));
    return result.findings.length ? 1 : 0;
  }

  if (command === "look") {
    const url = rest.find((a) => !a.startsWith("--")) ?? "http://localhost:3000";
    return look(url, root).then(
      (results) => {
        console.log(formatLook(results));
        return results.some((r) => r.axe.length || r.overflow.length) ? 1 : 0;
      },
      (error: unknown) => {
        console.error(`Could not open ${url}. Start the site first (pnpm dev or pnpm start). ${String(error)}`);
        return 1;
      },
    );
  }

  console.log(HELP);
  return command && command !== "--help" && command !== "-h" ? 2 : 0;
}

void Promise.resolve(main(process.argv.slice(2))).then((code) => {
  process.exitCode = code;
});
