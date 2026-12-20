# Flash Starter

A Next.js starter for Claude Code, built on a Flash Genome.

The Genome is your design system as a live source: a graph of tokens, components and guidance in [Flash](https://flashdsm.com). This starter pulls it into a Next.js app (App Router, TypeScript, Tailwind v4) and turns it into what each reader needs:

- **The app** gets CSS variables, a Tailwind theme where only the Genome's values exist, and typed React components.
- **Claude Code and Cursor** get `CLAUDE.md` and `AGENTS.md`: which components exist, when to use each one, and every token name.
- **Review** gets `flash check`: every off-system value and unknown component, with the token or component to use instead. Claude Code runs it after every edit.

It works without an account: the starter ships with a built-in Genome. Pull your own when you have one.

## Start

```bash
npx github:itay1313/flash-starter my-app              # built-in Genome
npx github:itay1313/flash-starter my-app --genome 46  # your Genome from Flash
cd my-app && pnpm dev
```

Then open the folder in Claude Code and ask for a page. It reads `CLAUDE.md`, builds from `components/flash` and `sections/`, and the hook sends any finding straight back to it.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev`, `pnpm build` | Pull first when the project is linked to Flash, then run. Offline, they use the Genome files in the repo. `FLASH_PULL=0` skips the pull. |
| `pnpm flash pull` | Pull the latest Genome from Flash, then generate. |
| `pnpm flash pull --link` | Sign in to Flash, pick a Genome in the browser, link this project to it, pull it. |
| `pnpm flash pull --genome <id>` | The same, and stop before pulling unless the pick is that Genome. |
| `pnpm flash generate` | Rewrite the generated files from the Genome in the repo. |
| `pnpm flash check [files]` | Off-system values and unknown components. Exit 1 on a finding. `--json` for tools. |
| `pnpm test` | Unit tests for pull, generate and check, and WCAG contrast of the Genome's colour pairs. |
| `pnpm e2e` | The demo site in Chromium, desktop and phone, with axe (WCAG 2.1 AA) in light and dark. |

## How the Genome gets in

```
Flash (the Genome)
   |  pnpm flash pull   (runs `npx @flashdsm/genome pull`)
   v
tokens.css                    every token, light on :root and dark on .dark
genome/components.json        the component registry: variants, sizes, states, usage
genome/kit.md                 Flash's guidance for agents (from a linked Genome)
   |  pnpm flash generate
   v
app/genome-theme.css          Tailwind theme: palette, spacing, radii, type all from the Genome
lib/genome/tokens.ts          the same tokens as a typed object
lib/genome/fonts.ts           where the Genome's fonts load from
app/genome-fallbacks.css      tokens the components need and this Genome lacks
app/genome-modes.css          light on :root and dark on .dark, whatever the Genome's default
components/flash/registry.ts  component ids and variant types
AGENTS.md, CLAUDE.md          guidance between generated markers; your notes outside them stay
```

`tokens.css` is the contract. Any Genome in Flash pulls into the same shape, so the starter works with every system: the colour roles become `bg-*` and `text-*`, `space-16` becomes `p-16`, `radius-card` becomes `rounded-card`, `type-h2` becomes `text-h2`.

Any Genome, not just the built-in one:

- **Roles written as references** (`--primary: var(--primary-500)`) are followed to their value.
- **Numbered spacing and radius are keyed by px**, so `gap-8` is 8px whether the Genome calls that step `space-8` or `space-2`.
- **Dark-first Genomes** (dark on `:root`, light under `.light`) are restated as light on `:root` and dark on `.dark` in `app/genome-modes.css`, and the site opens dark unless the reader prefers light.
- **What a Genome lacks** is filled in `app/genome-fallbacks.css`: a missing colour or face borrows the Genome's nearest one (`accent` from `primary`, `font-text` from `font-body`), anything else takes the starter default. AGENTS.md lists every fill so it can be proposed back to the Genome.
- **Component names** match without regard to case (`button` is Button).

Tailwind's own palette and scales are switched off. `bg-blue-500` and `p-3` produce no CSS here, so an agent that reaches for them gets nothing on screen and a finding from the check.

## Components

`components/flash/` holds thirteen components: Button, TextLink, Badge, Card, Input, Accordion, Avatar, Heading, Text, Container, Section, Stack, Grid. Each one:

- styles itself with Genome classes only;
- takes its variant type from the registry, so a Genome that renames a variant shows up in the type checker;
- puts `data-flash-id` (its node in the Genome) and `data-flash-variant` on its root element.

When a pulled Genome has a component the starter does not draw, or a variant without a recipe, `flash generate` says so and lists it in `AGENTS.md`, so the agent knows to build it from tokens. Add new components to `flash/implemented.ts`.

## Sections

`sections/` holds the eight marketing bands the demo is made of, built only from Genome components: Hero, Logos, Features, Testimonials, Pricing, Faq, Cta, Footer (plus a Header). Each takes its copy as props; the demo's copy is in `content/site.ts`. The `/new-section` skill in `.claude/skills/` builds more the same way.

## flash check

| Finding | Example | Suggests |
| --- | --- | --- |
| `off-system-color` | `#141414`, `rgb(255 0 0)` | the nearest colour role |
| `off-system-value` | `padding: 13px`, `style={{ padding: 13 }}` | the nearest spacing, radius or type token |
| `arbitrary-value` | `p-[13px]`, `bg-[#f00]` | the nearest token class |
| `unknown-class` | `bg-blue-500`, `p-3`, `text-lg` | the Genome's classes |
| `unknown-token` | `var(--brand-blue)` | the token list |
| `raw-element` | `<button>`, `<a>`, `<h2>`, `<p>` | Button, TextLink, Heading, Text |
| `unknown-component` | `Dialog` from a UI library | the Genome component, or build one |

A literal you mean to keep: add a `flash-check-ignore` comment on the line or the line above.

`flash check` runs locally with no network, which is what lets the hook run after every edit. For Flash's hosted check (score, baseline, CI gate for pull requests), use `npx @flashdsm/genome check` and `npx @flashdsm/genome check --setup-ci`.

## Accessibility

Components ship with labels, visible focus rings (`shadow-focus`), real headings, `details`/`summary` for the FAQ and a skip link. The unit tests hold the built-in Genome's colour pairs to WCAG 2.1 AA in light and dark, and the e2e suite runs axe on the demo in both modes.

## File tree

```
app/                  layout, demo page, globals.css, genome-theme.css (generated)
components/flash/     the Genome's components, registry.ts (generated)
sections/             the eight marketing sections and the header
content/site.ts       the demo's copy
lib/genome/           tokens.ts and fonts.ts (generated)
genome/               components.json, built-in.json, kit.md after a pull
flash/                pull, generate, check, the CLI and their tests
bin/                  create-flash-app
e2e/                  Playwright and axe on the demo
.claude/              the check hook and the /new-section skill
.github/workflows/    generate, check, typecheck, tests and e2e on every pull request
tokens.css            the pulled tokens
AGENTS.md, CLAUDE.md  guidance for agents (generated block plus your notes)
```
