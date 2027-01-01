# motion-type-cast: plan of the kit

**Every voice has its own typeface.** A film is a cast list and a script. Each line is spoken by a role; the role brings its face, colour, side, entrance and tempo. Nothing else is on screen: no boxes, no rules, no icons. Size, position and who cuts in on whom play the scene.

Look: three to five faces with clearly different build, at most two in a picture at rest, all levelled on measured x height and base line. One ground at a time, three colours in a film. Faces are real outlines (made from the font files by a tool), so every box, every overlap and every blend is exact and can be checked without a browser.

## Files
- `studio/src/v4/kits/type-cast/`: `index.tsx` (`<CastFilm film f>`), `film.ts` (types, layout, time), `faces.ts` + `faces/*.json` (outlines with kerning), `blend.ts`, `ease.ts`, `gallery.ts`.
- `studio/src/v4/starter-type-cast/`, a film is `film.ts` + `entry.ts` + `index.tsx`, all as in motion-ink-line.
- `tools/cast_check.ts` (names, spelling list, two faces at rest, level, overlap, safe area; writes `reels/<id>/film.json`), `tools/add_face.py` (any open font file to `faces/`), and the shared tools `new_reel.py flow_check.py flow_sound.py flow_render.sh flashes.py dropouts.py voice_lines.py voice_onsets.py`.

## A film
```ts
export const film: Film = {
  id: "297-hinglish-type-cast", frames: 780,
  cast: {                                   // the roles, your own names
    claims:  { face: "dela",   colour: "#111", side: "left",  enter: "drop", tempo: 4 },
    answers: { face: "newsreader", colour: "#1238D8", side: "right", enter: "cut",  tempo: 3 },
  },
  grounds: [{ at: 0, colour: "#fff" }],     // later ones: how: "cut" | "up" | "down" | "left" | "right", len
  lines: [
    { id: "q", role: "claims", say: "What could\ngo [answers:wrong?]", at: 4, size: 150, y: 620, out: 90 },
  ],
  rest_from: 690, bed: [...], sounds: [...],   // as in motion-ink-line
};
```
**Line**: `id role say at out`. `say`: `\n` breaks a row, `[role:words]` gives words to another role.
- Place: `x y` (base line of the first row; `x` is the edge or middle by `align` "l" "c" "r", default from the role's `side`), `lead` row distance in sizes, `rot`.
- Size: `size` = height of a small x in px, the same for every face; or `width` = widest row fits that many px; or `block: true` with `width`: every row fits the width.
- Time: `beats: [frame, ...]` one per word, else one word every `tempo` frames. `enter`: "cut" "drop" "rise" "left" "right" "grow" "spell". `exit`: "cut" "up" "down" "left" "right" "shrink".
- Manner (sets size and entrance, can be overridden): `manner: "say" | "shout" | "aside" | "whisper" | "mutter"`.
- `moves: [{ at, len, x, y, size (times), rot, curve }]`.
- `recast: [{ at, word, to, how: "cut" | "blend" | "run", len, via: [roles], say }]`: a word changes face (and, with `say`, text) in place. `run` goes through the `via` roles on clean cuts. `word` is a number from 0 or the text.
- `stop: { at, after }`: interrupted, the words behind number `after` never come, a dash stands there.
- `push: [{ by, dx, dy }]`: gives way when line `by` comes.
- `from: { line, at, len }`: its letters are taken out of another line: same letters glide over and turn into the new face, the rest leaves.
- `set: true`: may run off the frame, not checked.

Names above will not change. More faces and devices will be added.
