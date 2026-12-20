import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, groupOf, parseTokens, parseTokensCss, themeSlot, toPx, toRgb } from "./tokens-css";

// The built-in Genome, as shipped: a project that pulls its own keeps these tests meaningful.
const starter = parseTokensCss(readFileSync("flash/fixtures/built-in/tokens.css", "utf8"));
const value = (name: string, mode: "light" | "dark" = "light") => {
  const t = starter.find((x) => x.name === name)!;
  return mode === "dark" ? (t.dark ?? t.value) : t.value;
};

describe("parseTokensCss", () => {
  it("reads light values and dark overrides", () => {
    const fg = starter.find((t) => t.name === "foreground");
    expect(fg).toMatchObject({ value: "#141413", dark: "#f1f1ee", group: "color" });
  });

  it("groups by name and value the way Flash names its tokens", () => {
    expect(groupOf("primary-500", "#a68624")).toBe("ramp");
    expect(groupOf("muted-foreground", "#6d6962")).toBe("color");
    expect(groupOf("space-16", "16px")).toBe("space");
    expect(groupOf("button-padding-x", "16px")).toBe("space");
    expect(groupOf("type-h1", "48px")).toBe("type");
    expect(groupOf("border-subtle", "1px solid var(--border)")).toBe("border");
    expect(groupOf("border", "#e5e1da")).toBe("color");
  });

  it("parses colours and lengths", () => {
    expect(toRgb("#fff")).toEqual([255, 255, 255]);
    expect(toRgb("rgb(1, 2, 3)")).toEqual([1, 2, 3]);
    expect(toRgb("#abcde")).toBeNull();
    expect(toPx("1.5rem")).toBe(24);
    expect(toPx("clamp(1px, 2vw, 3px)")).toBeNull();
  });
});

describe("a Genome written dark first, with aliased roles", () => {
  const { tokens, darkFirst } = parseTokens(readFileSync("flash/fixtures/dark-first/tokens.css", "utf8"));
  const tok = (n: string) => tokens.find((t) => t.name === n)!;

  it("reads light from .light and dark from :root", () => {
    expect(darkFirst).toBe(true);
    expect(tok("background")).toMatchObject({ value: "var(--neutral-50)", dark: "var(--neutral-950)", resolved: "#f7f7f7" });
  });

  it("follows var() to group a role as a colour", () => {
    expect(tok("primary")).toMatchObject({ group: "color", resolved: "#bc2d06" });
    expect(tok("primary-500").group).toBe("ramp");
  });

  it("ignores values inside media queries", () => {
    expect(tok("space-8").value).toBe("32px");
  });

  it("reads font weights and sizes named font-*", () => {
    expect(tok("font-light").group).toBe("weight");
    expect(tok("font-size-lg").group).toBe("type");
    expect(tok("font-heading").group).toBe("font");
  });

  it("keys numbered spacing by px", () => {
    expect(themeSlot(tok("space-8"))).toEqual({ ns: "spacing", key: "32" });
    expect(themeSlot(tok("font-light"))).toEqual({ ns: "font-weight", key: "light" });
    expect(themeSlot(tok("line-height-tight"))).toEqual({ ns: "leading", key: "tight" });
  });
});

describe("the built-in Genome meets WCAG 2.1 AA", () => {
  const pairs: [string, string, number][] = [
    ["foreground", "background", 4.5],
    ["foreground", "surface", 4.5],
    ["muted-foreground", "background", 4.5],
    ["muted-foreground", "surface", 4.5],
    ["muted-foreground", "muted", 4.5],
    ["primary-foreground", "primary", 4.5],
    ["secondary-foreground", "secondary", 4.5],
    ["accent-foreground", "accent", 4.5],
    ["accent-text", "background", 4.5],
    ["accent-text", "accent-subtle", 4.5],
    ["success", "success-subtle", 4.5],
    ["warning", "warning-subtle", 4.5],
    ["destructive-foreground", "destructive", 4.5],
    ["ring", "background", 3],
    ["input", "background", 1.4],
  ];
  for (const mode of ["light", "dark"] as const) {
    for (const [fg, bg, min] of pairs) {
      it(`${fg} on ${bg} (${mode}) >= ${min}`, () => {
        expect(contrast(value(fg, mode), value(bg, mode))).toBeGreaterThanOrEqual(min);
      });
    }
  }
});

describe("parseTokens: a Genome that splits :root", () => {
  it("reads every :root block, the later one winning", () => {
    const { tokens } = parseTokens(`:root { --primary-500: #e45232; --space-2: 8px; }
@media (min-width: 768px) { :root { --space-2: 12px; } }
:root { --primary: var(--primary-500); --space-2: 10px; }`);
    const by = new Map(tokens.map((t) => [t.name, t]));
    expect(by.get("primary")?.resolved).toBe("#e45232");
    expect(by.get("space-2")?.value).toBe("10px");
  });
});

