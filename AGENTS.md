# Building on the Flash Starter Genome

<!-- flash:generated:start -->
This project builds on the built-in **Flash Starter** Genome (genome/built-in.json). Run `pnpm flash pull --genome <id>` to pull your own from Flash.

The Genome is the source. Pull it, never copy values out of it. Generated files say so in their first line: change the Genome, then `pnpm flash pull`.

## Build on the system

1. A new page starts from the Genome's world, not from a template: run the `/compose-page` skill (`.claude/skills/compose-page/SKILL.md`). Build it from `components/flash`, imported from `@/components/flash`, and the effects in `components/flash/fx` (catalogue in its README).
2. Style with the Genome's Tailwind classes or `var(--token)`. Never a hex, rgb, px or rem literal, never an arbitrary value such as `p-[13px]`. Tailwind's default palette and spacing are switched off, so `bg-blue-500` and `p-3` do not exist.
3. Pick colours by role (`bg-surface`, `text-muted-foreground`), not by ramp step.
4. A component the Genome lacks: build it in `components/flash/` from tokens only, give its root `data-flash-id`, add it to `flash/implemented.ts`, and say so in your reply so the team can push it to the Genome.
5. Every interactive element keeps a visible focus ring (`focus-visible:shadow-focus`), every field a label, every image an alt. Text meets WCAG 2.1 AA contrast; the role pairs (`foreground` on `background`, `primary-foreground` on `primary`) already do.
6. Run `pnpm flash check` before you finish. It lists every off-system value and unknown component with the token or component to use instead. Fix them all.
7. On the system is not the same as good. To review or polish a page that exists, run the `/review-design` skill: it scores the page from `pnpm flash look` screenshots against DESIGN.md and fixes the worst first.

## Components

| Component | Variants | Use it for | Not for |
| --- | --- | --- | --- |
| `Button` | primary, secondary, ghost, accent | One primary per view for the main action. Secondary beside it for the alternative. Accent only for a single highlight moment, such as the hero. | Two primary buttons side by side. A Button for navigation inside running text: use TextLink. |
| `TextLink` | default, muted | Links inside sentences, footer columns and navigation lists. | Calls to action: use Button. |
| `Badge` | neutral, accent, success, warning | One or two words above a heading, or a plan tag such as Popular. | Sentences, or anything a person can click. |
| `Card` | outline, filled, raised, inverted | Repeating items in a Grid. Inverted for the one item that must stand out. | Cards inside cards. A card around a whole section. |
| `Input` | default, error | Email capture in a CTA, any form field. | A placeholder as the only label. |
| `Accordion` | default | FAQ, long lists of secondary detail. | Hiding content every reader needs. |
| `Avatar` | neutral, accent | Testimonials, team lists, comments. | Logos of companies: use Text in a Logos row. |
| `Heading` | display, h1, h2, h3, h4 | One level 1 per page. Section titles at level 2. | Choosing a level for its size: pass size instead. |
| `Text` | body-1, body-2, label, caption, overline, mono | All running text. Overline with tone accent for the eyebrow above a section title. | Titles: use Heading. |
| `Container` | page, prose | Inside every Section. | Nesting two containers. |
| `Section` | default, surface, inverted | The outer element of every marketing section. Alternate default and surface to separate bands. | Two inverted sections next to each other. |
| `Stack` | column, row | Any vertical or horizontal run of elements. | Margins between siblings. |
| `Grid` | 2, 3, 4 | Feature cards, plans, testimonials, logos. | Page layout with uneven columns. |
| `CommandLine` | default | The one command that starts the reader off, in a hero or a closing band. | Long scripts or several commands: use a code block. |
| `Proof` | default | Showing real pages built on the system, at two different sizes side by side. | Decorative pictures, or a grid of equal shots. |

`sections/` holds the built-in demo's bands (Hero, Features, Logos, Testimonials, Pricing, Faq, Cta, Footer). They show the components at work; a page for your product is composed with `/compose-page`, not assembled from them.

## Tokens

- **Colour roles** (`bg-*`, `text-*`, `border-*`): `background`, `surface`, `surface-raised`, `muted`, `foreground`, `muted-foreground`, `border`, `border-strong`, `input`, `ring`, `primary`, `primary-hover`, `primary-foreground`, `secondary`, `secondary-hover`, `secondary-foreground`, `accent`, `accent-hover`, `accent-foreground`, `accent-subtle`, `accent-text`, `success`, `success-subtle`, `success-foreground`, `warning`, `warning-subtle`, `warning-foreground`, `destructive`, `destructive-subtle`, `destructive-foreground`
- **Spacing scale** (`p-*`, `gap-*`, `m-*`, the number is px): 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128
- **Named spacing and sizes**: `section`, `page-x`, `card`, `gap`, `stack`, `button-x`, `button-y`, `input-x`, `input-y`, `container`, `prose`, `control-sm`, `control-md`, `control-lg`, `avatar`
- **Radius** (`rounded-*`): `0`, `4`, `8`, `12`, `16`, `24`, `full`, `button`, `input`, `card`, `badge`
- **Type sizes** (`text-*`): `display`, `h1`, `h2`, `h3`, `h4`, `body-1`, `body-2`, `label`, `caption`, `overline`
- **Fonts** (`font-*`): `heading`, `text`, `mono`
- **Leading** (`leading-*`): `tight`, `snug`, `normal`; **tracking** (`tracking-*`): `tight`, `snug`, `normal`, `wide`; **weight** (`font-*`): `regular`, `medium`, `bold`
- **Shadows** (`shadow-*`): `0`, `1`, `2`, `3`, `focus`, `card`

Values live in `tokens.css`; `lib/genome/tokens.ts` has them typed for code that needs a value in TypeScript.

## Commands

- `pnpm dev`: the site, after a pull when this project is linked to Flash
- `pnpm flash check [files]`: off-system values and unknown components, with what to use instead
- `pnpm flash pull`: the latest Genome from Flash, then `generate`
- `pnpm flash generate`: rewrite the generated files from the pulled Genome
- `pnpm flash look [url]`: screenshots at 390 and 1280 px in light and dark, an axe AA pass and a check for anything wider than the phone, against the running site
- `pnpm test`: unit tests; `pnpm e2e`: the demo site in a browser
<!-- flash:generated:end -->

## Notes from the team

Add your own guidance here. `pnpm flash generate` keeps everything outside the generated block.
