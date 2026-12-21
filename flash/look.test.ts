import { describe, expect, it } from "vitest";
import { formatLook, LOOKS } from "./look";

describe("flash look", () => {
  it("looks at phone and desktop, light and dark", () => {
    expect(LOOKS.map((l) => `${l.width}-${l.mode}`)).toEqual(["1280-light", "1280-dark", "390-light", "390-dark"]);
  });

  it("says clean, or lists what to fix", () => {
    const shots = ["a.png"];
    expect(formatLook([{ look: LOOKS[0], shots, axe: [], overflow: [] }])).toContain("desktop-light: clean");
    const out = formatLook([{ look: LOOKS[2], shots, axe: [{ id: "color-contrast", nodes: 2, help: "Contrast" }], overflow: ["table[data-table]"] }]);
    expect(out).toContain("phone-light: 2 to fix");
    expect(out).toContain("wider than 390px: table[data-table]");
  });
});
