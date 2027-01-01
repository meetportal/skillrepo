import { Film, grid, layout, scatter, word, type Put, type Words } from "../kits/turning-tiles/data";

/** The last tile fills itself. Word starts from the waveform, in frames. */
const T = { email: 44, one: 78, tile: 88, time: 108, domain: 138, not: 189, company: 208, warm: 238, few: 267, more: 303, checks: 349, nobody: 363, sees: 379, put: 415, together: 429, last: 474, replies: 549, brand: 596, every: 629, start: 683, address: 716 };

const Y = 5; // row of MAIL
const ADDRESS: Put[] = [...word("MAIL", 4, Y), ...word("INFRA", 4, Y + 3), ...word(".C", 4, Y + 6)].filter(([, , t]) => t !== ".");
const wrong = new Map(scatter(ADDRESS, 4).map(([c, r, t]) => [`${c},${r}`, t]));
const name = (c: number, r: number) => { const t = wrong.get(`${c},${r}`)!; return typeof t === "string" ? t : `${t.kind}${t.turn}`; };
/** the places of the camera: middle of the picture and zoom */
const A: Cam = [405, 950, 6], A2: Cam = [390, 946.7, 7.2], B: Cam = [450, 950, 6], C: Cam = [495, 950, 6], D: Cam = [450, 952, 3.5], E: Cam = [540, 965, 1.04];
type Cam = [number, number, number];
/** The last line is as wide as the address. Its last word stands on a tile of its own: middle of the word in px of the world, on the height of its small letters. */
const PAY = { left: 143, base: 1280, size: 70.4, type: { size: 70.4, wght: 700, track: -0.03, font: "parkinsans" } };
const all = layout("Pay only when it works.", PAY.type).glyphs, w = all.find((g) => g.i === 17)!, s = all.find((g) => g.i === 21)!, stop = all[all.length - 1]!;
const WORKS: [number, number] = [
  E[0] + (PAY.left - all[0]!.x0 + (w.x0 + stop.x1) / 2 - 540) / E[2],
  E[1] + (PAY.base - layout("x", PAY.type).xh / 2 - 960) / E[2],
];
/** a line of type on plain tiles, given as the picture shows it at that camera: left edge (or middle), top of the capitals, size in px */
const line = ([cx, cy, z]: Cam, text: string, x: number, top: number, size: number, at: Words["at"], out: number, more: Partial<Words> = {}): Words => {
  const wx = cx + (x - 540) / z, wy = cy + (top - 960) / z, mid = more.align === "c";
  return { text, board: "main", cell: [0, 0, 18, 26], size: size / z, fill: "ink", at, out, valign: "t", pad: 0, track: -0.03, dx: wx - (mid ? 585 : -225), dy: wy + 60, ...more };
};

export const film: Film = {
  id: "290-english-turning-tiles",
  frames: 840,
  face: "parkinsans",
  palette: { cream: "#F6EEDD", tomato: "#E5492F", ink: "#1A2547", pale: "#B9D6E2" },
  ground: "cream",
  boards: [{
    id: "main", cols: 18, rows: 26, size: 90, x: -225, y: -60, ink: "ink", paper: "cream", bed: "cream", width: 0.48,
    tiles: grid(18, 26, ".", [[
      // a loop that lies: three tiles wide, two high, every tile but one the wrong way round
      [6, 12, "bend3:ink/pale"], [6, 11, "end3:cream/ink"], [7, 11, "bar0:ink/pale"], [8, 11, "bend2:ink/pale!"], [8, 12, "bend3:ink/pale"], [7, 12, "bar0:ink/pale"],
    ]]),
    does: [
      { at: 10, do: "turn", cells: [[6, 12]], len: 14 },
      // the company's domain: dark, and a dead end whichever way it lies
      { at: 42, do: "turn", cells: [[6, 11]], len: 14 },
      { at: T.tile - 2, do: "turn", cells: [[6, 11]], by: 2, len: 17 },
      { at: 152, do: "refuse", cells: [[6, 11]], lean: 13, tries: 2, len: 26 },
      { at: T.not - 2, do: "over", cells: [[6, 11]], to: "bend1:ink/pale", len: 18, ease: "slow" },
      { at: 0, do: "ratchet", cells: [[7, 11]], beats: [T.few - 2, 275, 284, 296, 306, 316], grow: true },
      { at: 358, do: "refuse", cells: [[8, 11]], lean: 2.5, tries: 3, len: 33 },
      { at: T.together - 2, do: "over", cells: [[8, 11]], to: "bend2:ink/pale", len: 14 },
      // nobody pushes this one
      { at: T.last, do: "turn", cells: [[7, 12]], ease: "slow", len: 32, tuck: 0, sound: false },
      // the whole loop is itself a tile, and it lay on its side
      { at: 605, do: "turn", cells: [[6, 11]], block: 3, len: 17, tuck: 0 },
      // it lands among the letters: those outside its field are there already
      { at: 608, do: "over", cells: ADDRESS.filter((q) => !(q[0] > 5 && q[1] > 10)).map(([c, r]) => [c, r]), to: name, order: "down", step: 1.6, len: 9 },
      { at: 623, do: "over", cells: ADDRESS.filter((q) => q[0] > 5 && q[1] > 10).map(([c, r]) => [c, r]), to: name, len: 9 },
      { at: 645, do: "solve", goal: ADDRESS, order: "ring", from: [7, 12], step: 2.6, len: 13, loose: true },
    ],
  }, {
    // one tile under the last word of all, upside down until the end
    id: "last", cols: 1, rows: 1, size: 100, x: WORKS[0] - 50, y: WORKS[1] - 50, ink: "ink", paper: "cream", bed: "cream", from: 700, tiles: grid(1, 1, "."),
    does: [{ at: 768, do: "turn", cells: [[0, 0]], by: 2, ease: "slow", len: 30, tuck: 0, sound: false }],
  }],
  runs: [{
    id: "mail", board: "main", from: [6, 12, "N"], at: -4, start: 0.1, r: 15, fill: "tomato",
    speed: [[-4, 6], [322, 5], [338, 1.35], [392, 6], [500, 11], [556, 5], [640, 4], [652, 2], [660, 0], [797, 3.5]], trail: "tomato", trailFrom: 503, turns: [[503, "cream"]],
  }],
  words: [
    line(A, "Your cold", 72, 300, 180, -12, 73), line(A, "email.", 72, 480, 180, -5, 74),
    line(A, "One tile", 72, 300, 180, [T.one, T.tile], 126), line(A, "at a time.", 72, 480, 180, [100, 104, T.time], 127),
    line(A2, "Domain.", 72, 300, 180, T.domain - 1, 227), line(A2, "Not your", 72, 488, 120, [T.not, 202], 228), line(A2, "company’s.", 72, 620, 120, T.company - 2, 229),
    line(B, "Warm-up.", 72, 300, 180, T.warm - 1, 340), line(B, "A few a day,", 72, 488, 120, [T.few, 270, 273, 286], 341), line(B, "then more.", 72, 620, 120, [T.more, 316], 342),
    line(C, "Checks", 72, 300, 180, T.checks, T.sees + 7), line(C, "nobody", 72, 470, 180, T.nobody, 402), line(C, "sees.", 72, 640, 180, T.sees, 403),
    line(D, "Put them", 72, 420, 180, [T.put, 420], 460), line(D, "together", 72, 600, 180, T.together, 461),
    line(D, "Replies.", 72, 520, 236, T.replies - 3, 592),
    line(E, "Every tile, built for you.", 143, 279, 70, [T.every, 633, 643, T.every + 23, 656], 678),
    line(E, "Start free at", 143, 281, 81, [T.start, 697, 707], 900),
    line(E, "Pay only when it", PAY.left, PAY.base - 48.8, PAY.size, [728, 731, 734, 737], 900),
    { text: "works.", board: "last", cell: [0, 0, 1, 1], size: PAY.size / E[2], dx: -((stop.x1 + stop.x0) / 2 - s.x1) / 2 / E[2], dy: -0.0725 * PAY.size / E[2], fill: "ink", at: 740, in: "cut", align: "c", stuck: true, lies: 2, track: -0.03 },
  ],
  camera: [
    { at: 0, v: [450, 942, 3.5] }, { at: 7, v: A, len: 28 },
    { at: 126, v: A2, len: 26 }, { at: 226, v: B, len: 19 }, { at: 338, v: C, len: 22 }, { at: 394, v: D, len: 25 }, { at: T.brand - 4, v: E, len: 34 },
  ],
  rest_from: 745,
  scale: ["D3", "F3", "A3", "C4", "D4", "F4"],
  bed: [{ from: 0, to: 462, chord: ["D3", "A3", "E4"], db: -37, fade: 30, fall: 10 }, { from: 545, to: 840, chord: ["D3", "A3", "F4"], db: -36, fade: 20 }],
  sounds: [
    { f: 364, s: "tick", note: "D5", db: -27 }, { f: 375, s: "tick", note: "F5", db: -27 }, { f: 386, s: "tick", note: "A5", db: -27 },
    { f: T.last, s: "draw", note: "D3", to: "A3", len: 32, db: -27 }, { f: 506, s: "pluck", note: "A4", db: -22 },
    { f: 545, s: "glass", note: "D5", db: -23 }, { f: 768, s: "draw", note: "D3", to: "A3", len: 30, db: -29 }, { f: 796, s: "pluck", note: "A4", db: -24 }, { f: 800, s: "glass", note: "D5", db: -25 },
  ],
};
