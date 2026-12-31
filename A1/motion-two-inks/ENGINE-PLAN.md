# motion-two-inks: engine plan

**Look.** Warm stock, exactly two transparent inks, solid flat forms, big type. Where the plates cover each other a third, tested colour appears (true multiply by default; `look.both` may set a proofed colour). Every pixel is mixed by the printer's equation from the two plate coverages, so there are four colours and no fringes. A hairline of misregister is a tool, not a decoration. No texture, no halftone, no shadow, no gradient.

**Idea of the kit.** A film is a list of things on plates. Each thing lies on plate `a` or `b` (or `both`), prints or is cut out of its plate, may be limited to the inside or outside of another form, and has keys. Plates themselves have keys too (register).

```ts
export const film: Film = {
  id, frames,
  look: { paper: "#F6EEDD", a: "#FF6B35", b: "#35B6DC", both: "#1F2A44", font: "...", wght: 800 },   // both is optional
  plates: { a: [{ at: 0, x: -6, y: 4 }, { at: 40, x: 0, y: 0, len: 5, curve: "snap" }], b: [] },     // register, whole plate: x y rot s
  items: [
    { id: "inbox", ink: "b", kind: "disc", x: 540, y: 820, r: 380, keys: [{ at: 60, x: 300, len: 24 }] },
    { id: "slab", ink: "a", kind: "box", x, y, w, h, round: 0 },
    { ink: "a", kind: "word", say: "trust", x, y, size: 220, cut: true },          // a hole: shows what lies under it
    { ink: "a", kind: "word", say: "dusk", within: "inbox", x, y, size: 220 },      // exists only in the overlap
    { ink: "b", kind: "word", say: "alone", outside: "slab", x, y, size: 120 },
    { kind: "shared", say: "match", x, y, size: 260, split: "letters", keysA: [], keysB: [] },   // part of the word on each plate, the whole only in the third colour
  ],
  rest_from, bed: [], sounds: [],
};
```

- **kinds**: `disc r`, `ring r line`, `box w h round`, `half r side` (half disc), `quarter r side`, `arch w h`, `path d`, `word say size`, `shared say size split`.
- **all things**: `x y rot s` (middle; for words the baseline, `align`), `keys [{ at, len, curve, x, y, rot, s, r, w, h }]` naming only what changes, `show: [from, to]`, `on: "<id>"` moves with that thing, `within` / `outside: "<id>"`, `cut: true`, `live: (f, rest) => ({})`, `wipe: { at, len, from: "left", out? }`, `dry: { at, len, from }` (ink runs out in clean streaks), `set: true` not checked.
- **curves**: `glide` (default), `soft`, `hand`, `leave`, `snap`, `cut`.
- **helpers**: `lens(r1, r2, d)` the box of an overlap, `meet(...)` distance for a wanted overlap, `row(...)` trading circles that share one width, `drift(...)` register that breathes, `fit(text, width, max, style)`.
- **component**: `<Print film={film} f={f} />`.
- **tools**: `ink_pair.ts` (contrast of all four colours for a pair, suggestions), `ink_check.ts` (writes film.json; is each word readable against what really lies behind it, frames of contact between the plates, reading time inputs), then the family chain `flow_check.py`, `flow_sound.py`, `flow_render.sh`.

**Lead film (268):** warm orange and clear blue on cream; two discs. Rule of the film: one ink is the sender, the other the inbox; the word "match" is shared letter by letter and only complete once. **Film B stays clear of:** discs as the main form, this palette, the letter split. Free for B: rows split, blocks and bars, register out and forced, plates put down one after the other, a dark or strong printed ground.
