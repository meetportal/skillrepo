import { Film } from "../kits/letter-tiles";

/** A tea room, eighteen seconds. Late is made into tea, and the L that fell out comes home at the end; steam and mates are the same five letters. Every part of the kit once. */
const T = { late: -6, lost: 44, tea: 74, steam: 128, mates: 190, wall: 262, gate: 300, name: 372, home: 462, end: 560 };
export const film: Film = {
  id: "starter-letter-tiles",
  frames: T.end,
  look: { ground: "#B9CDBE", tile: "#FBF6E9", ink: "#26352D", accent: "#D9622B", accentInk: "#FFF6E6", text: "#26352D", face: "funnel", step: 180 },
  set: "LATE SM _*9",
  accent: ["L"],
  events: [
    { at: T.late, spell: "LATE", place: [0, 0], from: "below", gap: 4, len: 14 },
    { at: T.lost, lie: "L", spots: [[3, 4, 14]], curve: "fall", len: 16 },
    { at: T.tea, spell: "TEA", place: [0.5, 0], gap: 4 },
    { at: T.steam, spell: "STEAM", place: [-0.5, 0], from: "right", gap: 3 },
    { at: T.mates, spell: "MATES", place: [-0.5, 0], gap: 5 },
    { at: T.mates + 46, knock: "S", dir: "left" },
    { at: T.wall - 30, tint: "S", look: "accent" }, { at: T.wall - 14, tint: "S", look: "tile" },
    { at: T.wall, move: "MATES", by: [0, -1] },
    { at: T.wall + 4, spell: "_ _ _/_ _ _", place: [-0.5, 1], from: "below", id: "wall", gap: 1 },
    { at: T.gate, spell: "_____", place: [-0.5, 1], from: "left", id: "table", use: ["_", "_2", "_3"], rest: "below", gap: 2 },
    { at: T.name, turn: "MATES", into: "_EAF_", gap: 3, axis: "x", id: "name" },
    { at: T.name + 30, out: "table", to: "right", gap: 2 },
    { at: T.name + 40, out: "name.5", to: "right" },
    { at: T.name + 46, out: "name.1", to: "left" },
    { at: T.name + 66, lift: "name.2", until: T.name + 74 },
    { at: T.home, spell: "LEAF", place: [-0.5, -1], curve: "hit", len: 18, way: "slide" },
    ],
  lines: [
    { at: T.tea + 22, out: T.steam + 2, text: "is never too late", place: [1.5, 1], align: "c", size: 62 },
    { at: T.home + 24, text: "a tea room", place: [1, 0], align: "c", size: 62, how: "rise" },
  ],
  camera: [
    { at: 0, on: [1.5, 0], zoom: 1.2 },
    { at: T.steam - 4, on: [1.5, 0], zoom: 1, len: 24 },
    { at: T.name + 26, on: [1, -0.5], zoom: 1.2, len: 30 },
    { at: T.home + 20, on: [1, -0.5], zoom: 1.24, len: 78, curve: "even" },
  ],
  reads: ["LATE", "TEA", "STEAM", "MATES", "LEAF"],
  rest_from: T.home + 18,
  key: ["D4", "F#4", "A4", "B4", "D5"],
  bed: [{ from: 0, to: 300, chord: ["D3", "A3", "F#4"], db: -42, fade: 30 }, { from: 280, to: 560, chord: ["G2", "D3", "B3"], db: -42, fade: 30 }],
  sounds: [{ f: T.home + 18, s: "pluck", note: "D4", db: -24 }],
};
