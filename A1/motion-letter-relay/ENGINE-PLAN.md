# motion-letter-relay: engine plan (names are final, parts may be added)

**Look.** Letters built of a few round-ended strokes of one weight, large, in one or two flat colours, much air. A stroke leans, flows into the next letter (length and heading are interpolated, never an outline), stands upright. Extra strokes split out of a stroke that is there and merge into one: nothing pops, nothing fades. No font file: the alphabet is ours, in three faces from one construction: `round` (circular bowls, wide), `tall` (narrow, stadium bowls), `square` (rounded corners). Lead film uses `round`; **film B: take `tall` or `square`**.

**Film file** `studio/src/v4/reel<NN>/film.ts`
```ts
export const film: Film = {
  id, frames, rest_from,
  look: { ground: "#FFFFFF", ink: "#15181A", accent: "#00B050", face: "round", weight: 0.13 },   // weight: share of the size
  forms: [
    { id: "way", ink: "accent", at: 0, pose: { write: "l", x: 540, y: 900, size: 600 },
      enter: { how: "grow", len: 10, each: 3, order: [1, 0] },
      steps: [
        { at: 30, len: 16, to: { write: "?", x: 540, y: 900, size: 600 }, leave: "ink", lean: 12, arc: 120, curve: "land" },
        { at: 60, len: 20, to: { ... }, refuse: 0.8 },           // goes 0.8 of the way and has to go back
      ],
      exit: { at: 90, how: "shrink", len: 8 } },
    relay({ id: "road", word: "road", x: 540, y: 900, size: 500, at: 10, beat: 14, len: 9, leave: "ink" }),
  ],
  grounds: [{ at: 120, color: "#00B050", x: 540, y: 900, len: 16 }],     // a dot that grows to be the ground
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 40, len: 24, v: [540, 900, 2] }],
  bed: [...], sounds: [{ f: 40, s: "tap", note: "D4", db: -24 }],        // as in motion-ink-line
};
```
**Pose**: `write` (a letter or a word) or `draw` (`bar(w)`, `post(h)`, `dot()`, `bow(w, h)`, `ring(r)`, `wave(w, h, n)`, points); `x, y` base line, `align` c l r, `size` cap height px, `track`, `rot`, `weight`, `ink`, `face`; per letter: `only: [2]`, `without: [2]` (letters keep their place in the word), `lean: 8` or `[0, 6, 0]` degrees about the foot, `shift: [[dx, dy], ...]`, `spread: px` (very wide setting).
**Step**: `at, len, to, curve, lean, arc, leave, refuse, each` (frames between strokes), `via: "dot" | "bar"`, `order`.
**Curves**: even glide soft hand fall land cut. **Ride**: `ride: { on, stroke, from, to, at, len, up }`, a dot rolls along another form.
**Helpers**: `relay`, `widthOf(text, size)`, `fit(text, width)`, `strokesOf(text)`.
**Tools**: `new_reel.py`, `relay_check.ts` (names, values, rests of each letter, reading zone, contrast, in-between shapes), `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `flashes.py`, `dropouts.py`, `voice_lines.py`, `voice_onsets.py`.

**Lead film, stay clear of:** you / filter / them; the letters beside a green l lean in to look at it; "filter" regroups to "who?"; the l curls to ? and @; "hm" becomes "hi"; the green l at home in the brand name.
