import type { Film } from "../kits/credit-roll/film";

/** The Loaf, twenty seconds: every part of the kit once. All frames stand in T. */
const T = { salt: 92, crowd: 190, slam: 236, ready: 300, open: 344, butter: 452, end: 600 };
export const film: Film = {
  id: "starter-credit-roll",
  frames: T.end,
  look: { ground: "#EADFCB", ink: "#3A1F2B", accent: "#A4481F", face: "ibarra", fade: [210, 250], size: 112, roleSize: 50, gap: 120 },
  rolls: [
    {
      id: "main", y: 760,
      lines: [
        { id: "title", text: "The\nLoaf", fit: 620, lead: 0.86, set_piece: true },
        { id: "cast", cast: [["Flour", "itself"], ["Water", "a cup"]], set: "hinge", hinge: 440, gap: 420 },
        { id: "salt", role: "Salt", name: "a spoonful", do: [{ act: "strike", at: T.salt }, { act: "late", at: T.salt + 8, text: "a pinch", slope: "italic" }] },
        { id: "yeast", role: "The Yeast", name: "is not ready", size: 150, gap: 260, do: [{ act: "gate", at: 0, y: 560, until: T.open, press: 0.2 }, { act: "drop", at: T.ready, part: "not " }, { act: "nod", at: T.ready + 34 }] },
        { id: "crowd", crowd: ["Hunger", "Aunts", "More Aunts", "The Neighbours", "A Dog", "Guests"], rows: 16, size: 76, widen: [420, 2300], gap: 130 },
        { ground: "#A4481F", ink: "#F6EBD6", accent: "#F3C37A", gap: 300 },
        { id: "intro", role: "And introducing", empty: 420, size: 190, gap: 520, do: [{ act: "fill", at: T.butter, text: "Butter", from: "top", len: 34 }] },
        { id: "sub", text: "warm, by nine", size: 84, slope: "italic", gap: 90, do: [{ act: "show", at: T.butter + 46 }] },
      ],
      keys: [
        { at: 0, v: 8 },
        { at: T.crowd, v: 34, len: 24 },
        { at: T.slam, v: 0, len: 0, give: 14 },
        { at: T.open, to: "intro", y: 800, len: 96 },
      ],
    },
  ],
  ticks: [{ roll: "main", y: 1500, s: "tick", notes: ["D4", "A4"], db: -36, to: T.slam }],
  rest_from: T.butter + 58,
  bed: [{ from: 0, to: T.slam, chord: ["D3", "A3", "F4"], db: -42, fade: 30, fall: 4 }, { from: T.open, to: T.end, chord: ["A#2", "F3", "D4"], db: -42, fade: 40 }],
  sounds: [
    { f: T.salt, s: "drag", len: 9, db: -26 }, { f: T.slam, s: "deep", note: "D2", db: -12 }, { f: T.slam, s: "stamp", note: "D3", db: -18 },
    { f: T.ready, s: "pop", note: "A3", db: -24 }, { f: T.ready + 24, s: "tap", note: "D4", db: -24 }, { f: T.butter + 28, s: "land", note: "D3", db: -20 }, { f: T.butter + 29, s: "pluck", note: "F4", db: -24 },
  ],
};
