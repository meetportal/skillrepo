# Engine plan: motion-one-control

Films B and C can design against this now. Names below stay. `ENGINE-READY.md` follows with commands.

## Look
- One control near the middle of the frame (centre about y 820), alone on a plain ground. It fills 60 to 85 percent of the width, or far more when we go near.
- The words live **in** the control. No headline, no cursor, no finger, no second object that is not split off from the control.
- Material: continuous corner curve, top inner light, one hairline, a tight contact shadow and a wide faint one. Wells (tracks, fields) are cut in, knobs stand out. No gloss, no glass, no glow.
- One live colour. It is only on what is true, active or pressed. Everything else: ground, body, ink.
- Reserved by film A: celadon ground, ivory body, green-black ink, orange live colour; typeface Onest; devices: very close camera into the address, wheel-free caret insert in the domain, tiny pill that comes back.
- Suggested, so that nobody meets: **B** a dark aubergine or tobacco body on a butter or sand ground, typeface Figtree. **C** a dark ground (ink blue, not black) with a pale body and one acid or mint live colour, typeface Schibsted Grotesk. Change freely, but not into A.

## Film file
`studio/src/v4/reel<NN>/film.ts` is data. The picture, the check and the sound all read it.

```ts
import { Film } from "../kits/one-control/film";
export const film: Film = {
  id: "250-english-one-control", frames: 600, rest_from: 510,
  face: "figtree",
  look: { ground: "#..", body: "#..", ink: "#..", live: "#..", on: "#.." /* ink on live */ },
  // the form: each key is a state; the move starts at `at`
  forms: [
    { at: 0,  x: 540, y: 820, w: 620, h: 190, r: 95 },
    { at: 60, w: 190, len: 18 },                       // what is not named stays as it was
    { at: 90, w: 860, h: 520, r: 72, fill: "body" },   // fill: "body" | "live" | "ink" | any colour
  ],
  // the words in it, placed from the centre of the form
  says: [
    { say: "Send all", in: 0, out: 58, size: 96, wght: 600 },
    { say: "Not yet.", in: 100, out: 150, size: 110, dx: 0, dy: -40, last: 112 },
  ],
  presses: [ { at: 56, hold: 3 } ],
  lens: [ { at: 0, v: [540, 820, 1] }, { at: 200, v: [700, 820, 3], len: 26 } ],
  grounds: [["butter", 0]],
  bed: [], sounds: [],                                 // as in tools/flow_sound.py
};
```

## Parts (`studio/src/v4/kits/one-control/index.tsx`)
All take `f` (frame) and draw SVG inside `Scene`.

| Part | Props | Does |
|---|---|---|
| `Scene` | `f film children` | ground, camera from `film.lens`, everything inside |
| `Control` | `f film children(form)` | the one form with material, press depth, and its `says`; `children` get the form of this frame |
| `Body` | `form look kind="raised"\|"well"\|"flat" fill depth` | one surface; also for knobs, tiles, buttons |
| `Says` | `f says form look` | words that leave before the form moves and arrive as it lands |
| `Pair` | `f a b k` | two forms joined by a neck: split and merge in one outline |
| `Toggle` | `f x y w h at[] ` | switch; knob stretches while it travels |
| `Slider` | `f x y w v` | track, fill, knob; `v` 0 to 1 |
| `Wheel` | `f x y w row items stops` | values roll past, neighbours fade and flatten, soft stop |
| `Ring` | `x y r v w` | ring that fills |
| `Typed` | `f text at x y style` | caret, human timing; `keysOf()` gives the frames for the sound |
| `Sign` | `f x y size states` | one pen sign that changes: tick, cross, arrow, chevron, plus, minus, bang, dots, pause |
| `Outline` | `form from to w color` | line of light that runs round the form, once in a film |
| `Dots` | `f x y mode="typing"\|"steps"` | three dots typing, or a row that fills one by one |

Curves (`ease.ts`): `move` form changes (18 frames, 2 percent over), `pressed` (3 down, hold, 8 up), `roll` wheel, `knob` switch; plus all of gradient-flow (`soft glide leave hand land mix lin`).

## Check
`bun tools/control_check.ts src/v4/reel<NN>/film.ts` measures every frame: words inside the form with air, two contents at once, size on screen, contrast, reading time, forms that never rest; and writes `reels/<id>/film.json` for `flow_check.py` and `flow_sound.py`.
