# motion-live-frame: plan of the kit (names are fixed, design against them)

**Idea of the skill.** A flat dark (or light) screen. In it one window, a *pane*. Behind it a world larger than the screen. The film is: what the pane shows, what it cuts off, what shape it takes. A rectangle with exact edges, never rounded, never tilted, never with a shadow or border.

**Look.** One flat colour outside. Inside two or three flat colours, very large type and plain forms, cropped hard. One accent that comes late. Type is set from true outlines, so the dot of an i is a real disc in the world that a pane can look at.

Everything is data: `studio/src/v4/reel<NN>/film.ts` exports `film: Film`; `index.tsx` is `<LiveFilm film={film} f={useCurrentFrame()} />`.

```ts
export const film: Film = {
  id: "303-hinglish-live-frame", frames: 720,
  look: { outside: "#FFFFFF", inside: "#E8604C", ink: "#2E1420", face: "name" },   // face: a file in kits/live-frame/faces, made by tools/make_face.py from any open font
  things: [ ... ],   // what is in the world, back to front
  panes: [ ... ],    // the windows, back to front
  outside: [ ... ],  // words and forms on the screen outside the panes: the narrator
  rest_from: 640, bed: [...], sounds: [...],
};
```

## Thing (world pixels, y down)
`{ id, at?, out?, x, y, ink?, s?, rot?, world?, only?, cut?, move?, many? }` and one of
- `say: "text", size, align?: "l"|"c"|"r", track?, face?, beats?` : `x, y` is the base line; `size` is the height of a capital in px.
- `draw: "<svg path>"` from a form: `disc(r)`, `rect(w, h)`, `letter(w, h)` (envelope, two colours with `ink2`), `hill(w, h)`, `steps(n, w, h)`, `half(r)`, `ring(r, t)`.
- `move: [{ at, len, x?, y?, s?, rot?, ink?, curve? }]`, `many: { nx, ny, dx, dy, lag, grow }` for a crowd, `only: ["pane"]` seen in these panes only, `cut: true` means: meant to rest cropped.
- `enter: "rise" | "drop" | "left" | "right" | "cut"` with `len`; text comes from behind its own line.

## Pane
`{ id, at?, out?, box: [x, y, w, h], view: [wx, wy, zoom], hold?: "pane" | "world", shape?: [...], camera?: [...], push?: [...], ground?, world?, from?, piece? }`
- `box` screen pixels, top left and size. Helpers: `ratio("scope" | "wide" | "academy" | "square" | "portrait" | "door" | "full", { w?, h?, cx?, cy? })`, `slit(y, h)`, `crack(x, w)`.
- `view`: the world point in the middle of the pane and the zoom. `hold: "world"`: the world stands still on the screen and the pane moves over it like a torch; `view` is then the point in the middle of the screen. `hold: "pane"` (default): the world moves with the pane.
- `shape: [{ at, len, box, curve }]` new aspect, place, size. `curve`: `glide soft hand fall even cut slam`.
- `camera: [{ at, len, v: [x, y, zoom] } or { at, len, pan: dx } { tilt: dy } { dolly: zoomfactor } { crane: [dy, zoomfactor] } { to: "thing", zoom }]`.
- `push: [{ at, side: "left"|"right"|"top"|"bottom"|"all", by, len?, back? }]` something presses on an edge from inside; it gives way and comes back by the share `back` (0 stays out, 1 returns).
- Split: `from: "a", piece: [i, n, "rows" | "columns"]` starts as the i-th part of pane a, which ends there; no jump in the picture. Join: `from: ["a", "b"]` starts as the box round both.

## Outside
Same as a thing, but in screen pixels. `inside: "#colour"` draws the same text again where a pane lies over it, in that colour: a word half in the dark, half in the light.

## Tools
`tools/frame_check.ts` (names, values, contrast, words cut at rest, empty panes, reading time; writes `film.json`), `tools/flow_check.py`, `tools/flow_sound.py` (own sounds: `hit braam slam creak yank knock` beside the family ones), `tools/flow_render.sh`, `tools/new_reel.py --from live-frame`, `tools/make_face.py`.

## Taken by the lead's film (302)
Near black, ochre, bone, pale blue. A sunrise that is the dot of an i; an army of letters in letterbox; three stacked panes with one sun rising through them; a thing pulled out of the picture; full screen for the reply. Film B has: the pane as a belly that is fed, `push`, bursting into many pieces, and a light screen outside.
