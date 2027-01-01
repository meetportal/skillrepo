import { Film, both, insert, jolt, map, row, spell, without } from "../kits/laid-out";

/** A repair table, twenty seconds: everything, one thing too many, a knock, all swept away, the few things that are needed, a word made of things, a sticker that comes off. */
const T = { first: 0, full: 8, cup: 92, knock: 136, sweep: 186, few: 218, spell: 304, end: 400, fall: 432, peel: 470, last: 600 };
const things = ["pencil", "scissors", "notebook", "tape", "key", "brush", "clip", "button", "coin", "comb", "spool", "leaf", "eraser", "stamp", "matchbox", "pin", "envelope"];
const dots = Array.from({ length: 8 }, (_, i) => `dot${i}`), cards = ["c1", "c2", "c3", "c4", "c5"];
export const film: Film = {
  id: "starter-laid-out",
  frames: T.last,
  rest_from: T.peel + 24,
  look: { ground: "#B9C7D6", ink: "#2A2E45", paper: "#F7F3E8", a: "#B94A33", b: "#E3B23C", c: "#5B7C99", font: "encode", wght: 750 },
  grid: { cell: 100, gap: 20, y: 850 },
  things: {
    title: { word: "Everything", align: "l" }, enough: { word: "Enough", align: "l" }, mended: { word: "Mended", size: [520, 100] },
    pencil: { kind: "pencil", body: "b" }, scissors: { kind: "scissors", body: "a" }, notebook: { kind: "notebook", body: "c" }, tape: { kind: "tape", body: "b", mark: "paper" }, key: { kind: "key", body: "c" }, brush: { kind: "brush", body: "b" },
    clip: { kind: "clip", body: "ink" }, button: { kind: "button", body: "a" }, coin: { kind: "coin", body: "b" }, comb: { kind: "comb", body: "a" }, spool: { kind: "spool", mark: "c" }, leaf: { kind: "leaf", body: "c" }, eraser: { kind: "eraser" }, stamp: { kind: "stamp" },
    matchbox: { kind: "matchbox", body: "b" }, pin: { kind: "pin", body: "a" }, envelope: { kind: "envelope" },
    cup: { kind: "cup", mark: "a" },
    edge: { kind: "bar", size: [110, 2100], body: "ink", over: true },
    ...Object.fromEntries(dots.map((k, i) => [k, { kind: "dot", body: i % 2 ? "c" : "paper" }])),
    ...Object.fromEntries(cards.map((k, i) => [k, { kind: "card", span: [1, 1], body: i % 2 ? "b" : "paper", say: ["a", "s", "n", "e", "w"][i], back: { kind: "card", body: "a" } }])),
    patch: { kind: "sticker", say: "Broken", mark: "a", color: "paper", size: [660, 240], over: true },
  },
  lays: {
    full: map(["TTTTTTT", "pssnnkr", "pssnnkr", "pssttlr", "pbcttlr", "mmmofex", "zziofvv"], { T: "title", p: "pencil", s: "scissors", n: "notebook", t: "tape", k: "key", r: "brush", l: "clip", b: "button", c: "coin", m: "comb", o: "spool", f: "leaf", e: "eraser", x: "stamp", z: "matchbox", i: "pin", v: "envelope" }),
    first: without("full", things.slice(1).filter((k) => k !== "scissors")),
    cup: insert("full", "cup", { col: 1, row: 4 }),
    mess: jolt("cup", [330, 900], { power: 170, turn: 34, keep: ["title"] }),
    few: map(["EEEEE", "kpssc", "kpssc", "bpsso", "xptto", "eatti"], { E: "enough", k: "key", p: "pencil", s: "scissors", b: "button", c: "spool", x: "stamp", e: "eraser", o: "clip", t: "tape", a: "coin", i: "pin" }),
    ok: spell("OK", ["pencil", "key", "brush", "clip", "spool", "leaf", "comb", "button", "coin", "eraser", "stamp", "pin", ...dots], { w: 800, y: 820 }),
    word: row(["mended"], { y: 760 }), label: row(["patch"], { y: 760 }), cards: row(cards, { y: 1010 }),
    end: both("word", "label", "cards"),
  },
  acts: [
    { at: T.first, lay: "first", how: "cut" },
    { at: T.full, lay: "full", order: "near", origin: [300, 700], step: 3 },
    { at: T.cup, lay: "cup", how: "push", from: "left" },
    { at: T.knock, lay: "mess", how: "slide", len: 11, step: 0 },
    { at: T.few, lay: "few", how: "place", step: 5 },
    { at: T.spell, lay: "ok", how: "slide", step: 1, len: 18, out: "up" },
    { at: T.end, lay: "end", how: "stand", but: { mended: "cut", patch: "drop" }, out: "down", step: 2 },
    { at: T.fall, lay: "end", how: "fall", order: "left", step: 4 },
  ],
  moves: [
    { at: T.peel, id: "patch", peel: 1, len: 16, curve: "fall" },
    { at: T.peel + 10, id: "patch", x: -900, y: 900, len: 14, curve: "fall" },
    { at: 540, id: "c5", turn: 1, len: 14, curve: "glide", back: true },
  ],
  sweeps: [{ at: T.sweep, len: 28, dir: "right", tool: "edge" }],
  tune: ["D3", "A3", "F3", "C4"],
  bed: [{ from: 0, to: 190, chord: ["D2", "A2", "F3"], db: -48, fade: 30 }, { from: 214, to: T.last, chord: ["F2", "C3", "A3"], db: -48, fade: 30 }],
  sounds: [{ f: T.knock - 1, s: "thud", note: "D2", db: -14 }],
};
