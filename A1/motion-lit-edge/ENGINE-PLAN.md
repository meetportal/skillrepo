# motion-lit-edge: engine plan

**Look.** Nearly black ground with a hue. One thin line that is the edge of something. A short bright head runs along it and leaves an afterglow that dies in time: long when it runs fast, and when it stops the tail catches up with it until only a point is left. Near glow in linear light, static fine dither, black stays black. Type is solid, quiet, and gets its brightness from the light that passes.

**Engine.** One `film.ts` (data) per film, drawn by `<EdgeFilm film={film} f={f} />`: a software compositor on float buffers (no GPU needed): core line at full size, glow as a sum of wide and narrow blurs of the real light on the line, tone curve, dither. Same picture in any frame order. About 0.5 s a frame and core.

Kit `studio/src/v4/kits/lit-edge/`. Films in `studio/src/v4/reel<NN>/film.ts`.

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 720,
  look: { ground: "#04060D", light: "warm", font: "X.ttf", width: 5, glow: 1, type: "#F4EBDD" },
  // light: a name or { head, tail, ember }, three colours: hot, cooling, nearly out
  lines: [
    { id: "door", path: pill(700, 260), x: 540, y: 820,
      runs: [{ keys: [{ at: 0, u: 0 }, { at: 30, len: 40, u: 1, curve: "glide" }], fade: 26, head: 26, light: "cool" }],
      base: [{ at: 0, v: 0.04 }],                    // how much the whole edge glows by itself (ember)
      becomes: [{ at: 90, len: 24, path: circle(200), x: 540, y: 820, how: "bend" }],   // "bend" opens and closes the curve, "glide" moves points
      gaps: [{ u: 0.7, width: [{ at: 0, v: 90 }] }], // where light cannot pass; opens and closes as data
      touch: [{ at: 200, u: 0.25, reach: 300, len: 40 }],    // lights only where something touches it
      flare: [{ at: 88, v: 1.6, len: 14 }], side: "both", cover: true },   // side: both, in, out
  ],
  words: [
    { id: "q", text: "Why?", x: 540, y: 820, size: 220, align: "c", at: 12, out: 80, lit: "near", keep: 0.9 },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 60, len: 30, v: [1600, 960, 1], curve: "glide" }],
  rest_from: 560, bed: [], sounds: [{ f: 40, s: "dot", note: "D4", db: -24 }],
};
```

- **Paths**: `line circle pill box frame arc open poly way svg letters question spiral stairs`. Each is resampled to equal arc length; `u` is the share of the way, 0 to 1, more than 1 = more laps.
- **Helpers**: `uAt(path, x, y)` nearest place on a path, `lengthOf(path)`.
- **Words**: `lit: "near"` brightness by distance from the light, `keep` is what stays once it has been lit; `lit: "on"` comes on by itself at `at`. Solid glyphs as outlines, exact kerning.
- **Curves**: `even glide soft hand fall cut`.
- Check `tools/edge_check.ts`: names, values, safe area, reading time, text lit when it is to be read, light in a gap, speed of the head, frozen end, digits. After the render `tools/black_check.py`: black level, banding, flashes, also on the Drive copy.
- Sound from data (`tools/flow_sound.py`): a soft tone that follows the speed of the head, plus contacts.

**Film 326 (lead) uses, B please stay clear:** the stroke of a question mark that opens into a three-sided frame; a run that stops at a dead end; small closed forms that fill the missing side; a last lap with one late word. Warm white and amber on blue black. Typeface: Instrument Sans.
