---
name: compose-page
description: Compose a page, most of all the first page after a pull, from the Genome's own world (Brand DNA, DESIGN.md, its components) instead of a template. Use for a new landing page, home page or any page whose look is not settled yet.
---

# Compose a page from the Genome

A starter page that would work for any product with the words swapped is the
failure this skill exists to prevent. Two Genomes must give two pages that
look nothing alike. `examples/flash1` (a jewellery house: a lit vitrine,
giant serif, word-fill) and `examples/aurum` (parcel tracking: a departures
board, split-flap ETA, route pulse) are the bar.

## 1. Read the Genome

- `DESIGN.md`: the idea, hierarchy, rhythm, colour composition, screens, copy
  voice and the Never list. Follow it over anything here.
- `genome/kit.md`: Brand DNA (mood, principles, audience, personality), the
  roles and scales, the Genome's components and the issues Flash found.
- `AGENTS.md`: the classes that exist here, and what the starter fills.

## 2. Write the brief before any code

Put these lines in your reply first:

1. **Who and the one thing**: who lands on this page, and the one thing they
   came to see or do.
2. **The object**: one object from this product's own world (a departures
   board, a vitrine, a ledger, a score sheet) and the one visual move that
   carries it. Used once, and large.
3. **The feel**: three words from the Brand DNA, and the two or three effects
   from `components/flash/fx/README.md` that express them, each with its job.
4. **The sections**: each with the one thing it proves. Start from the
   product, not from Hero, Features, Pricing.

## 3. Build

- Components: use the Genome's own (kit.md lists them). One it describes and
  this repo lacks: build it in `components/flash/` from tokens, `data-flash-id`
  set to the kit's name, added to `flash/implemented.ts`. Say so in your reply.
- The one move gets the largest type on the page (a scaled display size,
  `text-[calc(var(--type-display)*N)]`) and, where DESIGN.md asks, the one
  inverted area. Levels jump; nothing near the hero competes.
- Effects: set the Genome's feel in `app/fx-<genome>.css` (`--fx-ease`,
  `--fx-slow` from its motion tokens) and import it from the page.
- Copy: concrete, in the Genome's voice. Headlines conclude. Numbers carry
  their unit and their caveat. No em dashes, no exclamation marks, no
  "seamless". Real-sounding names and places, never lorem.
- Never: the centred gradient hero with two buttons, a uniform card grid,
  glass and blur, a hue per section, decorative motion, a ramp step picked
  by eye.

## 4. Look at it, then fix it

1. `pnpm flash check` and `pnpm typecheck`: fix every finding. They are cheap and
   run first: check already flags a text role that fails AA on its ground
   (`low-contrast`), so no screenshot is spent on it.
2. `pnpm build && pnpm start`, then `pnpm flash look`. Fix what axe and the
   overflow check report before you open a single picture. Then open the pictures in
   `.look/` and judge them as a designer: is one thing clearly first at 390
   and at 1280, in both modes? Is anything cramped, clipped, too small or
   overflowing? Fix and look again until it is.
3. `pnpm flash look` must report no axe finding and nothing wider than the
   phone.

## 5. Report

The brief, the effects used and why, components you built (to push to the
Genome), and anything the Genome contradicts itself on (DESIGN.md says
blue, the primary is orange). Attach two screenshots.
