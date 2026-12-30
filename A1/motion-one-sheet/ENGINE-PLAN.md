# motion-one-sheet: engine plan (design against this; names are fixed)

**Model.** One polygon in sheet pixels (x right, y down, 0,0 = top left of the sheet). A *form* is a list of folds, in the order a hand would make them. The kit cuts the polygon along every fold line once; a frame only turns those panels about their creases. So area and edges are conserved by construction, type is vector and foreshortens with its panel. Weak perspective, flat tones, tone from the angle.

## Look
Paper (one tone), back (one colour), ground (one flat strong colour), ink, optional spot for stamps. Panels differ by one flat tone, hairline creases stay for ever, one soft shadow that follows height. Faces: `besley` (lead film), `literata` (for film B), `aleo` (starter). No texture.

## Film file `studio/src/v4/reel<NN>/film.ts`
```ts
export const film: Film = {
  id, frames, look: { ground, paper, back, ink, spot, font },
  sheet: { w: 820, h: 1180 },              // or { outline: [[x,y],..] }, see ticket(), rounded()
  forms: { card: [
    { name: "low", line: [[0, 787], [820, 787]], side: [410, 1000], dir: "over" },   // side = a point on the part that moves
    { name: "top", line: [[0, 393], [820, 393]], side: [410, 100], dir: "over" } ],   // dir over = towards us, under = behind
    plane: plane(820, 1180), letter: letter(820, 1180) },   // ready made forms
  acts: [{ at: 0, form: "card" }, { at: 400, form: "letter" }],   // change form only while the sheet is flat
  moves: [{ at: 0, fold: "low", to: 1, curve: "cut" }, { at: 30, fold: "top", to: 0, len: 16 }],  // to 1 closed, 0 open, .5 upright
  poses: [{ at: 0, x: 540, y: 820, on: [410, 590], rot: 0, s: 1, lift: 0, tip: 0, turn: 0, len: 18, curve: "glide" }], // `on` = the sheet point that sits at x, y; turn = flip about the upright axis, tip = about the level one (degrees)
  says: [{ say: "Please", x: 410, y: 200, size: 150, side: "front", align: "c", in: 0, out: 900, how: "print" }], // sheet pixels; side back is written as read from the back
  marks: [{ kind: "rule" | "box" | "ring" | "disc" | "path", ... }],     // printed shapes, same sides
  rest_from, grounds, bed, sounds }                                    // as in motion-one-control
```
Lines of later folds are given on the folded sheet, as you would see it lying there (first folds done).

## Parts (`studio/src/v4/kits/one-sheet`)
| Part | Props | What |
|---|---|---|
| `Scene` | `film f lens? children` | ground, camera |
| `Sheet` | `film f name? pose? between?` | the sheet with everything printed on it; `between` puts another sheet into the pocket of an envelope |
| `Stamp` | `film f at x y w h r?` | plain block that falls (5), rests (6), lifts (6); its print is a say or mark with `how: "stamp", in: at` |
| `Type` | as in the other kits | loose text on the ground (brand end only) |
Forms: `card(w,h,n)` leaflet, `zigzag(w,h,n)`, `gate(w,h)`, `quarter(w,h)`, `letter(w,h)` rectangle that closes to a sealed envelope, `envelope(side)` four corners in, `plane(w,h)`, `page(w,h)` turn with a bend (`bend: 40` on any fold).
Sheets: `ticket(w,h,{notch})`, `rounded(w,h,r)`, `cut(outline, line, {holes})` gives the two halves with a matching perforated edge; `tearOff(f, at, ..)` their motion; `flight(points, f, at, len)` a pose along a curve.
Motion: `lift fall crease glide settle` curves; crease springs back 3 percent.
Check: `tools/sheet_check.ts` (edges joined, order legal, every word really visible long enough, not across a crease, size, safe area, contrast, contact sounds).
