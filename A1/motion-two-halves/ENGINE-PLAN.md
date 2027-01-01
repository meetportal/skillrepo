# Plan of the kit `two-halves` (names are fixed, parts may be added)

**Look.** One straight border, two flat grounds, the same layout on both sides in exact register. The border is the only camera. One ink a half, one thing (white, or an accent) that is the same on both. No hairline on the border, no arrows, no handle, no red against green.

**File.** `studio/src/v4/reel<NN>/film.ts` exports `film: Film`; `<Halves film={film} f={f} />` from `studio/src/v4/kits/two-halves` draws it.

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { a: { ground: "#BFD9E6", ink: "#14202B" }, b: { ground: "#BF5B3D", ink: "#FFFFFF" }, font: "instrument", wght: 700, track: -0.03 },  // each half may have `second`
  border: { x: 540, y: 785, angle: 0, keys: [{ at: 60, len: 22, y: 1300 }, { at: 120, len: 20, angle: 90 }] },
  //   angle 0 level (a above, b below), 90 upright (a left, b right), anything between slants, 180 a below.
  //   keys: at len curve x y angle carry (0: the halves stay and are covered or uncovered, 1: their contents go with the border; a turn always takes them along)
  //   apart: px from the border to the seat of each half (260 level; 270 upright is worked out)
  items: [
    { side: "both", kind: "word", say: "same", x: 0, y: 40, size: 300, in: { at: 4, from: "border" }, b: { say: "not" } },
  ],
  tones: [{ at, len, a: { ground, ink }, b: {...} }],   // grounds change; both grounds equal: the border vanishes
  quiet: [{ at, len, a: 0.6 }],                            // this half steps back (ink towards ground) while the other speaks
  rest_from, bed, sounds
};
```

**Items.** Common: `id side kind x y rot s tone keys show in out on late mirror a b live set last`.
- `side`: `"both"` one thing in each half, x y from the seat of the half (the register); `"a"`, `"b"` only there; `"across"` one thing in the frame, x y in frame pixels, cut by the border: each part in the ink of its half; `"over"` above both, never cut, own colour.
- `a: {...}`, `b: {...}`: the list of differences. Any prop, also `keys`, `in`, `say`. `late: 12` b does everything 12 frames after a (negative: before). `mirror: true` b mirrored at the border.
- `kind`: `word` (say, `\n` for lines, size, align, lead, track, wght, font, `beats: [frame a word]`), `disc r`, `ring r line`, `box w h round`, `half r face`, `path d`, `sheet w h say size` (a plain paper with a word on it).
- `in`, `out`: `{ at, len, from or to: "border" | "edge" | "left" | "right" | "top" | "bottom" | "cut" , curve }`; out of the border or over the edge of the frame; left right top bottom are wipes.
- `keys`: `{ at, len, curve, x, y, rot, s, w, h, r ... }`; `tone`: `"ink"`, `"second"`, `"ground"`, `"other"` (ground of the other half), or a colour.
- Curves: `glide soft hand leave snap heavy cut`.

**Helpers.** `fit(say, width, max, style)`, `widthOf`, `handOver(...)` a thing from one half to the other, `push(...)`, `hesitate(...)`, `tip(...)`, `turn(...)` ready border keys.

**Check.** `bun ../tools/halves_check.ts src/v4/reel<NN>/film.ts`: names and values, contrast on both grounds, words cut by the border at rest, both halves with something new at once, differences listed, words not readable, border moves without a sound, red against green. Writes `reels/<id>/film.json` for `flow_check.py` and `flow_sound.py`.

**Typefaces.** Instrument Sans (lead film, `instrument`), Funnel Display (`funnel`, free for film B), Wix Madefor Display (`madefor`, starter). Another: `tools/type_outlines.py` and `addFace`.

**Taken by film 298, please stay away:** level border with a above; a white sheet that says "Hello." in both halves and meets on the border as one sheet; border sweeping over three lines of which only two change; name cut by the border. Film 299 is free to use upright and slanting borders, a border that creeps, a turn by ninety degrees.
