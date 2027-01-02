# motion-hidden-edge: engine plan (names and props are fixed from here on)

**Look.** Pure heavy type on one flat ground. An edge is a place in the picture that is never drawn: it is known only because words are cut by it. Nothing fades. Words come over it, look out, duck, sink, are pushed from below, fall back. One face, two or three sizes, base lines exact.

**How it is built.** Type is true outlines (own JSON per face), SVG, each letter can move alone. One film is one data file `film.ts`; `<EdgeFilm film={film} f={f} />` draws it.

```ts
export const film: Film = {
  id: "317-hinglish-hidden-edge", frames: 800,
  look: { ground: "#..", ink: "#..", signal: "#..", face: "..." },
  edges: [{ id: "ledge", y: 1000, shows: "above", tilt: 0, moves: [{ at: 90, len: 20, y: 700 }, { at: 200, len: 12, tilt: -14 }] }],
  words: [
    { id: "big", say: "upar", edge: "ledge", x: 540, size: fit("upar", 900, FACE), moves: [...rise(4), ...peek(60, 0.3), ...duck(80)] },
    { id: "small", say: "aur", edge: "ledge", size: 160, on: ["big", 20], moves: [...] },
  ],
  rest_from: 700, bed: [...], sounds: [...],
};
```

**Edge**: `id`, `x`, `y` (a point of it, x default 540), `shows` "above" "below" "left" "right" (the side on which things can be seen), `tilt` degrees, `moves: [{ at, len, curve, x, y, tilt }]`. Words live in the frame of their edge: it moves, they go with it; it tilts, they tilt and can slide.

**Word**: `id`, `say`, `edge` (its home; default the first), `cut: ["other"]` further edges that also cut it, `x` place along the edge (for left/right edges `y`), `align` "c" "l" "r", `size` font size in px, `track`, `ink` ("ink" "signal" "ground" "#RRGGBB"), `start: { up, lift, x, rot }`, `in`, `out`, `moves`, `tease`, `set`, `last`.
- **`up`** is the one measure: 0 = just hidden, 1 = stands on the edge, 0.3 = the top third looks out, below 0 = deeper down. `lift` = px more, away from the edge (from above: `lift: 1500`).
- `stand`: "base" base line on the edge, "ink" the lowest ink (default when the word has g j p q y, or hangs under an edge).
- `on: ["other", gap]`: is pushed: never lower than the top of that word plus gap. This is how something lifts something.
- `with: "other"`: makes every move of the other one with it.
- `stays: frame`: from there on it keeps its place in the picture when the edge moves (so a rising edge swallows it).
- `loose: frame`: from there on the edge cuts it no more (it falls in front).

**Move**: `{ at, len, curve, up, lift, x (px along, relative to start place), rot, s, ink, part, step, from, roll }`. `part`: letters as text ("o") or indices ([0, 1]); `step` frames from letter to letter, `from` "left" "right" "middle" "ends"; `roll: true` a letter rolls along the edge on its true outline.
Curves: `land` (default for up) `fall` `glide` `even` `heave` (strains, slows before the top) `slip` (lets go, then faster) `hop` `soft`.

**Acts** (functions that give moves, `...act(frame, options)`): `rise`, `letters` (one after another), `peek(at, up)`, `duck`, `sink`, `heave(at, up)` (half way with effort), `twoSteps`, `nearly(at)` (up to 0.9, hangs, falls back), `dropIn(at)` from above, `swallowed(at)`, `nod`, `rollTo(at, letter, dx)`.
Helpers: `fit(text, width, face)`, `widthOf`, `row([...words], {...})` a skyline of words on one edge, `acts on a row`: `wave`, `chatter`, `hush`.

**Check**: `bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts` says for each word when it can be read, how long it was a half word (a tease must be under 30 frames), names, digits, safe area, contrast, contacts (with their sounds).
**Faces**: three in the kit, more with `tools/type_outlines.py`. Lead takes the first; B should add its own or take another (names in ENGINE-READY).

Film 316 uses, so film 317 should not: a row of words as watchers that peek and duck along the bottom, a letter o that rolls along the edge and drops into a gap of another word, words that fall in behind the top of the word "spam", a run back. Free for 317: the lift in steps, the heave that nearly gets there, the fall, the tilting edge, the pusher from below, an edge at another height or angle, a small word that simply walks over.
