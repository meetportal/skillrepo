# motion-soft-orb: plan of the kit

For the second film maker: design against this. Names stay as they are here; parts may be added.

**Look.** One body of light, two or three colours that turn inside it (points of colour on a slowly turning ball, mixed in OKLab, so no mud), its light falls on a flat rich ground and on the type. Large, often cropped by the frame, exact edge that can go to mist. Crisp type from outlines. Everything is drawn into one canvas in linear light and dithered. No highlight spot, no glass, no waves inside, no face: it must not look like a voice assistant. **It acts**: it beats, swells, sags under a load, leans, trembles, goes dull, divides, joins, jumps.

Kit: `studio/src/v4/kits/soft-orb/`. A film is one data file, `film.ts`, drawn by `<OrbFilm film={film} f={f} />`. Picture 1080 x 1920, px, y down, frames at 30 a second.

```ts
export const film: Film = {
  id: "324-english-soft-orb", frames: 840, rest_from: 750, face: "gabarito",
  ground: [{ at: 0, color: "#3B2018", type: "#FFEBD8" }, { at: 300, color: "#F4B58C", type: "#3B2018", how: "ring", of: "main", len: 30 }],   // how: "fade" | "ring" | "cut"
  orbs: [{ name: "main", colors: ["#FFE0A8", "#F58E6E", "#D9577A"], ash: "#6B4A40",           // core, body, rim; ash: what it is when it is dull
    keys: [{ at: 0, x: 540, y: 900, r: 330, mood: "calm" }, { at: 200, mood: "strained", len: 30 }, { at: 260, x: 300, r: 200, curve: "glide", len: 24 }],
    pulse: [{ from: 0, to: 200, every: 34, kind: "heart", amount: 0.05 }, { from: 200, to: 320, every: [30, 11], loose: 0.3 }] }],
  rings: [{ of: "main", at: 40, n: 3, every: 34, reach: 900 }],
  words: [{ say: "Healthy.", in: 40, out: 90, x: 90, y: 600, size: 210, align: "l" }],
  piles: [{ on: "main", say: "cold email", at: [200, 218, 232], size: 120, off: 400 }],
  bed: [], sounds: [], grounds: [["brown", 0]],
};
```

**Orb key** (name only what changes): `x y r`; `edge` 0 exact to 1 mist; `flow` turns of the colours in a second; `tension` 0 to 1 the outline trembles and bulges; `power` 0 to 1.3 how bright and how far its light falls; `dull` 0 to 1 towards `ash`; `squash` -0.4 tall to 0.75 flat (volume kept; `foot: true` on the orb keeps its lowest point where it is); `lean` degrees; `veil` 0 to 1 a shadow that goes over it from `veilDir`; `throw` how much light reaches the ground; `mood`, `len`, `curve`.
**Moods** (sets of the above): `calm listen glad hurried strained tired out asleep`.
**Pulse**: `kind` "heart" (two strokes), "beat", "breath", "voice" (level from `level`, an array made by `tools/voice_level.py`); `every` a number or `[from, to]` for a rhythm that speeds up or slows down; `loose` 0 to 1 irregular; `skip: [n]` beats that do not come. `beatsOf(film, "main")` gives the frames, for cuts and sounds.
**Groups**: orbs with the same `group` melt into one body when near (`stick` px) and divide like drops. Others lie over each other in the order of the list.
**Rings**: soft rings that leave the orb over the ground. **ground how: "ring"**: the next ground colour spreads from the orb.
**Words**: `as` "plain" | "lit" (only as bright as the light that reaches it); `onOrb` colour of the parts of letters that lie over the body, cut exactly at its edge; `behind: true` the body covers it; `how` "focus" | "rise" | "out" (comes out of the orb) | "cut" | "land"; `go` "fade" | "in" (drawn into the orb) | "drop" | "cut"; `ride: "main"` goes with the orb; `round: { of, gap, from }` set on a circle round the orb; `moves`.
**Piles**: words that land on the orb one after another and press it flat; `off` lifts them.
**Satellites**: an orb with `orbit: { of, a, b, period, tilt }`.
**Helpers**: `stopOf`, `dotOf`, `holeOf` (the orb as full stop, dot of an i, inside of an o), `fill(film)` radius that covers the frame, `edgeOf(film, name, f, angle)`.
**Check** `tools/orb_check.ts`: contrast of the type against what is really behind it, reading time, safe area, words on each other, strobing from pulses, speed, names and values, a still end; writes `reels/<id>/film.json`. `tools/band_check.py` steps and blotches in the compressed copy, `tools/color_check.py` colours of the small copy against the render.

The lead's film: brown ground, "cold email" piled on the orb until it is flat, taken off again. Do not use the pile as your main moment.
