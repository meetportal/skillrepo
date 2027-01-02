# ENGINE PLAN: motion-one-sky

**Look.** One view for the whole film: a low horizon, a wide sky of smooth computed colour, at most three plain forms (flat tones, the side to the sun is lit), one plain disc, large calm type in the sky. The camera never moves. The clock does. Shadows are the clock hand: they start at the foot of a form, point away from the sun, cross the lower third, and can **reach** something.

A film is one data file `studio/src/v4/reel<NN>/film.ts`. You do not pick colours for each scene: you set the hour, and sky, light, shadows, ground and the ink of the type follow from it.

```ts
export const film: Film = {
  id: "333-hinglish-one-sky", frames: 720,
  look: { sky: "dust", horizon: 1290, forms: "#8E8378", ground: "#9A8B7A", face: "newsreader" },
  sun: { rise: 6, set: 18, from: -36, to: 36, top: 34 },       // hours; degrees left and right of the middle; greatest height in degrees
  time: [{ at: 0, h: 8.6 }, { at: 4, len: 60, h: 9 }, { at: 200, len: 40, h: 33 }],   // h runs on over days: 33 = nine on the second day; a smaller h runs the day back
  weather: [{ at: 120, len: 40, cloud: 0.7 }],                  // haze 0..1, cloud 0..1
  forms: [
    { id: "wall", kind: "wall", x: 540, y: 1420, w: 620, h: 420, moves: [{ at: 90, len: 24, h: 200 }] },   // x, y = middle of the foot on screen; px at that place
  ],
  words: [
    { id: "nine", text: "Nine", x: 90, y: 620, size: 360, align: "l", at: 2, how: "haze", out: 70 },
    { id: "name", text: "Mailinfra", x: 540, y: 1380, size: 200, stand: true, at: 600 },                 // stands on the ground and throws its shadow
  ],
  panes: [{ at: 300, len: 20, n: 9, hours: [6, 8, 10, 12, 14, 16, 18, 20, 22], close: 360, shut: 24 }],  // the same view in strips, each at another hour
  fold: [{ at: 640, len: 30, y: 700, h: 220, ground: "#F1E7D8" }],                                      // the sky folds down into one band
  rest_from: 660, bed: [], sounds: [],
};
```

**Parts**
- `sky`: named skies `clear`, `dust`, `north`, `sea`; each a table of colours by height of the sun (day, low sun, first light, blue hour, night), mixed in a perceptual space. Light colour from the air it passes through.
- `time`, `weather`, `night` (how deep quick nights get), moon, a few stars.
- `forms`: `block`, `wall`, `pole`, `house` (gable), `wedge`, `hill` (horizon line), all with `turn`, `moves` (x, y, w, h, turn), `lights` (windows: `[{ x, y, w, h, on, off }]` in shares of the face), `keep: [{ at, len, v }]` (share of the face, from the foot up, that keeps the light after dark: made for film B), `print` (a word on the face), true shadows on the ground **and on each other**, soft with distance.
- `words`: in the sky, behind the forms; `how`: `haze`, `dawn` (letter after letter), `rise` (from behind the horizon), `cut`; `outHow`: `haze`, `set`, `cut`; ink light or dark chosen from the sky over the whole life of the word; `stand` on the ground with a shadow.
- `panes`, `fold`.
- Sound: as in the family (`tools/flow_sound.py`): contacts by name, bed chords; plus `air` whose level and pitch follow the height of the sun.
- Checks: `tools/sky_check.ts` (names, values, contrast of each word at each hour, strobing of quick days, when a shadow reaches a form), `tools/band_check.py`.
- Commands as in `A1/motion-ink-line/SKILL.md`: `new_reel.py --from one-sky`, `stills.mjs`, `flow_render.sh`.

**Film A (lead) takes:** one tall block whose shadow reaches a small one; the day run back in strips; the name standing on the ground at nine. Warm grey forms, natural sky. Typeface of A: a light to medium sans. B please take a serif or a clearly different sans, and the wall that keeps light, quick days, the blue hour end.
