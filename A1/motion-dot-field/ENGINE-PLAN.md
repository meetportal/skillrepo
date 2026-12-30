# Engine plan, motion-dot-field

**Look.** One mass of equal flat dots on one flat ground. Everything the film shows is those dots: field, form, crowd, word, flood. Two or three flat colours, one accent for the few dots that matter. Small smooth type beside the mass. No glow, no blur, no opacity on dots, no texture, no LED sign (no visible 5 by 7 letters, no black panel).

**One idea in the engine.** A frame is a list of dots `{ x, y, r, c, h }` (centre, radius, colour name, hole 0 to 1 for an empty ring). Every picture is a `Layout`: a count and a pure function `at(i, f)`. The still grid whose dots swell and the flock whose dots travel are both layouts, so each can turn into the other. The film is a list of turns from layout to layout. Nothing is remembered between frames.

Kit: `studio/src/v4/kits/dot-field/`. `core.ts` is pure (no React; the check runs it), `index.tsx` draws.

## Layouts (`core.ts`)
| Call | Gives |
|---|---|
| `grid({ cols, rows, gap, x, y, kind: "square" / "offset" / "rings", r })` | a regular field centred on x, y |
| `ring({ n, x, y, r, rows, gap, dot })`, `ball({ n, x, y, r, dot, turn })` | ring of one or more rows; sphere outline, may turn |
| `word("Late", { x, y, width or size, gap, dot })` | dots that follow the outline of the letters in rows, so that edges are clean |
| `inside(shape, { gap, dot })` with `disc box pill union` | a flat form filled with dots |
| `crowd({ n, x, y, r, dot, seed })` | loose, evenly spaced group |
| `rows([{ n, x, y, cols, gap }])` | blocks, queues, carriages |
| `join(a, b, ..)` | several layouts as one |
| `swell(layout, source, { min, max, c, on })` | dots change size, and colour above a threshold, by a source |
| `live(layout, (dot, i, f) => dot)` | your own pure motion |

## Sources: `(x, y, f) => 0..1`
`textSource(text, {..})`, `shapeSource(shape, soft)`, `waveSource({ from, angle, length, speed })`, `lightSource({ path, r, soft })`, `sweep({ at, len, angle })`; joined with `most`, `less`, `turnTo(a, b, at, len)`.

## Film file (`film.ts`)
```ts
export const film: Film = {
  id, frames, rest_from, face, look: { ground, dot, accent },
  dots: 1400,
  start: layout,
  turns: [{ at: 60, to: layout, len: 24, spread: 14, order: "left" | "right" | "up" | "down" | "out" | "in" | "chance", bend: 0.12, curve }],
  star: { i or near: [x, y], keys: [{ at, x, y, r, c, len, curve }] },   // the one dot that is followed
  grounds: [{ at, look }],                                                // after a flood of dots has closed
  lens: [{ at, v: [x, y, zoom], len }],
  says: [{ say, in: frame or a frame for each word, out, x, y, size, side }],
  reads: [{ word, at, box }],                                               // what must be readable, for the check
  bed, sounds
};
```
Layouts of unequal count are matched by `film.dots`: surplus dots lie exactly under others, so nobody sees them come or go. Assignment gives short paths that do not cross.

## Components (`index.tsx`)
`<Scene f film>` ground and lens; `<Field f film />` the dots; `<Says f film />` the smooth type; `<Stage f film />` all three.

## Tools
`dot_check.ts` (pure: letter by letter legibility at phone size, smallest dot, moiré risk, spacing, text rests), `shimmer.py` (rendered film at 270 and 360 px), and the usual `flow_check`, `flow_sound`, `flow_render`, `flashes`, `dropouts`, `voice_lines`, `voice_onsets`, `qa`, `new_reel`.

## Taken by the lead's film (254), please avoid
Petrol, shell pink and persimmon, typeface Red Hat Display; dots that swell until they close into the next ground; the counter of a letter that closes over a dot; a disc of light that searches a field; the accent dot as the dot of the i in the brand name. Free for 255, for example: Overpass as typeface, rings that fill, blocks and queues, a wave along a platform.
