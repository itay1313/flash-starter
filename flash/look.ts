/**
 * `flash look`: see the running site the way a reviewer would, before you
 * call a page done. Screenshots at phone and desktop width in both modes,
 * an axe WCAG 2.1 AA pass on each, and a check that nothing is wider than
 * the viewport. Pictures go to .look/ for you to open and judge.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";

export interface Look {
  name: string;
  width: number;
  height: number;
  mode: "light" | "dark";
}

export const LOOKS: Look[] = [
  { name: "desktop-light", width: 1280, height: 800, mode: "light" },
  { name: "desktop-dark", width: 1280, height: 800, mode: "dark" },
  { name: "phone-light", width: 390, height: 844, mode: "light" },
  { name: "phone-dark", width: 390, height: 844, mode: "dark" },
];

export interface LookResult {
  look: Look;
  shots: string[];
  axe: { id: string; nodes: number; help: string }[];
  /** Elements wider than the viewport, by a short selector. */
  overflow: string[];
}

export function formatLook(results: LookResult[]): string {
  const lines: string[] = [];
  for (const r of results) {
    const problems = r.axe.length + r.overflow.length;
    lines.push(`${r.look.name}: ${problems ? `${problems} to fix` : "clean"}`);
    for (const a of r.axe) lines.push(`  axe ${a.id} (${a.nodes}): ${a.help}`);
    for (const o of r.overflow) lines.push(`  wider than ${r.look.width}px: ${o}`);
    lines.push(`  shots: ${r.shots.join(", ")}`);
  }
  if (results.some((r) => r.axe.length || r.overflow.length)) {
    lines.push("", "Fix what axe and the overflow check found first: the screenshots are not worth reading until every look is clean.");
  }
  return lines.join("\n");
}

export async function look(url: string, root: string): Promise<LookResult[]> {
  const { chromium } = await import("@playwright/test");
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const dir = join(root, ".look");
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const results: LookResult[] = [];
  try {
    for (const l of LOOKS) {
      const context = await browser.newContext({ viewport: { width: l.width, height: l.height }, colorScheme: l.mode });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "networkidle" });
      // The page's own toggle may disagree with the system setting: follow the look.
      await page.evaluate((mode) => document.documentElement.classList.toggle("dark", mode === "dark"), l.mode);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const shots: string[] = [];
      for (let y = 0, i = 0; y < height && i < 12; y += l.height, i++) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(700);
        const file = join(".look", `${l.name}-${i + 1}.png`);
        await page.screenshot({ path: join(root, file) });
        shots.push(file);
      }
      const overflow = await page.evaluate((w) => {
        const out: string[] = [];
        // Only a page that scrolls sideways is a problem; a clipped marquee track is not.
        if (document.documentElement.scrollWidth <= w + 1) return out;
        for (const el of Array.from(document.querySelectorAll("body *"))) {
          const r = el.getBoundingClientRect();
          const clipped = (() => {
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
              if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowX)) return true;
            }
            return false;
          })();
          if (!clipped && r.width > 0 && (r.right > w + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed") {
            const s = el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "") + (el.getAttribute("data-flash-id") ? `[${el.getAttribute("data-flash-id")}]` : "");
            if (!el.closest("[aria-hidden='true']") && !out.includes(s)) out.push(s);
          }
        }
        return out.slice(0, 10);
      }, l.width);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      results.push({
        look: l,
        shots,
        axe: axe.violations.map((v) => ({ id: v.id, nodes: v.nodes.length, help: v.help })),
        overflow,
      });
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return results;
}
