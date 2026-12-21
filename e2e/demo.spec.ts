import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SECTIONS = ["header", "hero", "examples", "how", "check", "footer"];

test.describe("demo site", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the composed page's bands in order", async ({ page }) => {
    const names = await page.locator("[data-flash-section]").evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-flash-section")),
    );
    expect(names.filter((n) => SECTIONS.includes(n!))).toEqual(SECTIONS);
  });

  test("every component on the page maps to a Genome node", async ({ page }) => {
    const ids = await page.locator("[data-flash-id]").evaluateAll((els) => [
      ...new Set(els.map((el) => el.getAttribute("data-flash-id"))),
    ]);
    expect(ids.sort()).toEqual(
      ["button", "command-line", "container", "grid", "heading", "proof", "section", "stack", "text", "text-link"].sort(),
    );
  });

  test("has one h1 and named regions", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("region", { name: "Two Genomes, two sites. The same starter." })).toBeVisible();
  });

  test("meets WCAG 2.1 AA (axe)", async ({ page }) => {
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test("meets WCAG 2.1 AA in dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test("the command copies, and says so", async ({ page, context }, info) => {
    test.skip(info.project.name === "phone", "clipboard permission is desktop Chromium only");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx github:itay1313/flash-starter my-site");
  });

  test("the two proofs describe their pages", async ({ page }) => {
    await expect(page.getByRole("img", { name: /Orée, a jewellery house/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /Aurum, parcel tracking/ })).toBeVisible();
  });

  test("keyboard focus is visible on a button", async ({ page }) => {
    const button = page.getByRole("link", { name: "Start a project" }).first();
    await button.focus();
    const shadow = await button.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).not.toBe("none");
  });

  test("colours come from the Genome's tokens", async ({ page }) => {
    const [button, token] = await page.evaluate(() => {
      const el = document.querySelector('main [data-flash-variant="primary"][data-flash-id="button"]')!;
      const probe = document.createElement("div");
      probe.style.background = "var(--primary)";
      el.parentElement!.appendChild(probe);
      const out = [getComputedStyle(el).backgroundColor, getComputedStyle(probe).backgroundColor];
      probe.remove();
      return out;
    });
    expect(button).toBe(token);
    expect(button).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("a dark section inside a light page reads the dark palette", async ({ page }) => {
    const [island, darkPage] = await page.evaluate(() => {
      const root = document.documentElement;
      const probe = (parent: Element) => {
        const el = document.createElement("div");
        el.style.background = "var(--primary)";
        parent.appendChild(el);
        const value = getComputedStyle(el).backgroundColor;
        el.remove();
        return value;
      };
      root.classList.remove("dark");
      const island = probe(document.querySelector("main .dark")!);
      root.classList.add("dark");
      const darkPage = probe(document.body);
      root.classList.remove("dark");
      return [island, darkPage];
    });
    expect(island).toBe(darkPage);
  });

  test("on a phone the links open from Menu, by keyboard", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "the Menu button shows on narrow screens only");
    const menu = page.locator("summary", { hasText: "Menu" });
    await menu.focus();
    await page.keyboard.press("Enter");
    const pricing = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "How it works" });
    await expect(pricing).toBeVisible();
    const box = (await pricing.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(24);
  });
});

