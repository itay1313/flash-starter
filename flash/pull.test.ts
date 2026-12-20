import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { linkedGenomeId, pull, STARTER_OUTPUTS, type Runner } from "./pull";

function project(linked?: number): string {
  const root = mkdtempSync(join(tmpdir(), "flash-pull-"));
  cpSync("tokens.css", join(root, "tokens.css"));
  if (linked) writeFileSync(join(root, "genome.config.json"), JSON.stringify({ version: 2, genomeId: linked, name: "Team", outputs: { tokensCss: "styles/tokens.css" } }));
  return root;
}

/** A stand-in for `npx @flashdsm/genome`: records calls, `link` writes the config. */
function fakeGenome(opts: { linkTo?: number; pullOk?: boolean } = {}) {
  const calls: string[] = [];
  const run: Runner = (args, cwd) => {
    calls.push(args[0]);
    if (args[0] === "link" && opts.linkTo) {
      writeFileSync(join(cwd, "genome.config.json"), JSON.stringify({ version: 2, genomeId: opts.linkTo, name: "Picked" }));
    }
    if (args[0] === "pull") return { ok: opts.pullOk ?? true };
    return { ok: true };
  };
  return { run, calls };
}

const quiet = () => {};

describe("flash pull", () => {
  it("uses the built-in Genome when the project is not linked", () => {
    const g = fakeGenome();
    expect(pull({ root: project(), run: g.run, log: quiet })).toBe("built-in");
    expect(g.calls).toEqual([]);
  });

  it("pulls with Flash's own CLI when linked, into the starter's paths", () => {
    const root = project(46);
    const g = fakeGenome();
    expect(pull({ root, run: g.run, log: quiet })).toBe("pulled");
    expect(g.calls).toEqual(["pull"]);
    const config = JSON.parse(readFileSync(join(root, "genome.config.json"), "utf8"));
    expect(config.outputs).toEqual({ ...STARTER_OUTPUTS });
    expect(config.genomeId).toBe(46);
  });

  it("signs in, links and pulls for --genome", () => {
    const root = project();
    const g = fakeGenome({ linkTo: 46 });
    expect(pull({ root, genome: 46, run: g.run, log: quiet })).toBe("pulled");
    expect(g.calls).toEqual(["login", "link", "pull"]);
  });

  it("stops when the sign-in picked another Genome", () => {
    const g = fakeGenome({ linkTo: 7 });
    const lines: string[] = [];
    expect(pull({ root: project(), genome: 46, run: g.run, log: (l) => lines.push(l) })).toBe("wrong-genome");
    expect(g.calls).toEqual(["login", "link"]);
    expect(lines.join("\n")).toContain("Picked (7), not 46. Nothing was pulled and the link is as it was.");
  });

  it("puts the link back when the pick was wrong, so dev does not pull it", () => {
    const root = project();
    const g = fakeGenome({ linkTo: 7 });
    pull({ root, genome: 46, run: g.run, log: quiet });
    expect(linkedGenomeId(root)).toBeNull();
    const linked = project(12);
    pull({ root: linked, genome: 46, run: fakeGenome({ linkTo: 7 }).run, log: quiet });
    expect(linkedGenomeId(linked)).toBe(12);
  });

  it("links whatever is picked for --link", () => {
    const g = fakeGenome({ linkTo: 7 });
    expect(pull({ root: project(), link: true, run: g.run, log: quiet })).toBe("pulled");
    expect(g.calls).toEqual(["login", "link", "pull"]);
  });

  it("never fails dev or build when Flash is unreachable", () => {
    const g = fakeGenome({ pullOk: false });
    expect(pull({ root: project(46), ifLinked: true, run: g.run, log: quiet })).toBe("offline");
    expect(pull({ root: project(46), run: g.run, log: quiet })).toBe("failed");
  });

  it("does not write a config for a project that has none", () => {
    const root = project();
    pull({ root, run: fakeGenome().run, log: quiet });
    expect(existsSync(join(root, "genome.config.json"))).toBe(false);
  });
});
