import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { agentsBody, fallbacksCss, generate, modesCss, registryReport, themeCss, tokensTs, webFonts, withGeneratedBlock } from "./generate";
import { loadGenome, readableAccentText } from "./genome";
import { parseTokens } from "./tokens-css";

const builtIn = loadGenome("flash/fixtures/built-in");
const darkFirst = loadGenome("flash/fixtures/dark-first");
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

describe("a pulled Genome that lacks what the components use", () => {
  const g = linked;
  const tok = (name: string) => g.tokens.find((t) => t.name === name);

  it("keeps every token the Genome defines as it is", () => {
    expect(tok("primary")).toMatchObject({ value: "#a68624" });
    expect(tok("primary")?.fallback).toBeUndefined();
  });

  it("borrows the Genome's nearest role for a missing colour", () => {
    expect(tok("accent")).toMatchObject({ value: "var(--primary)", fallback: "var(--primary)" });
    expect(tok("surface")).toMatchObject({ value: "var(--background)" });
    expect(tok("muted-foreground")).toMatchObject({ value: "var(--foreground)" });
  });

  it("takes the starter default for missing sizes and type", () => {
    expect(tok("size-control-md")).toMatchObject({ value: "44px", fallback: "starter default" });
    expect(tok("weight-bold")).toMatchObject({ value: "650" });
    expect(tok("space-20")).toMatchObject({ value: "20px" });
    // The Genome's own 8px and 16px steps are kept; no starter copy.
    expect(tok("space-8")?.fallback).toBeUndefined();
  });

  it("brings a ramp step only when a default reads it", () => {
    expect(tok("neutral-1000")).toBeDefined();
    expect(tok("signal-500")).toBeUndefined();
  });

  it("writes the fills to CSS and tells the agent", () => {
    const css = fallbacksCss(g);
    expect(css).toContain("--accent: var(--primary);");
    expect(css).not.toContain("--primary: ");
    expect(agentsBody(g)).toContain("### Filled by the starter");
  });

  it("fills nothing for the built-in Genome", () => {
    expect(builtIn.tokens.some((t) => t.fallback)).toBe(false);
  });
});

describe("a Genome written dark first (shaped like Aurum)", () => {
  const css = themeCss(darkFirst);

  it("maps aliased colour roles into the theme", () => {
    expect(css).toContain("--color-primary: var(--primary);");
    expect(css).toContain("--color-border: var(--border);");
  });

  it("keys spacing by px, so gap-8 stays 8px", () => {
    expect(css).toContain("--spacing-32: var(--space-8);");
    expect(css).toContain("--spacing-8: var(--space-2);");
    expect(css).not.toContain("--spacing-8: var(--space-8);");
  });

  it("restates both modes the way the components read them", () => {
    const modes = modesCss(darkFirst);
    expect(modes).toMatch(/:root \{[^}]*--background: var\(--neutral-50\);/);
    expect(modes).toMatch(/\.dark \{[^}]*--background: var\(--neutral-950\);/);
  });

  it("states borrowing tokens again under .dark, so a dark island follows dark values", () => {
    const modes = modesCss(builtIn);
    const darkBlock = modes.slice(modes.indexOf(":root.dark"));
    const borrowing = builtIn.tokens.filter((t) => !t.fallback && t.dark === undefined && t.value.includes("var("));
    expect(borrowing.length).toBeGreaterThan(0);
    for (const t of borrowing) expect(darkBlock).toContain(`--${t.name}: ${t.value};`);
  });

  it("uses a dark selector that beats a Genome's own :root:not() media rule", () => {
    expect(modesCss(darkFirst)).toContain(":root.dark,\n.dark {");
    const dark = modesCss(darkFirst).split(":root.dark")[1];
    expect(dark).toContain("--primary-500: #e45232;");
    expect(dark).toContain("--ring: var(--primary-500);");
  });

  it("matches components without regard to case", () => {
    const report = registryReport(darkFirst);
    expect(report.implemented).toEqual(["Button", "Card"]);
    expect(report.missing.map((c) => c.name)).toEqual(["Navbar"]);
  });

  it("loads fonts, not weights", () => {
    // font-text borrows the Genome's font-body; only the missing mono face is the starter's.
    expect(webFonts(darkFirst).map((f) => f.family)).toEqual(["Fraunces", "Inter", "Fragment Mono"]);
    expect(darkFirst.tokens.find((t) => t.name === "font-text")?.fallback).toBe("var(--font-body)");
  });

  it("borrows Genome weights instead of adding its own", () => {
    expect(darkFirst.tokens.find((t) => t.name === "weight-bold")).toBeUndefined();
    expect(darkFirst.tokens.find((t) => t.name === "weight-medium")?.fallback).toBe("starter default");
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

  it("sends a new page to /compose-page, and to DESIGN.md when the pull wrote one", () => {
    expect(agentsBody(linked)).toContain("run the `/compose-page` skill");
    expect(agentsBody(linked)).not.toContain("`DESIGN.md`");
    const withGuide = agentsBody({ ...linked, hasDesignGuide: true });
    expect(withGuide).toContain("Read `DESIGN.md` (how to compose");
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
    cpSync("flash/fixtures/built-in", root, { recursive: true });
    const g = loadGenome(root);
    expect(generate(root, g).written).toHaveLength(8);
    expect(generate(root, g).written).toEqual([]);
  });

  it("matches the files committed in this repo, for whatever Genome it pulled", () => {
    const root = mkdtempSync(join(tmpdir(), "flash-gen-"));
    cpSync("tokens.css", join(root, "tokens.css"));
    cpSync("genome", join(root, "genome"), { recursive: true });
    if (existsSync("genome.config.json")) cpSync("genome.config.json", join(root, "genome.config.json"));
    for (const f of ["AGENTS.md", "CLAUDE.md"]) writeFileSync(join(root, f), readFileSync(f, "utf8"));
    generate(root, loadGenome(root));
    for (const f of ["app/genome-theme.css", "app/genome-fallbacks.css", "app/genome-modes.css", "lib/genome/tokens.ts", "components/flash/registry.ts", "AGENTS.md", "CLAUDE.md"]) {
      expect(readFileSync(join(root, f), "utf8"), `${f} is out of date: run pnpm flash generate`).toBe(readFileSync(f, "utf8"));
    }
  });
});

describe("readableAccentText", () => {
  // Shaped like Aurum: primary reads at AA on the page but not on dark surfaces.
  const css = `:root {
  --primary-300: #ffb4a3;
  --primary-400: #ff8367;
  --primary-500: #e45232;
  --primary-700: #8a2a14;
  --primary: var(--primary-500);
  --background: #ffffff;
  --surface: #ffffff;
}
.dark {
  --background: #090808;
  --surface: #23201f;
}`;
  const borrowed = (tokens: ReturnType<typeof parseTokens>["tokens"]) => [
    ...tokens,
    { name: "accent-text", value: "var(--primary)", group: "color" as const, fallback: "var(--primary)" },
  ];

  it("moves a borrowed accent-text to the nearest step that reads at AA, per mode", () => {
    const out = readableAccentText(borrowed(parseTokens(css).tokens));
    const t = out.find((x) => x.name === "accent-text")!;
    expect(t.value).toBe("var(--primary-700)");
    expect(t.dark).toBe("var(--primary-400)");
    expect(fallbacksCss({ ...builtIn, tokens: out })).toMatch(/\.dark \{[^}]*--accent-text: var\(--primary-400\);/);
  });

  it("leaves a Genome's own accent-text alone", () => {
    const own = parseTokens(css + "\n:root { --accent-text: var(--primary); }").tokens;
    expect(readableAccentText(own)).toBe(own);
  });
});

