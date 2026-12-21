# Aurum: a parcel tracker composed from the Aurum Genome

A second Genome, a second language. Aurum's Brand DNA says the ETA is the
hero, motion is status (pulse for in transit, hold for a delay) and easing
is mechanical, with no bounce. Its composition guide asks for one object
from the product's world, used once and large: here, a departures board.

- The one inverted area holds a split-flap countdown that flips every
  second, with the window and how often that window holds beside it.
- The route stepper carries a pulse along the leg in progress.
- The board lists every parcel on the round: codes resolve as it scrolls
  in, a primary bar slides onto the row you point at.
- The evidence section states the claim, then the table and its source.

## See it

```sh
pnpm flash pull --genome 45      # Aurum, from your Flash account
cp -R examples/aurum/. .         # app/page.tsx, Aurum's components, app/fx-aurum.css
pnpm dev
```

`pnpm flash check` passes on the result, and axe reports no WCAG 2.1 AA
issue in dark (Aurum's default) or light.

## Files

- `app/page.tsx`: the page.
- `app/fx-aurum.css`: live pulse, split-flap leaves, route legs, board rows,
  the snap press. Aurum's curves for the shared `--fx-*` settings.
- `components/flash/EtaCard.tsx`: Aurum's card, the ETA board.
- `components/flash/ProgressIndicator.tsx`, `DataTable.tsx`: Aurum's
  progress indicator and data table.
- `components/flash/StatusChip.tsx`: Aurum has no badge, so this is built
  from its roles. Push it to the Genome if it should stay.

The effects it uses from the starter, `SplitFlap` and `Scramble`, live in
`components/flash/fx` and work on any Genome.

## What Aurum itself should fix

Its descriptions speak of cyan and blue while its primary is orange-red in
dark and violet in light; `glow-active`, `glow-urgent`, `mesh-route`,
`shadow-xl` and `shadow-brand` hardcode a blue, so this page does not use
them; dark `destructive` reads 1.59:1 on the background.
