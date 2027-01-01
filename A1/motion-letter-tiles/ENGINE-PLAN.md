# Engine plan: motion-letter-tiles

**Look.** Square tiles seen straight from above, fine radius (0.09 of the tile), a hair of a gap, one short soft contact shadow that grows only when a tile is lifted. One ground, one tile colour, one ink; the accent tile is another tile colour. Capitals in one strong sans, centred by their real outline. No points, no board, no wood. Small second texts stand as plain letters on the ground, no tile. `tile: "none"` gives only letters on the strict step.

**The world is a grid of cells.** One cell = `look.step` px (156). `[col, row]`, row down, `[0, 0]` is where you say. The camera puts a cell point at screen x 540, y 820.

## Film file, `studio/src/v4/reel<NN>/film.ts`

```ts
export const film: Film = {
  id: "287-hinglish-letter-tiles", frames: 700,
  look: { ground: "#F2EEE4", tile: "#1F3FBF", ink: "#FFFFFF", accent: "#F5C518", accentInk: "#10182E", text: "#1F3FBF", face: "..." , step: 156 },
  set: "ERROR OK !",              // every tile of the film. Ids: the letter, then letter2, letter3: E R R2 O R3 O2 K !   "_" is a blank tile, "_*12" twelve of them
  accent: ["K"],
  events: [
    { at: -8, spell: "ERROR", place: [0, 0], from: "below" },          // tiles not yet there come from that edge (left right above below) 
    { at: 60, spell: "OK", place: [1, 1], rest: "stay" },               // solver: takes the nearest fitting tiles, gives each a way without crossing
    { at: 90, swap: ["O2", "K"] },
    { at: 110, out: ["R", "R2"], to: "right" },                         // off the picture
    { at: 120, lie: ["E"], spots: [[3, 5, 12]] },                        // loose on the ground: col, row, degrees
    { at: 140, move: "OK", by: [0, -1] },                               // whole words or single tiles by cells
    { at: 160, move: "K", to: [0, 1], way: "round" },
    { at: 200, turn: "OK", into: "GO", gap: 2, axis: "x" },              // other letter on the back
    { at: 230, knock: "K", dir: "left" },                               // pushed, the row gives way and stands
    { at: 240, lift: "K", high: 1, until: 260 },  { at: 260, tint: "K", look: "accent" },
  ],
  lines: [{ at: 300, out: 380, text: "your main domain", place: [0, 2], size: 58, align: "l" }],
  camera: [{ at: 0, on: [2, 0.5], zoom: 1.1 }, { at: 120, len: 24, on: [2, 2], zoom: 0.8, curve: "glide" }],
  bed: [...], sounds: [...], rest_from: 600,
};
```
- `spell`: text; "/" next row, " " empty cell, "_" blank tile. `place` = cell of the first letter, `align` "l" "c" "r" for rows of unequal length. `id` names it (default the text). `use: ["O2", "K"]` picks the tiles by hand. `gap` frames between tiles (2), `len` (10), `order` "left" "right" "middle" "near" or a list of ids, `way` "auto" "slide" "hop" "round" "under" "arc", `rest` what happens to tiles of the named word not used: "stay" "drop" "up" "left" "right".
- A group is the name of a word (its tiles at that moment), a tile id, or `"ERROR.1"`, the first letter of the word; or a list of these.
- Curves: `even glide soft hit fall cut`. `hit` speeds up into a contact and gives a knock.
- Contacts make their own sounds from the movement (tile, knock, slide, turn); `quiet: true` on an event mutes them.

## Parts
`<TilesFilm film f />` draws all. `<Tiles film f only />` some. `at(film, "K", f)` where a tile is on screen. `<Tile />` one tile.

## Tools
- `tools/tiles_check.ts`: what stands at every rest, read row by row, against what was meant; tiles that pass through one another; text size, safe area, reading time; who moves at once (limit 5); writes `film.json`.
- `tools/word_pairs.py`: words that share letters (English, Hinglish): anagrams, one tile more or less, one tile swapped, words hidden inside, all words of a set, sentences out of a name.
- `new_reel.py`, `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `voice_lines.py`, `voice_onsets.py`, `flashes.py`, `dropouts.py` as in `motion-ink-line`.

## Taken by film 286
HELLO THERE; the mark tile ! that is pushed out by ?; HELLO? NOT HERE; one tile T that walks round and makes THERE out of HERE; a block that turns over and is the name. Dusty rose, ivory, oxblood. Film 287: choose another signature, face and way to the brand.
