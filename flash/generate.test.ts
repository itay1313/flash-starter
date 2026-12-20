import { mkdtempSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { agentsBody, generate, registryReport, themeCss, tokensTs, webFonts, withGeneratedBlock } from "./generate";
import { loadGenome } from "./genome";

const builtIn = loadGenome(".");
const linked = loadGenome("flash/fixtures/linked");

describe("loadGenome", () => {
  it("reads the built-in Genome", () => {
    expect(builtIn.source).toBe("built-in");
    expect(builtIn.components.map((c) => c.name)).toContain("Button");
  });

  it("reads a pulled Genome: config, object variants, ids as slugs", () => {
    expect(linked.source).toEqual({ genomeId: 46, apiUrl: "https://flashdsm.com" });
    expect(linked.name).toBe("Flash1 DSM");
    expect(linked.components[0]).toMatchObject({ id: "button", variants: ["primary", "outline"] });
  });
});

describe("theme", () => {
  const css = themeCss(builtIn);

  it("switches Tailwind's own scales off", () => {
    for (const ns of ["color", "spacing", "radius", "text", "font", "shadow"]) {
      expect(css).toContain(`--${ns}-*: initial;`);
    }
  });

  it("maps every colour role and no ramp step", () => {
    expect(css).toContain("--color-muted-foreground: var(--muted-foreground);");
    expect(css).not.toContain("--color-signal-500");
  });

  it("names spacing by its px value and by its role", () => {
    expect(css).toContain("--spacing-16: var(--space-16);");
    expect(css).toContain("--spacing-section: var(--spacing-section);");
    expect(css).toContain("--container-container: var(--size-container);");
  });

  it("takes component spacing from a Flash Genome", () => {
    expect(themeCss(linked)).toContain("--spacing-button-padding-x: var(--button-padding-x);");
  });
});

describe("typed tokens", () => {
  it("writes every value as a CSS variable, with raw values for tools", () => {
    const ts = tokensTs(builtIn);
    expect(ts).toContain('"primary": "var(--primary)"');
    expect(ts).toContain('"foreground": { value: "#141413", dark: "#f1f1ee", group: "color" }');
  });
});

describe("fonts", () => {
  it("loads web fonts and skips system ones", () => {
    expect(webFonts(builtIn)).toEqual([
      { family: "Host Grotesk", mono: false },
      { family: "Fragment Mono", mono: true },
    ]);
  });
});

describe("registry", () => {
  it("reports what a pulled Genome adds that the starter does not draw", () => {
    const report = registryReport(linked);
    expect(report.missing.map((c) => c.name)).toEqual(["Toast"]);
    expect(report.unstyledVariants).toEqual([{ component: "Button", variants: ["outline"] }]);
    expect(report.local).toContain("Card");
  });

  it("puts that in AGENTS.md for the agent", () => {
    const body = agentsBody(linked);
    expect(body).toContain("`Toast` (info): Short message after an action.");
    expect(body).toContain("`Button`: outline render as the default variant");
    expect(body).toContain("id 46 on https://flashdsm.com");
  });
});

describe("generate", () => {
  it("keeps what a person wrote outside the generated block", () => {
    const first = withGeneratedBlock(null, "T", "one");
    const edited = first.replace("Add your own guidance here.", "Our own note.");
    const second = withGeneratedBlock(edited, "T", "two");
    expect(second).toContain("Our own note.");
    expect(second).toContain("two");
    expect(second).not.toContain("one\n");
  });

  it("is stable: a second run writes nothing", () => {
    const root = mkdtempSync(join(tmpdir(), "flash-gen-"));
    cpSync("tokens.css", join(root, "tokens.css"));
    cpSync("genome", join(root, "genome"), { recursive: true });
    const g = loadGenome(root);
    expect(generate(root, g).written).toHaveLength(6);
    expect(generate(root, g).written).toEqual([]);
  });

  it("matches the files committed in this repo", () => {
    const root = mkdtempSync(join(tmpdir(), "flash-gen-"));
    cpSync("tokens.css", join(root, "tokens.css"));
    cpSync("genome", join(root, "genome"), { recursive: true });
    for (const f of ["AGENTS.md", "CLAUDE.md"]) writeFileSync(join(root, f), readFileSync(f, "utf8"));
    generate(root, loadGenome(root));
    for (const f of ["app/genome-theme.css", "lib/genome/tokens.ts", "components/flash/registry.ts", "AGENTS.md", "CLAUDE.md"]) {
      expect(readFileSync(join(root, f), "utf8"), `${f} is out of date: run pnpm flash generate`).toBe(readFileSync(f, "utf8"));
    }
  });
});
