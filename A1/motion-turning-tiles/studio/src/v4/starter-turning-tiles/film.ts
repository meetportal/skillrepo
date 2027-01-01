import { field, Film, grid, path, pattern, put, rect, scatter, word } from "../kits/turning-tiles/data";

/** Twelve seconds about tea: shows every part of the kit once. Change palette, face and words first. */
const way = path([[1, 9, "S"], [1, 4], [4, 4], [4, 6]]);
export const film: Film = {
  id: "starter-turning-tiles",
  frames: 360,
  face: "funnel",
  palette: { milk: "#F4EEDF", leaf: "#1F4A46", amber: "#E39A2D", mist: "#CFDDD3" },
  ground: "milk",
  boards: [
    {
      // a way that is wrong in two places
      id: "way", cols: 6, rows: 11, size: 180, x: 0, y: -30, ink: "leaf", paper: "milk", width: 0.36, until: 176,
      tiles: grid(6, 11, ".", [way, put(1, 7, "bar1"), put(1, 4, "bend0:leaf/mist")]),
      does: [
        { at: 24, do: "refuse", cells: [[1, 7]] },
        { at: 46, do: "turn", cells: [[1, 7]] },
        { at: 76, do: "ratchet", cells: [[1, 4]], beats: [76, 86, 94] },
        { at: 150, do: "swap", to: "fine", order: "diagonal", step: 1.5 },
      ],
    },
    {
      // the same field in tiles half as big: a wrong word comes right
      id: "fine", cols: 12, rows: 22, size: 90, x: 0, y: -30, ink: "leaf", paper: "milk", width: 0.5, from: 150,
      tiles: grid(12, 22, ".", [scatter(word("TEA", 2, 6, { rows: 5 }), 3), pattern(0, 16, 12, 6, "quarter", "same", (c, r) => ((c + r) % 2 ? "amber/mist" : "leaf/milk"))]),
      does: [
        { at: 186, do: "solve", goal: word("TEA", 2, 6, { rows: 5 }), order: "left", step: 2 },
        { at: 222, do: "solve", goal: pattern(0, 16, 12, 6, "quarter", "domes"), order: "left", step: 1.5, loose: true },
        { at: 268, do: "turn", cells: rect(0, 18, 12, 2).filter(([c, r]) => c % 2 === 0 && r === 18), block: 2, order: "left", step: 2 },
        { at: 316, do: "over", cells: field(0, 16, 12, 6, ".").map(([c, r]) => [c, r]), to: ".:leaf/mist", order: "up", step: 4 },
      ],
    },
  ],
  runs: [{ id: "drop", board: "way", from: [1, 9, "S"], at: -6, speed: 17, r: 22, fill: "amber", trail: "amber", until: 176 }],
  words: [
    { text: "Wait.", board: "way", cell: [2, 7, 4, 1], size: 200, fill: "leaf", at: 30, out: 84 },
    { text: "Then pour.", board: "way", cell: [2, 2, 4, 1], size: 120, fill: "leaf", at: [88, 96], out: 144, valign: "b" },
    { text: "Four minutes.", board: "fine", cell: [2, 11, 9, 2], size: 100, fill: "leaf", at: 223, in: "turn" },
  ],
  camera: [{ at: 0, v: [540, 1120, 1] }, { at: 72, v: [540, 960, 1], len: 30 }],
  rest_from: 238,
  scale: ["D3", "F3", "A3", "C4"],
  bed: [{ from: 0, to: 360, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }],
  sounds: [{ f: 234, s: "pluck", note: "D4", db: -24 }],
};
