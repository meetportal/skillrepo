# Engine plan: motion-turning-tiles

**One rule.** A film is a strict grid of square tiles. Nothing ever leaves its place. A tile *turns* (quarter steps, in the plane) or is *turned over* (its back has another drawing). Words in type stand on flat tiles of the same grid and arrive by being turned over too. Something may *run* along the way that the tiles make; it stops by itself where the way is blocked and goes on when a tile opens it.

## Look
- Flat colours, two to four. A tile = `paper` (its square) + `ink` (its mark). Behind every board lies a `bed`: that is what shows in the wedges while a square turns, and it is a chosen colour (default: the ink), never a gap.
- Marks: one round tube (width 0.3 of the tile by default, 0.42 to 0.5 for letters), or flat forms (quarter discs, triangles, half bars).
- Big: 2 to 5 tiles over the width for scenes, 9 to 12 for letters and patterns. Whole pixel tile sizes.
- A turn: 10 to 14 frames with weight (small draw back, quick, 4 percent over, rest). Waves: same len, 1 to 3 frames from tile to tile.

## Tiles (token = kind + quarter turns clockwise + colours), e.g. `bend1`, `bar0:tomato/cream` = ink/paper
Edges are N E S W. At turn 0:
| kind | connects | |
|---|---|---|
| `flat` | nothing | plain paper (`.`) |
| `bar` | N-S | |
| `bend` | N-E | round corner |
| `corner` | N-E | square corner |
| `twin` | N-E and S-W | two bends, every turn is a pattern |
| `tee` | N, E, S | `fork`: bends N-E and E-S |
| `cross` | all | `over`: N-S passes above E-W |
| `end` | N | stops in the middle, flat; `dot` a disc |
| `quarter` | form | quarter disc, corner at bottom left |
| `tri` `half` `ring` `solid` | form | triangle, half tile, fat quarter ring, full square |

## Film file: `studio/src/v4/reelNNN/film.ts` (plain data)
```ts
export const film: Film = {
  id: "291-hinglish-turning-tiles", frames: 780, face: "funnel",          // faces: "parkinsans" (film 290), "funnel"; addFace for others
  palette: { sand: "#..", night: "#.." }, ground: "sand",                 // ground: frame behind the boards
  boards: [{
    id: "town", cols: 6, rows: 11, size: 180, x: 0, y: -30,               // px of the left top corner
    ink: "night", paper: "sand", bed: "night", width: 0.36,
    tiles: grid(6, 11, "flat", [path([[2, 9, "S"], [2, 4], [5, 4, "E"]]), put(0, 0, "twin1")]),   // later entries win
    does: [
      { at: 20, do: "turn", cells: [[2, 6]], by: 1, len: 12 },            // by: quarters, minus is the other way
      { at: 60, do: "solve", goal: word("JAM", 0, 3), order: "diagonal", step: 2 },   // finds the turns; cells that need another kind are turned over
      { at: 90, do: "over", cells: [[3, 3]], to: "bend1:night/sand", axis: "x" },
      { at: 120, do: "refuse", cells: [[2, 6]] },                         // leans, falls back
      { at: 140, do: "ratchet", cells: [[2, 6]], by: 1, beats: [140, 150, 158] },     // a quarter in small clicks
      { at: 170, do: "mess", cells: "all", seed: 4 },                     // every tile a random quarter
      { at: 200, do: "swap", to: "fine", order: "ring", from: [2, 4] },   // turned over, the back is the board `fine` (finer or coarser)
    ],
  }],
  runs: [{ id: "mail", board: "town", from: [2, 9, "S"], at: 10, speed: 16, r: 30, fill: "sand" }],   // waits at a shut tile; `trail: "tomato"` colours the tube behind it
  words: [{ text: "Jam.", board: "town", cell: [0, 1, 4, 2], size: 300, fill: "night", at: 64, out: 150, in: "over" }],   // cell: col, row, cols, rows it stands on
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 100, v: [540, 700, 2], len: 24, curve: "hand" }],   // world point in the middle, zoom
  rest_from: 690, bed: [...], sounds: [...],                              // as in motion-ink-line; turns make their own sounds unless `sound: false`
};
```
Orders: `list left right up down diagonal ring spiral path reading random`. Cells: list, `"all"`, `rect(c, r, w, h)`.
Helpers: `grid put path word ring wave checks scatter rect`, `turnsNeeded(a, b)`. Letters: A to Z and `.` , two tiles wide (I and `.` one; M W T three), three high or taller.
Component: `<Tiles film={film} f={frame} />`. Starter `starter-turning-tiles`, gallery `kits/turning-tiles/gallery.ts`.
Check: `bun ../tools/tile_check.ts src/v4/reelNNN/film.ts`: names, dead ends in letters, text reading time, safe area, digits, zoom below whole pixels, how long the runner waits and where; prints the frame of each passage and writes `reels/<id>/film.json`.

## Film 290 takes (stay clear)
One closed loop of six tiles; a dot that waits before the last tile, which turns by itself; camera draws back and the loop is the O of an address made of tiles. A covered tile the dot goes under. Cream, tomato, ink, pale blue. Parkinsans.
