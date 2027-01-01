import { Film, grid, loop, scatter, word, type Put, type Words } from "../kits/turning-tiles/data";

/** The last tile fills itself. Word starts from the waveform, in frames. */
const T = { email: 44, one: 78, tile: 88, time: 108, domain: 138, not: 189, company: 208, warm: 238, few: 267, more: 303, checks: 349, nobody: 363, sees: 379, put: 415, together: 429, last: 474, replies: 549, brand: 596, every: 629, start: 683, address: 716 };

const Y = 5; // row of MAIL
const ADDRESS: Put[] = [...word("MAIL", 4, Y), ...word("INFRA", 4, Y + 3), ...word(".C", 4, Y + 6)].filter(([, , t]) => t !== ".");
const wrong = new Map(scatter(ADDRESS, 4).map(([c, r, t]) => [`${c},${r}`, t]));
const name = (c: number, r: number) => { const t = wrong.get(`${c},${r}`)!; return typeof t === "string" ? t : `${t.kind}${t.turn}`; };
/** under the address the same loop again and again, quiet and large; in one of them the last tile lies wrong until the very end */
const ROW = new Map([0, 1, 2].flatMap((k) => loop(k * 3, 0, 3, 2)).map(([c, r, t]) => [`${c},${r}`, c === 7 && r === 1 ? "bar0" : String(t)]));

/** the places of the camera: middle of the picture and zoom */
const A: Cam = [405, 950, 6], A2: Cam = [390, 946.7, 7.2], B: Cam = [450, 950, 6], C: Cam = [495, 950, 6], D: Cam = [450, 977, 3.5], E: Cam = [540, 960, 1];
type Cam = [number, number, number];
/** a line of type on plain tiles, given as the picture shows it at that camera: left edge (or middle), top of the capitals, size in px */
const line = ([cx, cy, z]: Cam, text: string, x: number, top: number, size: number, at: Words["at"], out: number, more: Partial<Words> = {}): Words => {
  const wx = cx + (x - 540) / z, wy = cy + (top - 960) / z, mid = more.align === "c";
  return { text, board: "main", cell: [0, 0, 18, 26], size: size / z, fill: "ink", at, out, valign: "t", pad: 0, track: -0.03, dx: wx - (mid ? 585 : -225), dy: wy + 60, ...more };
};

export const film: Film = {
  id: "290-english-turning-tiles",
  frames: 840,
  face: "parkinsans",
  palette: { cream: "#F6EEDD", tomato: "#E5492F", ink: "#1D2230", pale: "#B9D6E2" },
  ground: "cream",
  boards: [{
    id: "main", cols: 18, rows: 26, size: 90, x: -225, y: -60, ink: "ink", paper: "cream", bed: "cream", width: 0.48,
    tiles: grid(18, 26, ".", [[
      // a loop that lies: three tiles wide, two high, every tile but one the wrong way round
      [6, 12, "bend3:ink/pale"], [6, 11, "bend3:cream/ink"], [7, 11, "bar0:ink/pale"], [8, 11, "bend2:ink/pale!"], [8, 12, "bend3:ink/pale"], [7, 12, "bar0:ink/pale"],
    ]]),
    does: [
      { at: 10, do: "turn", cells: [[6, 12]], len: 14 },
      { at: 44, do: "turn", cells: [[6, 11]], len: 14 },
      { at: T.tile - 2, do: "turn", cells: [[6, 11]], len: 14 },
      { at: T.not + 1, do: "over", cells: [[6, 11]], to: "bend1:ink/pale", len: 18, ease: "slow" },
      { at: 0, do: "ratchet", cells: [[7, 11]], beats: [T.few - 2, 275, 284, 296, 306, 316], grow: true },
      { at: 358, do: "refuse", cells: [[8, 11]], lean: 2.5, tries: 3, len: 33 },
      { at: T.together - 2, do: "over", cells: [[8, 11]], to: "bend2:ink/pale", len: 14 },
      // nobody pushes this one
      { at: T.last, do: "turn", cells: [[7, 12]], ease: "slow", len: 32, tuck: 0, sound: false },
      // the whole loop is itself a tile, and it lay on its side
      { at: 605, do: "turn", cells: [[6, 11]], block: 3, len: 17, tuck: 0 },
      { at: 624, do: "over", cells: ADDRESS.map(([c, r]) => [c, r]), to: name, order: "ring", from: [7, 12], step: 1, len: 9 },
      { at: 645, do: "solve", goal: ADDRESS, order: "ring", from: [7, 12], step: 2.6, len: 13, loose: true },
    ],
  }, {
    id: "row", cols: 9, rows: 2, size: 120, x: 0, y: 1420, ink: "pale", paper: "cream", width: 0.48, from: 720,
    tiles: grid(9, 2, "."),
    does: [
      { at: 738, do: "over", cells: "all", to: (c, r) => ROW.get(`${c},${r}`)!, order: "left", step: 2, len: 11 },
      { at: 780, do: "turn", cells: [[7, 1]], ease: "slow", len: 26, by: -1, tuck: 0, bed: "own", sound: false },
    ],
  }],
  runs: [{
    id: "mail", board: "main", from: [6, 12, "N"], at: -4, start: 0.1, r: 15, fill: "tomato",
    speed: [[-4, 6], [322, 5], [338, 1.35], [392, 6], [500, 11], [556, 5], [640, 4], [652, 2], [660, 0]], trail: "tomato", trailFrom: 503, turns: [[503, "cream"]],
  }, {
    // another one, waiting; it comes round as well
    id: "next", board: "row", from: [8, 0, "W"], at: 762, start: 0.3, r: 20, fill: "tomato", speed: [[762, 9], [790, 30]], trail: "tomato", trailFrom: 801, turns: [[801, "cream"]],
  }],
  words: [
    line(A, "Your cold", 72, 300, 180, -12, 73), line(A, "email.", 72, 480, 180, -5, 74),
    line(A, "One tile", 72, 300, 180, [T.one, T.tile], 126), line(A, "at a time.", 72, 480, 180, [100, 104, T.time], 127),
    line(A2, "Domain.", 72, 300, 180, T.domain - 1, 227), line(A2, "Not your", 72, 488, 120, [T.not, 202], 228), line(A2, "company's.", 72, 620, 120, T.company - 2, 229),
    line(B, "Warm-up.", 72, 300, 180, T.warm - 1, 340), line(B, "A few a day,", 72, 488, 120, [T.few, 270, 273, 286], 341), line(B, "then more.", 72, 620, 120, [T.more, 316], 342),
    line(C, "Checks", 72, 300, 180, T.checks, T.sees + 7), line(C, "nobody", 72, 470, 180, T.nobody, 402), line(C, "sees.", 72, 640, 180, T.sees, 403),
    line(D, "Put them", 72, 340, 180, [T.put, 420], 460), line(D, "together", 72, 520, 180, T.together, 461),
    line(D, "Replies.", 72, 440, 236, T.replies - 3, 592),
    line(E, "Every tile, built for you.", 148, 292, 64, [T.every, 633, 643, T.every + 23, 656], 678),
    line(E, "Start free at", 148, 288, 84, [T.start, 697, 707], 900),
    // the last third of the block: the address ends at the left, this stands beside it, as high as the letters
    line(E, "Pay only", 600, 953, 78, 738, 900), line(E, "when it", 600, 1038, 78, 741, 900), line(E, "works.", 600, 1123, 78, 744, 900),
  ],
  camera: [
    { at: 0, v: [405, 945, 6.2] }, { at: 1, v: A, len: 40, curve: "glide" },
    { at: 126, v: A2, len: 26 }, { at: 226, v: B, len: 19 }, { at: 338, v: C, len: 22 }, { at: 394, v: D, len: 25 }, { at: T.brand - 4, v: E, len: 34 },
  ],
  rest_from: 750,
  scale: ["D3", "F3", "A3", "C4", "D4", "F4"],
  bed: [{ from: 0, to: 462, chord: ["D3", "A3", "E4"], db: -37, fade: 30, fall: 10 }, { from: 545, to: 840, chord: ["D3", "A3", "F4"], db: -36, fade: 20 }],
  sounds: [
    { f: 364, s: "tick", note: "D5", db: -27 }, { f: 375, s: "tick", note: "F5", db: -27 }, { f: 386, s: "tick", note: "A5", db: -27 },
    { f: T.last, s: "draw", note: "D3", to: "A3", len: 32, db: -27 }, { f: 506, s: "pluck", note: "A4", db: -22 },
    { f: 545, s: "glass", note: "D5", db: -23 }, { f: 802, s: "pluck", note: "A4", db: -24 }, { f: 823, s: "glass", note: "D5", db: -24 },
  ],
};
