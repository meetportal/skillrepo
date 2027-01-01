import { Film, Style, bundle, intoStems, peak, stems } from "../kits/stripes";

// A film for a maker of window blinds, 18 s, no voice. Every part of the kit stands in it once.
const font = "encode", wght = 850;
const NAME = "Halflight", brand: Style = { font, wght, wdth: 88, size: 196, track: -0.02 };
const T = { sun: 34, slim: 74, shut: 112, peek: 166, dark: 206, rows: 252, turn: 300, lanes: 352, end: 414 };
const uprights = stems(NAME, brand, 540, 840, "c"), lines = uprights.map((_, i) => `s${i}`), grounds = [...uprights.map((_, i) => `g${i}`), "g" + uprights.length];
const mark = intoStems(uprights, grounds, lines, T.end + 6, 18, 1);
const wide: Record<string, number> = {};
[...grounds.slice(0, -1).flatMap((g, i) => [g, lines[i]!]), grounds[grounds.length - 1]!].forEach((id) => { wide[id] = 1080 / (grounds.length + lines.length); });

export const film: Film = {
  id: "starter-stripes", frames: 540,
  look: { font, wght, wdth: 100, track: -0.025, colors: { slate: "#33424A", sun: "#F0B79A", milk: "#F6F1E6", moss: "#7F9183" }, on: { slate: "milk", sun: "slate", milk: "slate", moss: "milk" } },
  acts: [
    { name: "day", bands: [{ id: "l", color: "slate" }, { id: "light", color: "sun" }, { id: "r", color: "slate" }],
      keys: [{ at: 0, w: { l: 480, light: 120, r: 480 } }, { at: 4, w: { l: 420, light: 240, r: 420 }, len: 16 }, { at: T.sun, w: { light: 1080 }, len: 20 }, { at: T.slim, w: { l: 72, light: 936, r: 72 }, len: 14, stagger: 3 }] },
    { name: "night", bands: [{ id: "all", color: "slate" }], keys: [{ at: 0, w: { all: 1080 } }] },
    { name: "rows", axis: "h", bands: [{ id: "a", color: "slate" }, { id: "b", color: "milk" }, { id: "c", color: "moss" }],
      keys: [{ at: 0, w: { a: 1920 } }, { at: T.rows, w: peak(["a", "b", "c"], "b", 420, 1920), len: 18, stagger: 3 }], turns: [{ at: T.turn, to: 0, len: 26 }] },
    { name: "lanes", bands: [{ id: "floor", color: "milk" }], keys: [{ at: 0, w: { floor: 1080 } }] },
    { name: "name", bands: [...grounds, ...lines].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)) || (a[0] === "g" ? -1 : 1)).map((id) => ({ id, color: id[0] === "g" ? "slate" : "sun", under: "slate" })),
      keys: [{ at: 0, w: wide }, { at: T.end + 6, w: mark.w, len: 18 }], spans: mark.spans },
  ],
  blinds: [{ at: T.shut, to: "night", n: 9, len: 12, stagger: 2 }, { at: T.peek, n: 9, to: "day", len: 9, stagger: 0, peek: 0.55, hold: 8, gap: "sun" }, { at: T.dark, to: "rows", cut: true }, { at: T.lanes, to: "lanes", cut: true }, { at: T.end - 8, to: "name", n: 6, len: 10, stagger: 1, from: "c" }],
  runs: bundle({ id: "ray", act: "lanes", colors: ["slate", "sun", "moss"], w: 130, pts: [[1600, 1500], [540, 1500], [540, -200]], r: 460, stagger: 3, keys: [{ at: T.lanes, head: 0 }, { at: T.lanes, head: 1, len: 30, curve: "brake" }] }),
  sheets: [{ id: "sill", act: "rows", swap: { milk: "slate", slate: "milk" }, keys: [{ at: T.rows + 24, x: 0, y: 1040, w: 0, h: 120 }, { at: T.rows + 24, w: 1080, len: 14 }] }],
  says: [
    { say: "sun", fill: "light", pad: 60, y: 900, size: 330, in: 0, out: T.shut + 40 },
    { say: "Not yet.", x: 90, y: 860, size: 210, in: T.shut + 26, out: T.dark, act: "night" },
    { say: "Better.", on: "b", side: "mid", x: 556, y: 60, size: 220, in: T.rows, out: T.lanes },
    { say: "in lanes", on: "ray1", ride: 900, keys: [{ at: T.lanes + 4, ride: 2150, len: 40, curve: "brake" }], size: 86, in: T.lanes + 4, out: T.end },
    { say: NAME, act: "name", x: 540, y: 840, align: "c", size: brand.size, wdth: brand.wdth, track: brand.track, how: "stems", color: "sun", in: T.end + 18 },
    { say: "Blinds, made to measure.", act: "name", x: 540, y: 960, align: "c", size: 60, wght: 600, track: 0, in: T.end + 34 },
  ],
  marks: [{ kind: "disc", x: 540, y: 1360, r: 0, color: "sun", act: "night", in: T.shut + 40, out: T.dark, keys: [{ at: T.shut + 40, r: 60, len: 12 }] },
    // the last small thing: the sun comes up below the name
    { kind: "disc", x: 540, y: 2000, r: 60, color: "sun", act: "name", in: 500, keys: [{ at: 500, y: 1360, len: 38, curve: "brake" }] }],
  rest_from: T.end + 34,
  bed: [{ from: 0, to: 240, chord: ["D2", "A2", "F#3"], db: -46 }, { from: 230, to: 540, chord: ["G2", "D3", "B3"], db: -46 }],
  sounds: [
    { f: 4, s: "slide", note: "D3", len: 16, db: -22 }, { f: T.sun, s: "slide", note: "A3", len: 20, db: -20 }, { f: T.sun + 18, s: "stop", note: "D3", db: -20 }, { f: T.slim + 13, s: "stop", note: "A3", db: -24 },
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ f: T.shut + 9 + i * 2, s: "slat", note: ["D4", "E4", "F#4", "A4", "B4"][i % 5]!, db: -24, pan: -0.6 + i * 0.15 })),
    { f: T.peek + 6, s: "slat", note: "D4", db: -26 }, { f: T.peek + 24, s: "slat", note: "A3", db: -24 }, { f: T.rows + 16, s: "stop", note: "G3", db: -22 }, { f: T.turn, s: "slide", note: "G3", len: 26, db: -22 },
    { f: T.lanes, s: "run", note: "D3", len: 32, db: -26 }, { f: T.end + 6, s: "slide", note: "D4", len: 16, db: -24 }, { f: T.end + 22, s: "pluck", note: "G4", db: -22 }, { f: T.end + 34, s: "tick", note: "D4", db: -26 },
  ],
};
