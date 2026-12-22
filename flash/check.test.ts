import { describe, expect, it } from "vitest";
import { check, checkSource } from "./check";
import { loadGenome } from "./genome";

const genome = loadGenome("flash/fixtures/built-in");
const rules = (file: string, code: string) => checkSource(file, code, genome).map((f) => `${f.rule} ${f.found}`);
const suggestion = (file: string, code: string) => checkSource(file, code, genome)[0]?.suggestion;

describe("flash check", () => {
  it("finds nothing in the starter itself", () => {
    const result = check(".", loadGenome("."));
    expect(result.files).toBeGreaterThan(25);
    expect(result.findings).toEqual([]);
  });

  it("flags Tailwind classes the Genome does not define", () => {
    const found = rules("app/x.tsx", `<div className="bg-blue-500 p-3 text-lg rounded-md shadow-md" />`);
    expect(found.sort()).toEqual(
      ["unknown-class bg-blue-500", "unknown-class p-3", "unknown-class text-lg", "unknown-class rounded-md", "unknown-class shadow-md"].sort(),
    );
  });

  it("accepts the Genome's own classes, with variants", () => {
    expect(rules("app/x.tsx", `<div className="bg-surface p-16 md:px-page-x hover:text-muted-foreground rounded-card text-h2 shadow-2 dark:bg-background" />`)).toEqual([]);
  });

  it("flags a text role that fails WCAG AA on the ground beside it, before anything renders", () => {
    const found = rules("app/x.tsx", `<div className="bg-accent text-muted-foreground p-16" />`);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(/^low-contrast text-muted-foreground on bg-accent: \d\.\d\d:1 in (light|dark), needs 4\.5:1$/);
    expect(suggestion("app/x.tsx", `<div className="bg-accent text-muted-foreground" />`)).toContain("text-accent-foreground");
  });

  it("passes the role pairs the Genome promises, and leaves variants and opacity to axe", () => {
    expect(rules("app/x.tsx", `<div className="bg-primary text-primary-foreground" />`)).toEqual([]);
    expect(rules("app/x.tsx", `<div className="bg-background text-foreground" />`)).toEqual([]);
    expect(rules("app/x.tsx", `<div className="bg-accent hover:text-muted-foreground text-foreground/60" />`)).toEqual([]);
  });

  it("pairs text and ground only inside one class list", () => {
    expect(rules("app/x.tsx", `<div className="bg-accent text-accent-foreground" /><span className="text-muted-foreground" />`)).toEqual([]);
  });

  it("suggests the nearest token for an arbitrary value", () => {
    expect(suggestion("app/x.tsx", `<div className="p-[13px]" />`)).toContain("p-12");
    expect(suggestion("app/x.tsx", `<div className="rounded-[14px]" />`)).toContain("rounded-16");
    expect(suggestion("app/x.tsx", `<div className="text-[15px]" />`)).toContain("text-body-2");
    expect(suggestion("app/x.tsx", `<div className="bg-[#fe3f9b]" />`)).toContain("accent");
  });

  it("accepts an arbitrary value that is only Genome tokens", () => {
    expect(rules("app/x.tsx", `<div className="duration-[var(--duration-fast)]" />`)).toEqual([]);
    expect(rules("app/x.tsx", `<div className="w-[var(--nope)]" />`)).toEqual(["unknown-token var(--nope)", "arbitrary-value w-[var(--nope)]"]);
  });

  it("reads --fx-* as run-time effect values, not tokens", () => {
    expect(rules("app/x.css", `.a { transform: translate(var(--fx-x), var(--fx-y)); }`)).toEqual([]);
    expect(rules("app/x.css", `.a { color: var(--fx-nope-token); }`)).toEqual([]);
    expect(rules("app/x.css", `.a { color: var(--nope); }`)).toEqual(["unknown-token var(--nope)"]);
  });

  it("accepts a Tailwind-named type size when the Genome defines it", () => {
    const named = loadGenome("flash/fixtures/named-sizes");
    const found = (code: string) => checkSource("app/x.tsx", code, named).map((f) => `${f.rule} ${f.found}`);
    expect(found(`<div className="text-2xl" />`)).toEqual([]);
    expect(found(`<div className="text-lg" />`)).toEqual(["unknown-class text-lg"]);
  });

  it("accepts the theme variables genome-theme.css writes, such as --spacing-16", () => {
    expect(rules("app/x.css", `.a { width: var(--spacing-16); }`)).toEqual([]);
    expect(rules("app/x.css", `.a { width: var(--spacing-13); }`)).toEqual(["unknown-token var(--spacing-13)"]);
  });

  it("flags colour literals and suggests a role", () => {
    expect(rules("app/x.tsx", `const s = { color: "#141414" };`)).toEqual(["off-system-color #141414"]);
    expect(suggestion("app/x.tsx", `const s = { color: "#141414" };`)).toContain("foreground");
    expect(rules("app/x.css", `.a { background: rgb(255, 0, 0); }`)).toEqual(["off-system-color rgb(255, 0, 0)"]);
  });

  it("does not take a fragment link for a colour", () => {
    expect(rules("app/x.tsx", `<TextLink href="#faq">FAQ</TextLink>`)).toEqual([]);
  });

  it("flags px in CSS and in style objects", () => {
    expect(rules("app/x.css", `.a { padding: 13px; border-radius: 0; }`)).toEqual(["off-system-value 13px"]);
    expect(rules("app/x.tsx", `<div style={{ padding: 13, margin: 0 }} />`)).toEqual(["off-system-value padding: 13"]);
  });

  it("flags raw elements outside components/flash only", () => {
    expect(rules("sections/X.tsx", `<button>Go</button><h2>Title</h2><p>Body</p>`)).toEqual([
      "raw-element <button>",
      "raw-element <h2>",
      "raw-element <p>",
    ]);
    expect(rules("components/flash/X.tsx", `<button>Go</button>`)).toEqual([]);
  });

  it("flags components from outside the Genome", () => {
    const code = `import { Dialog } from "@radix-ui/react-dialog";\nimport Link from "next/link";\nexport const A = () => <><Dialog /><Link href="/" /></>;`;
    expect(rules("app/x.tsx", code)).toEqual([`unknown-component Dialog from "@radix-ui/react-dialog"`]);
  });

  it("names the Genome component when a library one shares its name", () => {
    const code = `import { Button } from "@mui/material";\nexport const A = () => <Button />;`;
    expect(suggestion("app/x.tsx", code)).toBe(`import Button from "@/components/flash"`);
  });

  it("flags a colour role this Genome does not have", () => {
    expect(rules("app/x.tsx", `<div className="bg-brand text-center border-t border-border text-h2 bg-transparent" />`)).toEqual([
      "unknown-class bg-brand",
    ]);
  });

  it("respects flash-check-ignore", () => {
    expect(rules("app/x.tsx", `// flash-check-ignore: brand mark\nconst c = "#123456";`)).toEqual([]);
  });
});
