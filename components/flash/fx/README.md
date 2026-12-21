# Effects

Every effect here works on any Genome: it reads the Genome's tokens through
the `--fx-*` settings in `app/fx.css`, respects reduced motion, and keeps
animated text readable to screen readers. Pick by what the brand says about
itself, never to fill a page. Two or three per page; each one has a job.

| Effect | What it does | Its job | Fits a brand that is |
| --- | --- | --- | --- |
| `SplitFlap` | Characters on leaves that flip when they change | A live figure: a countdown, a price, a count | Precise, kinetic, transport, finance, sport |
| `Scramble` | Text resolves from random glyphs, left to right | Codes and IDs arriving, data being read | Technical, logistics, security, developer |
| `CountUp` | A figure counts to its value in view, thousands formatted | The number that proves the claim | Any, sparingly: one strip per page |
| `LineUp` | Lines rise out of masks | The page's first statement | Editorial, confident, minimal |
| `WordFill` | A paragraph fills word by word as it is read | One manifesto paragraph | Editorial, crafted, slow |
| `Reveal` | Words blur into focus | A quiet heading | Soft, wellness, luxury |
| `Marquee` | A band that runs, pauses on hover | Facts, materials, a giant word | Editorial, fashion, events |
| `Roll` | Each letter of a label rolls on hover | Buttons and nav in an outline style | Studio, portfolio, fashion |
| `Cursor` | A dot cursor that grows a label over `data-cursor` | Naming what pointing does (View, Turn) | Gallery, portfolio, luxury |
| `usePointerLight` | The pointer is a lamp; optional tilt | Objects worth looking at: product, jewel, art | Luxury, product, hardware |
| `Magnet` | An element leans toward the pointer | One call to action | Playful, consumer |
| `ThemeToggle` | A round light/dark switch | Letting the reader choose | Any |

CSS-only effects in `app/fx.css`, on `data-fx`: `specular` and `glint`
(metal surfaces), `press` and `hairline` (buttons), `vitrine` (a lit case),
`reveal`, `magnet`. A Genome-specific feel goes in its own
`app/fx-<genome>.css`: set `--fx-ease`, `--fx-slow` and the rest from the
Genome's motion tokens, and add effects that only that brand needs (see
`examples/aurum/app/fx-aurum.css`: a live pulse, route legs, board rows).

Rules that hold for all of them:

- Motion carries meaning. If you cannot say in five words what an effect
  tells the reader, cut it.
- The Genome's easing, never a bounce the Genome does not have.
- Nothing moves that the reader must read while it moves.
- Under `prefers-reduced-motion`, the end state shows at once.
