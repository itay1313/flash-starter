import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, groupOf, parseTokensCss, toPx, toRgb } from "./tokens-css";

const starter = parseTokensCss(readFileSync("tokens.css", "utf8"));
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
