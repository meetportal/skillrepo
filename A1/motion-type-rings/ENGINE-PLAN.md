# motion-type-rings: engine plan (the contract for film B)

**Look.** Rings of type round one centre. One reading place per ring: there the word is level, large, still and in full ink; everything else on the ring is quiet. Like a fine instrument, but flat: no digits, no dial of a known product, no hairline clutter. The centre may be empty, may hold one level word, may lie outside the frame. Rings may be so large that only a gentle arc is seen.

**Two ways to set a ring**
- `set: "round"`: words run along the circle. Reading place `top` (or `bottom`, text then stands on the inside and is upright). Several rings stack a sentence, one word above the other.
- `set: "spoke"`: words stand like spokes. Reading place `right` (centre at the left or outside the left edge) or `left`. There a word is *perfectly level*, and several rings line up into one sentence on one line.

**Film file** `studio/src/v4/reel<NN>/film.ts`, everything as data. World pixels, centre at `[0, 0]` unless a ring has its own `at`. Degrees run clockwise, 0 = top.

```ts
export const film: Film = {
  id, frames: 780, look: { ground, ink, quiet, accent, font: "archivo", wght: 650, wdth: 100 },
  rings: [{ name: "when", r: 700, size: 90, items: ["today", "tomorrow"], set: "round", read: "top",
            spread: "even" | "run" | "fill", copies: 3, sep: "·", part: 1, wght, track, color, quiet, bent: true, show: [0, 400] }],
  turns: [{ at: 40, ring: "when" | ["a", "b"], to: "tomorrow", len: 14, curve: "click", dir: 1, full: 0, lag: 2 },
          { at: 90, ring: "when", by: 300, len: 60, curve: "even" }, { at: 150, ring: "when", to: "today", len: 40, curve: "brake" }],
  changes: [{ at, ring, r, size, part, open, alpha, color, quiet, len, curve }],      // anything about a ring that is not turning
  bands:  [{ name, r, w, from: 0, part: 1, color, cap: "round" }],     // plain ring or arc; changes/turns address it by name; part 0..1 closes it
  ticks:  [{ name, r, n: 60, len: 18, w: 3, every: { n: 5, len: 34, w: 5 }, color }],
  hands:  [{ name, r0: -60, r1: 600, w: 6, color, dot: 14, trace: { r, w, color } }],    // turned with turns: { ring: "<hand>", to: 90 }
  covers: [{ name, r0, r1, hole: [-20, 20], color }],     // a disc with a window: only the reading place is seen
  discs:  [{ name, r, color }],                        // flat disc; growing past the frame it is the next ground
  views:  [{ at: 0, on: [0, 0] | "ring name", to: [540, 820], zoom: 1, rot: 0, len: 24, curve: "glide" }],   // "ring name" = its reading place
  says:   [{ say, x, y, size, align: "c", in, out, how: "cut" | "rise" | "turn", on: "screen" | "world", color, wght }],     // level words, y = baseline
  rest_from, grounds: [["#hex", 0]], bed: [], sounds: [],         // as in motion-one-sheet
};
```

- **Turning**: `to` brings an item (its text, its index, or degrees for bands and hands) to the reading place. Curves: `click` (quick, small overshoot, dead still), `glide`, `soft`, `even` (constant), `brake` (takes over the speed of the `even` before it and lands), `cut`.
- **Closing**: `spread: "fill"` with `part` 0..1: the line of type grows round until its end meets its beginning. `part: 1` is a closed ring with exact, equal spacing.
- **Unrolling**: change `open: 1`: the ring opens opposite its reading place and becomes a straight line through it; `open: 0` closes it again.
- **View**: from ring to ring towards the centre, zoom runs evenly to the eye.
- **Bent letters**: `bent: true` bends the outlines themselves; for heavy letters on small rings.
- Fast turning is drawn with smear, so fine type does not flicker.

**Components**: `<Scene film f>` with children; `<Rings film f />` draws everything in `z` order; `<Ring film f name />`, `<Says film f />` single parts; helpers `readAt(film, f, ring)`, `placeOf(film, f, ring, item)`, `fitRing(text, r, ...)`.

**Tools**: `tools/ring_check.ts` (what stands at each reading place from when to when, level, still, size, safe area, overlapping rings, flicker), then `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `flashes.py`, `dropouts.py` as in motion-one-sheet.

**Typefaces**: `archivo` (width and weight axis: lead film), `familjen` (free for film B), `brygada` (book face, starter). A fourth with `tools/type_outlines.py`.

**Taken by the lead film**: light lilac ground, bottle green ink, tangerine; Archivo; a word in the still centre with everything turning round it; three rings that close one after another. Film B: another ground (it may be the dark one), another face, and rather the lining up of spokes or of many rings at one reading place.
