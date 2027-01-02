# Engine plan: line-fields

One film is one data file, `film.ts`, as in the other skills of the family. Names below are fixed; B can design against them.

## Look
Bold even lines (line and gap 6 px at least, usually 12 to 24 each) on one flat ground. Two fields of them lie over each other, each in one ink. Solid type stands beside them, or a word exists **only in the lines**. Nothing glows, nothing blurs.

## What the lines can do
1. **Cover and show.** Two fields with the same pitch, the second exactly under the first: nobody sees it. Inside the letters the lower one is a hair further along: the word appears in its ink, and grows as the hair grows (`relief`). Half a pitch: the letters are full.
2. **Wave.** Two fields with slightly different pitch or angle: broad bands. Bands `beat(p1, p2)` wide; they run `p/(p2-p1)` times as fast as the field that slides.
3. **Swell.** Lines get thicker inside a form, like an engraving (`swell`).
4. **Bend.** Lines go round something unseen (`bend`: bump, wave, ring).
5. **Unrest.** Every line gets its own place, tilt and width; to noise, and combed straight again (`unrest`).
6. **Leave.** One line walks out of its field, alone, in its own ink and width (`loose`).
7. **Open.** A field has an area (`box`, `disc`, `word`) whose edges move; a door, a strip, the whole frame.

## Film file
```ts
export const film: Film = {
  id: "341-hinglish-line-fields", frames: 780,
  look: { ground: "#F4EFE3", inks: { line: "#0E4A55", second: "#E8622A" }, type: "line", font: "<one of the fonts>", wght: 800 },
  fields: [
    { id: "top", ink: "line", pitch: 32, line: 16, angle: 0, x: 540, y: 960, at: 0, out: 400, box: [0, 0, 1080, 1920],
      keys: [{ at: 20, len: 30, curve: "hand", slide: 16, angle: 6, pitch: 34, line: 20, box: [70, 300, 940, 800] }], drift: 0.2 },
    { id: "under", ink: "second", like: "top",       // same lines as "top", until a key says otherwise
      relief: [{ word: "haan", x: 540, y: 900, size: 400, by: 0.5, keys: [{ at: 60, len: 90, by: 0.5 }] }],
      bend: [{ kind: "bump", x: 540, y: 900, r: 300, by: 0, keys: [{ at: 10, len: 20, by: 60 }] }],
      swell: [{ disc: 200, x: 540, y: 900, to: 26 }],
      unrest: [{ at: 40, len: 20, to: 0.8 }], loose: [{ line: 7, ink: "second", keys: [{ at: 50, len: 20, shift: 120, line: 30 }] }] },
  ],
  says: [{ say: "Solid words", x: 540, y: 400, size: 180, in: 0, out: 60, how: "rise" }],
  grounds: [{ at: 300, ink: "second" }],
  rest_from: 700, bed: [], sounds: [],
};
```
Angle 0 is level lines, 90 upright. `slide` is in px across the lines, `by` in a relief is a share of the pitch. A form is `word` + `size`, `disc` (radius), `rect` [w, h] or `path` (SVG). Keys name only what changes. Curves: `glide hand soft even start brake fall cut`. Order in the list is the order on the picture, the first lies on top.

## Parts
`<LineFilm film f>` draws all, `<Fields film f only={[...]}>`, `<Says film f only>`. Helpers: `beat(p1, p2)`, `bandSpeed(p1, p2, v)`, `hair(pitch, line)` (the `by` at which letters are full), `fit(text, width)`, `widthOf(text, size)`.

## Check
`tools/line_check.ts` (names, widths, speeds, contrast, when a word in the lines can be read) and `tools/calm_check.py` (on the film: flicker and false patterns at 1080, 540 and 270 px after compression).

Fonts planned: three open faces with a heavy weight; film A names the one it takes in its storyboard, B takes another.
