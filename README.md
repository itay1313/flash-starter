# Flash Starter

**A Next.js starter for Claude Code where the design system is the source, and every page looks like the brand it was made for.**

![The Flash Starter's own page, composed from its built-in Genome](docs/starter.webp)

Most AI starters give you one page and a theme. Swap the colours and you get the same centred hero, the same card grid, the same "AI slop" every other product ships.

Flash Starter turns that around. Your design system (a **Genome** in [Flash](https://flashdsm.com)) is pulled into the repo as tokens, components and written guidance. Claude Code reads it, composes pages from the brand's own world, checks every edit against it, and looks at the result in a real browser before it calls the work done.

| Two Genomes, the same starter | |
| --- | --- |
| ![Orée, a jewellery house: lit vitrine, giant serif, word-fill](public/proofs/oree.webp) | ![Aurum, parcel tracking: departures board, split-flap ETA, route pulse](public/proofs/aurum.webp) |
| **Orée** on Flash1: a jewellery house. A lit vitrine, giant serif, text that fills as you read. | **Aurum**: parcel tracking. A departures board, a split-flap ETA, a pulse along the route. |

Both pages are in [`examples/`](examples), composed by Claude from each Genome: its tokens, components and design brief.

## What you get

- **The design system as code.** CSS variables, a Tailwind v4 theme where *only* the Genome's values exist (`bg-blue-500` and `p-3` produce nothing), typed React components and fonts. All generated from one `tokens.css`.
- **Guidance Claude actually follows.** `AGENTS.md` and `CLAUDE.md` list every component with when to use it and when not to, every token name, and what the Genome lacks.
- **A check on every edit.** A Claude Code hook runs `flash check` after each file write: off-system colours, magic numbers, arbitrary values, raw `<button>`s, unknown components, and text that fails WCAG AA on the ground beside it, in light and dark. Each finding comes with the token or component to use instead. Offline, in milliseconds.
- **Eyes.** `flash look` screenshots the running site at 390 and 1280 px, light and dark, runs axe (WCAG 2.1 AA) and catches anything wider than the phone. Claude reviews its own pictures.
- **Three design skills** for Claude Code:
  - `/compose-page` writes a brief from the Genome's Brand DNA and `DESIGN.md` (who, the one object from the product's world, the feel, what each section proves) and builds the page from it.
  - `/review-design` scores an existing page on idea, hierarchy, type, space, colour, motion, copy and access, from screenshots, and fixes the worst first.
  - `/new-section` adds one band built from Genome components.
- **Effects with a job.** A small motion library (split-flap, scramble, line-up, word-fill, pointer light, marquee and more) that reads the Genome's easing and durations and respects reduced motion. The [catalogue](components/flash/fx/README.md) says which brand each one fits.

It works without an account: the starter ships a built-in Genome. Pull your own when you have one.

## Start

You need Node 20.9+ and pnpm.

```bash
npx github:itay1313/flash-starter my-site              # the built-in Genome
npx github:itay1313/flash-starter my-site --genome 46  # your Genome from Flash
cd my-site && pnpm dev
```

Open the folder in Claude Code and ask:

> Compose the home page for this product.

Claude runs `/compose-page`, writes the brief, builds from `components/flash`, fixes what the hook reports, and checks the result with `pnpm flash look`.

Already have a page? Ask Claude to review it, and `/review-design` takes over.

## How the Genome gets in

```
Flash (the Genome: tokens, components, Brand DNA, guidance)
   |  pnpm flash pull   (runs `npx @flashdsm/genome pull`)
   v
tokens.css                    every token, light on :root and dark on .dark
genome/components.json        the component registry: variants, sizes, states, usage
genome/kit.md, DESIGN.md      Flash's guidance for agents and the brand's design brief
   |  pnpm flash generate
   v
app/genome-theme.css          Tailwind theme: palette, spacing, radii, type, all from the Genome
lib/genome/tokens.ts          the same tokens as a typed object
lib/genome/fonts.ts           where the Genome's fonts load from
app/genome-fallbacks.css      tokens the components need and this Genome lacks
app/genome-modes.css          light on :root and dark on .dark, whatever the Genome's default
components/flash/registry.ts  component ids and variant types
AGENTS.md, CLAUDE.md          guidance between generated markers; your notes outside them stay
```

`tokens.css` is the contract, so the starter works with any Genome: the colour roles become `bg-*` and `text-*`, `space-16` becomes `p-16`, `radius-card` becomes `rounded-card`, `type-h2` becomes `text-h2`. Roles written as references are followed to their value, numbered spacing is keyed by px, dark-first Genomes are restated for both modes, and what a Genome lacks is filled from its nearest value and listed in `AGENTS.md` so it can go back to the Genome.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev`, `pnpm build` | Pull first when the project is linked to Flash, then run. Offline they use the Genome in the repo. `FLASH_PULL=0` skips the pull. |
| `pnpm flash pull` | Pull the latest Genome from Flash, then generate. |
| `pnpm flash pull --link` | Sign in to Flash, pick a Genome in the browser, link this project to it, pull it. |
| `pnpm flash pull --genome <id>` | The same, and stop unless the pick is that Genome. |
| `pnpm flash generate` | Rewrite the generated files from the Genome in the repo. |
| `pnpm flash check [files]` | Off-system values and unknown components. Exit 1 on a finding. `--json` for tools. |
| `pnpm flash look [url]` | Screenshots at 390 and 1280 px in light and dark into `.look/`, an axe AA pass and an overflow check. |
| `pnpm test` | Unit tests for pull, generate, check and look, and WCAG contrast of the Genome's colour pairs. |
| `pnpm e2e` | The site in Chromium, desktop and phone, with axe in light and dark. |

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
| `low-contrast` | `bg-accent text-muted-foreground` (1.83:1 on the built-in Genome) | a text role that reaches AA on that ground, in light and dark |

A literal you mean to keep: add a `flash-check-ignore` comment on the line or the line above. For Flash's hosted check (score, baseline, a gate for pull requests) use `npx @flashdsm/genome check`.

## Components

`components/flash/` holds the Genome's components: Button, TextLink, Badge, Card, Input, Accordion, Avatar, Heading, Text, Container, Section, Stack, Grid, CommandLine and Proof. Each one styles itself with Genome classes only, takes its variant type from the registry (a Genome that renames a variant shows up in the type checker), and marks its root with `data-flash-id` and `data-flash-variant`.

When a pulled Genome has a component the starter does not draw, `flash generate` lists it in `AGENTS.md` so Claude builds it from tokens. The examples add their own: a gilded button and a vitrine for Orée, an ETA board and a route indicator for Aurum.

## Accessibility

Labels on every field, visible focus rings, real headings, a skip link, alt text on every image. The unit tests hold the Genome's colour pairs to WCAG 2.1 AA in both modes; the e2e suite and `flash look` run axe in light and dark; every effect shows its end state under reduced motion.

## File tree

```
app/                  layout, the starter's page, fx.css, generated theme files
components/flash/     the Genome's components, registry.ts (generated)
components/flash/fx/  effects and their catalogue
examples/             Orée (Flash1) and Aurum, pages composed from their Genomes
sections/             the built-in demo's bands, as component references
lib/genome/           tokens.ts and fonts.ts (generated)
genome/               components.json, built-in.json, kit.md after a pull
flash/                pull, generate, check, look, the CLI and their tests
bin/                  create-flash-app
e2e/                  Playwright and axe on the site
.claude/              the check hook and the three skills
tokens.css            the pulled tokens
AGENTS.md, CLAUDE.md  guidance for agents (generated block plus your notes)
```

## License

[MIT](LICENSE). Flash and the Genome service are at [flashdsm.com](https://flashdsm.com).
