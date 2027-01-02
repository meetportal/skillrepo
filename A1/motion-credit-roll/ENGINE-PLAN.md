# ENGINE-PLAN, motion-credit-roll

Names below will not change. Values may get better. B: design against this, wait for `ENGINE-READY.md` to build.

## Look
One flat ground, one narrow column of fine type that moves **up at an even speed**, fades at the top and bottom edge. Roles small, in capitals with air, in the accent; names large, in the ink. The comedy is the text and the one moment in which the even speed breaks. Type is drawn as outlines, so slow movement is smooth between pixels. Anything that is not type: a rule, a strike, a change of ground that rides with the column.

## A film is data: `film.ts`
```ts
export const film: Film = {
  id: "339-hinglish-credit-roll", frames: 780,
  look: { ground: "#...", ink: "#...", accent: "#...", face: "caslon", fade: [230, 260] },   // px of fade at the top and the bottom
  rolls: [
    { id: "main", y: 1500,                       // where the first line stands at frame 0
      lines: [ ...Line ],                        // laid out from top to bottom, `gap` px before each
      keys: [                                    // how the roll moves
        { at: 0, v: 6 },                         // px a frame, up. Whole numbers are smoothest. Negative: rolls back
        { at: 120, v: 0, len: 0 },               // dead stop; len = frames it takes to get to the new speed (10)
        { at: 150, to: "gate", y: 820, len: 30, v: 0 },   // the line "gate" stands at y at frame 180, then goes on with v
      ] },
    { id: "scene", ... }                         // a second roll with its own speed, e.g. one that comes down
  ],
  rest_from: 690, bed: [...], sounds: [...],     // as in motion-ink-line
};
```
## Lines (one object each)
| Line | Gives |
|---|---|
| `{ id, text, size }` | a centred line |
| `{ role, name }` | role above the name, centred |
| `{ role, name, set: "hinge" }` | role flush right to the hinge, name flush left from it; `hinge: 400` x of it |
| `{ role, names: [...] }` | one role, several names |
| `{ cast: [[role, name], ...], set }` | a group, even leading |
| `{ crowd: [...], rows, size, widen: [1, 5] }` | names in rows, from a narrow column to wider than the frame |
| `{ rule: 200 }` | a thin line | 
| `{ space: 400 }` | nothing |
| `{ ground, ink, accent }` | from here down the ground is another one; its edge rides with the roll |
Common: `id, gap, size, roleSize, color ("ink" "accent" "dim" or a colour), align, x, track, set_piece: true` (not checked).

## Acts of a line: `do: [{ act, at, len, ... }]`
| Act | What happens |
|---|---|
| `stay` `{ y, until }` | the line stops when it reaches y, the others roll on; from `until` it goes with the roll again |
| `gate` `{ until }` | with `stay`: what comes after it cannot pass and is **pressed flat** against it |
| `strike` | a line goes through the name |
| `late` `{ text, side }` | the late change: another name is set over, under or in the place of the old one |
| `drop` `{ part }` | some letters fall out of a word and it closes up |
| `empty`/`fill` `{ from }` | the name's place is a rule and waits; the name comes from "top" "bottom" "left" "right" |
| `leave` `{ x, y, rot }` | a name leaves its line |
| `aside` `{ x, align }` | the line steps to another place, the way is free |
| `swap` | role and name change sides |
| `nod` `{ times }` | it dips and comes back |
| `grow` `{ s }`, `show`, `hide`, `tint` `{ color }` | |

Tools: `new_reel.py`, `credit_check.ts` (names, values, reading time at the speed, whole pixels, safe area, digits; writes `film.json`), `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `flashes.py`, `voice_lines.py`, `voice_onsets.py`, `type_cuts.py` (new faces).

## Film A (338), so that you stay clear of it
Opens with "The End" and then rolls the cast; signature: the gatekeeper's line stands still and the crowd is **pressed flat under it**; the location is changed late; the gatekeeper loses two letters; after the credits one line comes **down**; closes with "Start free" in the place of "The End". Centred, serif Libre Caslon Condensed, bordeaux. **B: please do not use `gate` as your signature, no "The End" at the start**; a sans face, hinged column, the very long brothers line and another break of speed are yours.
