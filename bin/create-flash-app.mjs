#!/usr/bin/env node
/**
 * create-flash-app: a new Next.js project on a Flash Genome.
 *
 *   npx github:itay1313/flash-starter my-app
 *   npx github:itay1313/flash-starter my-app --genome 46
 *
 * Copies this template, installs it, pulls the Genome (or keeps the
 * built-in one), writes the guidance for Claude, and makes the first commit.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const template = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LEAVE_OUT = new Set(["node_modules", ".next", ".git", "test-results", "playwright-report", "bin", "out", "coverage", "tsconfig.tsbuildinfo", "next-env.d.ts", ".look"]);

function arg(name) {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function ask(question, fallback) {
  if (!process.stdin.isTTY || process.argv.includes("--yes")) return fallback;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(question)).trim();
  rl.close();
  return answer || fallback;
}

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  return r.status === 0;
}

function has(cmd) {
  return spawnSync(cmd, ["--version"], { stdio: "ignore", shell: process.platform === "win32" }).status === 0;
}

const positional = process.argv.slice(2).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--genome");
const dirArg = positional[0] ?? (await ask("Project folder (my-app): ", "my-app"));
const target = resolve(dirArg);
if (existsSync(target) && readdirSync(target).length) {
  console.error(`${target} is not empty. Pick a new folder.`);
  process.exit(1);
}

let genome = arg("--genome");
if (genome === undefined) {
  genome = await ask("Genome id from Flash (Enter keeps the built-in Genome): ", "");
}
if (genome && !/^\d+$/.test(genome)) {
  console.error(`A Genome id is a number, as in 46. Got "${genome}".`);
  process.exit(1);
}

console.log(`\nCreating ${basename(target)} from Flash Starter`);
cpSync(template, target, {
  recursive: true,
  filter: (src) => !LEAVE_OUT.has(basename(src)) || dirname(src) !== template,
});

// npm leaves .gitignore out of a package, so npx may arrive without it.
if (!existsSync(join(target, ".gitignore"))) {
  writeFileSync(join(target, ".gitignore"), ["node_modules", ".next", "out", "coverage", "test-results", "playwright-report", "*.tsbuildinfo", "next-env.d.ts", ".env*.local", ""].join("\n"));
}

const pkgPath = join(target, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
pkg.name = basename(target).toLowerCase().replace(/[^a-z0-9-]/g, "-");
delete pkg.bin;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

const pm = has("pnpm") ? "pnpm" : "npm";
console.log(`\nInstalling with ${pm}`);
if (!run(pm, ["install"], target)) {
  console.error("Install failed. Fix the error above, then run the install again inside the folder.");
  process.exit(1);
}

const flash = (...args) => run(pm, pm === "npm" ? ["run", "flash", "--", ...args] : ["flash", ...args], target);
if (genome) {
  console.log(`\nPulling Genome ${genome} from Flash`);
  if (!flash("pull", "--genome", genome)) {
    console.error(`\nThe pull did not finish. The project works on the built-in Genome; run \`${pm} flash pull --genome ${genome}\` inside it to try again.`);
    flash("generate");
  }
} else {
  flash("generate");
}

if (has("git")) {
  run("git", ["init", "-q", "-b", "main"], target);
  run("git", ["add", "-A"], target);
  run("git", ["commit", "-q", "-m", "Start from Flash Starter"], target);
}

const r = pm === "npm" ? "npm run" : "pnpm";
console.log(`
Ready. Next:

  cd ${dirArg}
  ${r} dev            the site at http://localhost:3000
  claude              Claude Code reads CLAUDE.md and AGENTS.md
  ${r} flash check    what is off the Genome
`);
