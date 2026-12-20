---
name: new-section
description: Build a new marketing section (a band of a landing page) from Genome components only, the way the eight in sections/ are built. Use when asked for a new section, band or block on a page.
---

# New section

1. Read `AGENTS.md` (components, variants, tokens) and open one existing section in `sections/` that is closest to the ask. Reuse an existing section with new props before writing a new one.
2. Create `sections/<Name>.tsx`:
   - The root is `<Section name="<kebab-name>" labelledBy="<id>">` with a `Container` inside.
   - The title is a `Heading level={2}` with that id. An eyebrow above it is `Text variant="overline" tone="accent"`.
   - Layout with `Stack` and `Grid`, items in `Card`. No raw `<p>`, `<h2>`, `<button>` or `<a>`: use `Text`, `Heading`, `Button`, `TextLink`.
   - Copy comes in as typed props. Put the demo copy in `content/site.ts`.
3. Add it to `sections/index.ts` and place it in `app/page.tsx`.
4. Alternate `tone` with the sections around it: default, surface, and at most one inverted band in a row.
5. Run `pnpm flash check sections/<Name>.tsx` and `pnpm typecheck`; fix every finding.
6. If the section needed a component the Genome lacks, build it in `components/flash/` from tokens, add it to `flash/implemented.ts`, and tell the person so it can be pushed back to the Genome.

Copy has no em dashes and no exclamation marks.
