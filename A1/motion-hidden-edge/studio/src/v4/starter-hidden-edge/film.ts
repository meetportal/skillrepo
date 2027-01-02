import { Film, chatter, dropIn, duck, each, fit, heave, letters, nearly, peek, rise, rollTo, row, slide, steps } from "../kits/hidden-edge";

/** Starter: a small breakfast place; the edge is the blanket. Every part of the kit once, in 18 seconds. */
const FACE = "epilogue", C = fit("coffee", 900, FACE);
const table = each(row(["toast", "eggs", "jam"], { id: "t", edge: "table", size: 190, face: FACE, centre: true, in: 300, out: 420, set: true }), (i) => [...peek(304 + 4 * i, 0.5), ...chatter(i, 316, 372), ...duck(374 + 2 * i)]);
export const film: Film = {
  id: "starter-hidden-edge", frames: 540,
  look: { ground: "#C9DCE8", ink: "#35190F", signal: "#B3350F", face: FACE },
  edges: [
    { id: "bed", y: 980, moves: [{ at: 264, len: 16, tilt: 15 }, { at: 304, len: 2, tilt: 0 }] },
    { id: "low", y: 1210 },
    { id: "side", x: 70, shows: "right" },                       // things come out of the left side
    { id: "table", y: 1500, moves: [{ at: 300, len: 20, y: 1240 }] },
  ],
  words: [
    // looks out, thinks again
    { id: "morning", say: "morning", size: fit("morning", 900, FACE), tease: true, start: { up: 0.1 }, out: 46, moves: [...peek(1, 0.5), ...duck(34)] },
    // two lines, each with an edge of its own
    { id: "five", say: "five more", edge: "bed", size: fit("five more", 800, FACE), align: "l", x: 90, in: 44, out: 122, moves: [...letters(44, { step: 2 }), ...duck(110)] },
    { id: "minutes", say: "minutes", edge: "low", size: fit("five more", 800, FACE), align: "l", x: 90, in: 52, out: 122, moves: [...rise(58), ...duck(108)] },
    // nearly, and it falls back
    { id: "up", say: "up", size: 560, in: 120, out: 178, tease: true, moves: nearly(120, { top: 0.72 }) },
    // pushed from below; then the edge tilts and both slide off
    { id: "you", say: "you", size: 190, ink: "signal", in: 176, out: 304, on: ["coffee", 22], moves: [...rise(178), ...slide(270, 1500, { len: 28, curve: "slip" })] },
    { id: "coffee", say: "coffee", size: C, in: 190, out: 304, moves: [...heave(196), ...slide(272, 1500, { len: 28, curve: "slip" })] },
    ...table,
    // out of the side
    { id: "until", say: "on the table", edge: "side", y: 800, size: 130, in: 316, out: 384, moves: [...rise(318), { at: 372, len: 7, up: -0.05, curve: "fall" }] },
    // in steps; one letter comes from above, one rolls in
    { id: "name", say: "Oven House", edge: "bed", size: fit("Oven House", 860, FACE), ink: "ink", in: 396, moves: [...steps(398, 3, { every: 9 }), { at: 399, len: 0, part: [0], up: 1, x: -700 }, { at: 399, len: 0, part: [8], up: 1, lift: 1400 }, ...rollTo(418, [0], 0, { len: 40, curve: "soft" }), ...dropIn(462, { part: [8] })] },
    { id: "from", say: "breakfast from six.", edge: "low", size: 84, in: 440, moves: [...rise(444), { at: 445, len: 0, part: ".", up: 1, lift: 1500 }, ...dropIn(508, { part: "." })] },
  ],
  grounds: [{ at: 388, ground: "#F2C230" }],
  rest_from: 464,
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }],
};
