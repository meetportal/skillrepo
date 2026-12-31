# motion-ink-line: engine plan (film B designs against this; names are fixed)

## Look
One paper tone, one ink, at most one second ink that belongs to *somebody else's hand*. The line has pressure (thick down, hair up), speed (slow in curves, quick in straights), a wet dark head that dries to a paler tone in about 40 frames, a small pool where the pen stops, and dry brush where it runs fast. No paper texture, no pen drawn, no script font behind a mask.

## The hands (own single line alphabets, real stroke order; t bars and i dots come after the word, as by hand)
- `letter`: slanted, looped, joined. Film 262 uses this one.
- `note`: upright, wide, no loops, joined, meant for a brush. **Film 263 takes this one.**
- `caps`: plain single line capitals, not joined, for one short word.
Pens: `point` (pointed nib, pressure), `broad` (edged nib, angle), `brush` (soft, dry at speed), `round` (even with life).

## A film is data: `studio/src/v4/reel<NN>/film.ts`
```ts
export const film: Film = {
  id: "263-hinglish-ink-line", frames: 760,
  look: { paper: "#...", ink: "#...", dry: "#...", second: "#...", secondDry: "#...", hand: "note", pen: "brush", weight: 26 },
  marks: [                                     // everything the pen does, world pixels, in order
    { id: "saanp", write: "Saanp", x: 540, y: 700, size: 300, align: "c", at: 12, len: 40 },            // y = baseline, size = height of a capital
    { id: "tail", draw: "M 0 0 C ...", x: 0, y: 0, s: 1, from: "saanp", at: 52, len: 30 },              // from: goes on where that mark ended, without lifting
    { id: "gate", draw: gate(300, 420), x: 540, y: 900, at: 90, len: 24, ink: "second" },                 // shapes of the kit
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 80, v: [900, 700, 1.4], len: 24, curve: "glide" }],
  bed, sounds, rest_from,
};
```
More keys on every mark: `pen`, `weight`, `ink`, `beats: [frame, ...]` (start of each word of `write`, from the voice), `back: { at, len }` (the stroke is taken back along its own path), `eat: { at, len }` (it vanishes from its beginning: the line runs on), `becomes: [{ at, len, write | draw, x, y, size }]` (the line is pulled into another word or form, one line all the time), `out` (frame it is gone), `move: [{ at, x, y, rot, s, len }]`, `wet: false`, `dryBrush: 0..1`.

## Components
`<InkFilm film={film} f={f}>` draws all. For own scenes: `<Ink marks=... look=... f=... />`, `penAt(film, f)` gives the place of the nib, `endOf(film, id)`, `lengthOf`.

## Shapes (one stroke each, functions that give a path)
`envelope(w, h)`, `gate(w, h)`, `house(w, h)`, `road([...])`, `loop(n, w, h)`, `flourish(w)`, `underline(w)`, `strike(w)`, `scribble(w, h, n)`, `wave(w, h, n)`, `circle(r)`, `tick(w)`, `arrow(w)`, `rungs(w, h, n)`, `spiral(r, n)`; or any SVG path, or knots `[[x, y], ...]` that the kit draws as one smooth curve.

## Tools
`tools/ink_check.ts` (spelling and glyphs, reading time, safe area, speed of the pen, sizes, joins), `new_reel.py`, `flow_check.py`, `flow_sound.py` (pen on paper that follows the speed of the line by itself), `flow_render.sh`, `voice_lines.py`, `voice_onsets.py`.

Film 262: pale sage paper, walnut ink, vermilion for the other hand; slanted `letter` hand. Its signature: a gate of two strokes gets one more and is the N of "No". Film 263: choose another ground and ink, upright `note` hand with the brush.
