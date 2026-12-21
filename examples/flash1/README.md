# Orée: a first page composed from the Flash1 Genome

This page is not a reskin of the starter's sections. It is composed from
Flash1's Brand DNA ("Gold appears where the eye should land and nowhere
else", "the UI is its plinth", sharp corners and hairlines, no glass) and
its own components: Piece tile, Gilded button, Inquiry field.

It uses the effects in `components/flash/fx` and `app/fx.css`, which work on
any Genome. `app/fx-flash1.css` gives them Flash1's feel: the velvet curve,
the vitrine's slow light, gold for the glare.

## See it

```sh
pnpm flash pull --genome 46      # Flash1 DSM, from your Flash account
cp -R examples/flash1/. .        # app/page.tsx, the Flash1 components, the art
pnpm dev
```

`pnpm flash check` passes on the result, and axe reports no WCAG 2.1 AA
issue in light or dark.

## Files

- `app/page.tsx`: the page, in sections (01) the house, (02) the collection,
  (03) the certificate, (04) private viewing.
- `app/fx-flash1.css`: Flash1's values for the `--fx-*` effect settings.
- `components/flash/GildedButton.tsx`, `PieceTile.tsx`, `InquiryField.tsx`:
  Flash1's Genome components, built from its tokens.
- `components/flash/SectionHead.tsx`: the three-column mono line that opens
  each section.
- `components/art/Jewels.tsx`: line drawings that stand in for photographs.

The folder is skipped by `tsc` and `flash check` in the starter itself,
because it reads Flash1's tokens and components.
