---
name: review-design
description: Critique and improve the design of a page that already exists, against the Genome (DESIGN.md, Brand DNA, the Never list) and the craft of layout, type and motion, then fix it and prove it with screenshots. Use when asked to review, polish, improve or "make it look better" on a page or section.
---

# Review a page's design, then fix it

`flash check` proves a page is on the system. It does not prove the page is
good. A page can use only Genome tokens and still look like every other
template. This skill closes that gap: look at the page as a designer, name
what weakens it, fix the worst things first, and look again.

The Genome stays the source. Every fix uses its tokens, components and
effects. If a fix needs a value the Genome lacks, say so and propose it for
the Genome instead of inventing one.

## 1. See it first

1. `pnpm flash check` first: it is free and catches off-system values and
   text that fails contrast on its ground. Then `pnpm build && pnpm start`
   (or `pnpm dev`) and `pnpm flash look [url]`; fix its axe and overflow
   findings before reading the pictures.
2. Open every picture in `.look/`: desktop and phone, light and dark, every
   scroll. Judge the pictures, not the code. Code that reads well can still
   render badly.
3. Read `DESIGN.md` and `genome/kit.md` (Brand DNA, the Never list) so the
   review is against this brand, not taste in general.

## 2. Score it

Go through each line and write a verdict with the evidence (which picture,
which element). Skip nothing.

| Area | The question |
| --- | --- |
| Idea | Could this page belong to another product with the words swapped? If yes, it fails here first. Is there one object from the product's world, used large? |
| Hierarchy | At 390 and at 1280, is one thing clearly first, one second? Do levels jump (display, then body), or do sizes drift in small steps? |
| Type | One display moment per screen. Line length 45 to 75 characters in body copy. Headlines that conclude, not label. Leading tight on large type, open on small. |
| Space | One rhythm (the Genome's section and stack tokens). Related things close, sections far apart. Nothing cramped against an edge on the phone. |
| Colour | Roles, not ramp steps. One accent moment per screen. Dark mode designed, not inverted: does the accent still read, do surfaces still separate? |
| Composition | Asymmetry on purpose, or a centred stack by default? A uniform card grid where one item should lead? Cards inside cards? |
| Motion | Can each effect's job be said in five words? Does it use the Genome's easing? Does anything move while it must be read? Reduced motion shows the end state. |
| Copy | Concrete nouns and numbers with their unit. No "seamless", "unlock", "elevate", no em dashes, no exclamation marks, no lorem. |
| Access | `flash look` reports no axe finding and nothing wider than the phone. Focus rings visible. Touch targets at least `control-md`. |
| The Never list | Every item in DESIGN.md's Never list, checked one by one. |

## 3. Fix, worst first

Rank the findings by how much they cost the reader, and fix from the top:

1. The idea (a template page cannot be polished into a good one: run
   `/compose-page` for that band instead).
2. Hierarchy and composition.
3. Type and space.
4. Colour and motion.
5. Copy and small details.

Rules while fixing:

- Tokens and Genome components only; `flash check` after every file (the
  hook does this in Claude Code).
- Remove before you add. A weaker element cut often fixes more than a new
  effect added.
- Change one area at a time and look again with `pnpm flash look`, so you
  know which change helped.

## 4. Report

- The scored table from step 2, before and after.
- What you changed, in order, and why each mattered.
- What you left and why (a Genome limit, a content gap).
- Anything to push to the Genome: a missing token, a component you built,
  a place where DESIGN.md and the tokens disagree.
- Two screenshots: the same view before and after.
