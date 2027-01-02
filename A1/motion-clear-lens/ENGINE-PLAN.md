# motion-clear-lens: engine plan

**Look.** One quiet sheet of small, real, well set text (18 to 34 px) or of small plain things. One clear lens (round, long, or a soft square) with an exact rim lies on it. In the flat middle the type is enlarged and perfectly sharp; only in the outer quarter is it bent, squeezed together until it meets the page outside again. A small clean shadow, a breath of tint. No handle, no glow, no rainbow.

**How it is made.** Everything is outlines. The page is drawn once small; for every lens the outlines are mapped point by point through the true profile of the lens and drawn again. Nothing is a scaled picture, so every size is sharp. Canvas 2D, no shader, no graphics card.

**File format, `film.ts`** (names are fixed, parts may be added)

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { paper: "#E9E6DF", ink: "#171614", faint: "#8B877E", accent: "#E5431F", glass: "#F1F4F6", face: "instrument" },
  pages: {
    main: [                                   // what lies on the table
      { id: "q", rows: ["why do my emails vanish?", "is it the subject line?"], x: 90, y: 300, size: 26, lead: 44 },           // one line a row
      { id: "body", text: "Running text, broken by the kit.", x: 90, y: 900, w: 900, size: 24, lead: 38, align: "justify" },   // a paragraph
      { id: "fill", fill: ["a question", "another one"], x: -40, y: 0, w: 1160, h: 1920, size: 22, lead: 40, gap: 60 },          // a field that runs off the frame
      { id: "dots", grid: { cols: 24, rows: 40, step: 44, form: "dot", odd: [17, 22], oddForm: "ring" }, x: 40, y: 60, size: 10 }, // small plain things
    ],
    truth: [ /* the same kind of list: only a lens with layer: "truth" shows it */ ],
  },
  lenses: [
    { id: "a", form: "round", size: 620, strength: "fit", layer: "main", x: 540, y: 700, at: 0,
      moves: [{ at: 20, len: 24, on: "vanish", how: "over" }, { at: 80, len: 30, on: "subject line", size: [900, 300], form: "long" }] },
  ],
  words: [{ on: "vanish", ink: "accent", at: 60, len: 8, only: "lens" }],     // colour or underline of a word, on the page, in the lens, or both
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 300, through: "a" }],            // through: the picture is now what the lens showed
  ground: [{ at: 300, len: 10, paper: "#F1F4F6" }],
  rest_from: 420, bed: [], sounds: [],                                         // as in the other skills of this family
};
```

**Words are found by what they say**: `on: "subject line"` is the first place on the page where this stands, `on: "email#3"` the third, `on: "q/email#2"` the second in block `q`.

**Lens**: `form` "round" "long" "soft" (rounded square) "drop"; `size` diameter or `[w, h]` in screen px; `strength` 1 (plain glass) to 12 or "fit" (the word it stands on fills the flat middle); `flat` share of the middle that is not bent (0.74); `turn` degrees and `mirror` -1 to 1 of the picture in it; `lift` 0 lying to 1 held up (shadow); `layer` the page it shows; `on` or `x, y` the page point under it. Every value can be a target in `moves`.
**Moves, `how`**: `glide` rest to rest, `over` goes past, comes back, stops; `drift` slow, without aim; `read` along the words of `on` at even speed; `fall` quicker and away; `even`; `cut`. `bow` bends the way.
**Events**: lens grows until it is the frame (`size: "frame"`, then camera `through`), two and more lenses, one lens that parts into several, lens laid down (`lift` 1 to 0), lens with another truth (`layer`), a page whose rows slide until one word stands under itself in all of them (`line up`), rows that come and go.

**Parts**: `<LensFilm film={film} f={f}>` draws all; `<LensPage>`, `<Lens>` single layers; `wordBox(film, "vanish")`, `lensAt(film, "a", f)`, `seenIn(film, "a", f)` (the words readable in the flat middle), `fit(text, width, face)`.
**Check**: `tools/lens_check.ts`: what each lens enlarges at every rest, how large, how long, whole or cut by the rim, safe area, digits; writes `reels/<id>/film.json`.
**New face**: `tools/type_outlines.py` turns an open font into the kit's outlines. Lead film uses a text serif; film B please takes a sans.

**Taken by the lead film (334)**: questions as rows that slide until one shared word stands in a column; small print that is the offer. B: big words that say OK, small ones under them; best with `layer: "main"` and a page of its own.
