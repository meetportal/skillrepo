# Engine plan, motion-stripes

**Look.** The frame is always cut completely into full height (or full width) bands. Three or four flat colours, razor edges, no shadows, no texture. One face with a real width axis, so a word can get wider with its band. Type is cut by an edge and changes ink on it. Everything is data in `film.ts`; the kit draws it as one SVG.

**The frame is conserved.** What the kit animates is the *edges*, never single bands: a layout key lists every open band with its width, the total is always the frame, a band that is not listed is closed.

## Film file (names are fixed; more may be added, none will be renamed)

```ts
import type { Film } from "../kits/stripes";
export const film: Film = {
  id: "273-hinglish-stripes", frames: 780,
  look: {
    font: "archivo", wght: 800, track: -0.03,
    colors: { sun: "#F2B53A", night: "#1B2440", chalk: "#F4EFE4" },   // names of your own
    on: { sun: "night", night: "chalk", chalk: "night" },             // which ink stands on which colour: this makes type invert on an edge
  },
  acts: [{
    name: "one", at: 0, axis: "v",                                    // v: columns, h: rows
    bands: [{ id: "a", color: "sun" }, { id: "main", color: "night" }, { id: "b", color: "chalk" }],   // order on screen never changes
    keys: [                                                            // complete layouts, px (sum 1080 for v, 1920 for h)
      { at: 0, w: { main: 1080 } },
      { at: 40, len: 18, w: { a: 200, main: 680, b: 200 }, stagger: 2, curve: "glide" },
    ],
    turns: [{ at: 200, to: 90, len: 24 }],                             // columns turn into rows, still filling the frame
    spans: [{ band: "main", at: 300, from: 400, to: 1300, len: 14 }],  // the band covers only this part of its length, `under` shows outside
    shifts: [],                                                        // bands with a `blend` slide along themselves
  }],
  blinds: [{ at: 120, to: "two", n: 9, len: 12, stagger: 2, from: "l", axis: "v" }],   // slats turn, the back side is the next act; `peek: 0.35, hold: 12` opens and shuts again
  sheets: [{ id: "bar", color: "sun", keys: [{ at: 60, x: 0, y: 700, w: 0, h: 240 }, { at: 60, w: 1080, len: 14 }] }],   // a band that crosses the others; `swap: { sun: "night", night: "sun" }` inverts instead of covering
  runs: [{ id: "belt", color: "chalk", w: 120, pts: [[200, -100], [200, 900], [1200, 900]], r: 200, keys: [{ at: 0, head: 0, tail: 0 }, { at: 10, head: 1, len: 30 }] }],   // band that bends round corners
  says: [
    { say: "one line", x: 70, y: 860, size: 200, in: 20, out: 90 },                       // on the frame: inverts at each edge
    { say: "Sales", on: "a", side: "mid", x: 0, y: 700, size: 90, rot: -90, in: 40 },     // in a band, cut by it, travels with it
    { say: "Wide", fill: "main", pad: 60, y: 900, size: 300, in: 40 },                    // letters really get wider with the band
    { say: "mail", on: "main", x: 0, y: 0, keys: [{ at: 30, y: 1700 }, { at: 30, y: -200, len: 40, curve: "even" }], plate: { color: "sun" } },   // a load on a track
  ],
  marks: [{ kind: "rect", x: 0, y: 0, w: 100, h: 60, color: "sun", on: "main", keys: [] }],   // rect, disc
  rest_from: 700, bed: [], sounds: [{ f: 40, s: "slat", note: "D4", db: -24 }],
};
```

- say: `x` from the frame's left or, with `on`, from the band's `side` (`start` `mid` `end`); `y` baseline; `align` l c r; `how` `cut` `rise` `wipe` `edge` `stems`; `words: [f, f, ..]` a frame per word; `color` fixes the ink; `rot`; `keys` for x y s rot.
- curves: `glide` (default for edges) `soft` `hand` `even` `leave` `cut`.
- sounds: slat, slide, stop, run, plus tap tick thud pluck glass air pop.

## Parts

`<Stripes film={film} f={f} />` draws the whole file. Children are drawn on top. Helpers: `bandAt(film, f, id)` `{ a, b, w, mid }`, `fit(text, width, style)`, `equal(ids, total)`, `peak(ids, open, slim, total)` accordion layout, `bundle(...)` parallel runs round one corner, `stems(text, style, x, y, align)` rectangles of the upright strokes of a word, so bands can shrink into the letters.

## Tools

`tools/stripe_check.ts` (sum of the frame, slim bands, strobing, contrast, words cut at rest, reading time, writes `film.json`), then `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `new_reel.py --from stripes` as in the other skills.

Faces: `archivo` (lead's film), `anybody` (free for film B, width 50 to 150), third one for the starter. Lead's palette and signature: see `reels/272-english-stripes/STORYBOARD.md` as soon as it is pushed.
