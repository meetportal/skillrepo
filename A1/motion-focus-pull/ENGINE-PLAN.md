# Engine plan: motion-focus-pull

**One idea.** A film is an empty space with words at real distances (metres), one camera, one lens. The story is where the lens is focused. Nothing fades, nothing slides in for its own sake: a thing becomes sharp, dissolves, is passed, or stands behind another.

## Look
- One ground with a quiet fall of light, one or two colours of type, one accent. Flat type, no glow, no grain, no texture.
- True depth of field: disc shaped blur (or an iris with blades), radius from distance, focal length and aperture, worked out in linear light and dithered. Near is huge and soft, far is small. Exactly one plane is crisp at every rest.
- 1 to 4 words sharp at a time. At least one soft thing in the frame that will matter later.

## How you think in it
You lay every picture out **flat, in screen pixels, as seen from a named camera position ("pose")**, and give each thing a distance. The kit puts it into space so that it looks exactly like that from there; parallax, size change and blur follow from the movement.

```ts
export const film: Film = {
  id: "293-hinglish-my-film", frames: 800,
  look: { ground: [[0, "#E9E6E1", "#CFCAC2"]], light: [540, 700, 1300], ink: "#1B1A19", soft: "#6B6762", accent: "#E5431F", face: "madefor" },
  lens: { mm: 85, blades: 0, breath: 0.4 },          // blades 0 = round discs, 5 to 9 = iris
  poses: { home: { x: 0, y: 0, z: 0 }, close: { x: 200, y: 0, z: 1.5 } },   // z metres forward; x, y in px that a thing 4 m away shifts
  things: [
    { id: "hey", text: "Subject", x: 540, y: 620, size: 260, z: 2 },                       // y is the base line, z metres from the pose
    { id: "from", text: "From", x: 540, y: 1180, size: 62, z: 9, ink: "accent" },
    { id: "own", text: "own", seen: "close", x: 540, y: 800, size: 300, z: 3, in: 200 },   // laid out as seen from the pose "close"
    { id: "dot", form: disc(40), x: 800, y: 900, z: 5, ink: "accent" },
  ],
  focus: [{ at: 0, on: "hey" }, { at: 90, on: "from", len: 18, curve: "pull" }],  // on: an id, or z: metres
  stop: [{ at: 0, f: 1.4 }, { at: 300, f: 22, len: 24 }],                          // small number = thin plane, 22 = everything sharp
  camera: [{ at: 0, pose: "home" }, { at: 120, pose: "close", len: 30, curve: "hand" }],
  rest_from: 700, bed: [...], sounds: [...],
};
```

## Parts
| Part | What |
|---|---|
| `<FocusFilm film={film} f={f}>` | draws the whole film on one canvas; children lie above |
| thing `text` | one word or lines (`\n`), `align` c l r, `track`, `lead`; letters are real outlines |
| thing `form` | `disc(r)`, `ring(r, w)`, `bar(w, h)`, `box(w, h, r)`, `rule(w, h)`, any SVG path as string |
| `z: [2, 6]` | the letters of one word stand one behind the other, first at 2 m, last at 6 m, and line up only from their pose; focus can run through the word |
| `move: [{ at, len, x, y, z, size, curve }]` | a thing travels; again as seen from its pose |
| `tint: [{ at, len, to }]` | change of colour |
| `in`, `out` | frame a thing begins and ends to exist; the check says when that can be seen |
| `focus` | keys, `curve` "pull" (real focus ring, tiny settle), "hunt" (goes past and comes back), "glide", "cut" ... |
| `stop` | aperture keys |
| `camera` | poses over time: push in, slide with parallax, past a word |
| faces | outlines baked by `tools/face.py` from any open font: no font loading in the browser |

## Tools (same family as motion-ink-line)
`tools/new_reel.py --from focus-pull`, `tools/focus_check.ts` (one sharp plane per rest, nothing half sharp, safe area, reading time, pops, digits; writes `reels/<id>/film.json`), `studio/stills.mjs`, `tools/flow_check.py`, `flow_sound.py`, `flow_render.sh`, `flashes.py`, `voice_lines.py`, `voice_onsets.py`, `face.py`.

## Faces
Film 292 takes Wix Madefor Display. B chooses another one; `geist`, `hanken` and a serif will be baked in, others with one command.

## Film 292 takes (stay clear)
An eye chart as the layout of a letter; looking through the O of "Oh." at a tiny line at the back, and going through it; the aperture closing so that everything can be read at once; warm grey and white, near black, vermilion.
