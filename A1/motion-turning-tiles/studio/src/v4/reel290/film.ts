import { Film, grid, loop, scatter, word, type Put, type Words } from "../kits/turning-tiles/data";

/** The last tile fills itself. Word starts from the waveform, in frames. */
const T = { email: 44, one: 78, tile: 88, time: 108, domain: 138, not: 189, company: 208, warm: 238, few: 267, more: 303, checks: 349, nobody: 363, sees: 379, put: 415, together: 429, last: 474, replies: 549, brand: 596, every: 629, start: 683, address: 716 };

const Y = 5; // row of MAIL
const ADDRESS: Put[] = [...word("MAIL", 4, Y), ...word("INFRA", 4, Y + 3), ...word(".C", 8, Y + 6)].filter(([, , t]) => t !== ".");
/** under the address one row of the same loop, quiet; one of them has its last tile wrong until the very end */
const LOOPS: Put[] = [0, 1, 2, 3, 4, 5, 6].flatMap((k) => loop(1 + k * 2, 16, 2, 3, "pale/cream"));
const LATE: [number, number] = [10, 17];
const late = (q: Put): boolean => q[0] === LATE[0] && q[1] === LATE[1];
const wrong = new Map(scatter(ADDRESS, 4).map(([c, r, t]) => [`${c},${r}`, t]));
const name = (c: number, r: number) => { const t = wrong.get(`${c},${r}`)!; return typeof t === "string" ? t : `${t.kind}${t.turn}`; };
const quiet = new Map(LOOPS.map((q) => [`${q[0]},${q[1]}`, late(q) ? "bar1:pale/cream" : String(q[2])]));

/** the four places of the camera: middle of the picture and zoom */
const A: Cam = [765, 950, 6], C: Cam = [855, 950, 6], D: Cam = [810, 977, 3.5], E: Cam = [540, 960, 1];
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
    id: "main", cols: 18, rows: 26, size: 90, x: -225, y: -60, ink: "ink", paper: "cream", width: 0.48,
    tiles: grid(18, 26, ".", [[
      // a loop that lies: three tiles wide, two high, every tile but one the wrong way round
      [10, 12, "bend3:ink/pale"], [10, 11, "bend3:cream/ink"], [11, 11, "bar0:ink/pale"], [12, 11, "bend2:ink/pale!"], [12, 12, "bend3:ink/pale"], [11, 12, "bar0:ink/pale"],
    ]]),
    does: [
      { at: 10, do: "turn", cells: [[10, 12]], len: 14 },
      { at: 50, do: "refuse", cells: [[10, 11]], lean: 7, len: 14 },
      { at: T.tile - 2, do: "turn", cells: [[10, 11]], len: 14 },
      { at: T.domain + 4, do: "refuse", cells: [[10, 11]], lean: 50, len: 36, hold: 0.5 },
      { at: T.not + 5, do: "over", cells: [[10, 11]], to: "bend1:ink/pale", len: 15 },
      { at: 0, do: "ratchet", cells: [[11, 11]], beats: [T.few - 2, 275, 284, 296, 306, 316], grow: true },
      { at: 358, do: "refuse", cells: [[12, 11]], lean: 2.5, tries: 3, len: 33 },
      { at: T.together - 2, do: "over", cells: [[12, 11]], to: "bend2:ink/pale", len: 14 },
      // nobody pushes this one
      { at: T.last, do: "turn", cells: [[11, 12]], ease: "slow", len: 32, tuck: 0, sound: false },
      // the whole loop is itself a tile, and it lay on its side
      { at: 605, do: "turn", cells: [[10, 11]], block: 3, len: 17, tuck: 0, bed: "cream" },
      { at: 624, do: "over", cells: ADDRESS.map(([c, r]) => [c, r]), to: name, order: "ring", from: [11, 12], step: 1, len: 9 },
      { at: 645, do: "solve", goal: ADDRESS, order: "ring", from: [11, 12], step: 2.6, len: 13, loose: true },
      { at: 700, do: "over", cells: LOOPS.map(([c, r]) => [c, r]), to: (c, r) => quiet.get(`${c},${r}`)!, order: "left", step: 1.4, len: 11 },
      { at: 770, do: "turn", cells: [LATE], ease: "slow", len: 26, by: -1, tuck: 0, bed: "own", sound: false },
    ],
  }],
  runs: [{
    id: "mail", board: "main", from: [10, 12, "N"], at: -4, start: 0.1, r: 15, fill: "tomato",
    speed: [[-4, 6], [200, 5.5], [322, 5], [338, 1.35], [392, 6], [500, 11], [556, 5], [640, 4], [652, 2], [660, 0]], trail: "tomato", trailFrom: 503, turns: [[501, "cream"]],
  }, {
    // another one, waiting; it comes round as well
    id: "next", board: "main", from: [10, 16, "W"], at: 726, start: 0.2, r: 15, fill: "tomato", speed: [[726, 6], [780, 20]], trail: "tomato", trailFrom: 785, turns: [[792, "cream"]],
  }],
  words: [
    line(A, "Your cold", 72, 336, 180, -12, 73), line(A, "email.", 72, 522, 180, -5, 74),
    line(A, "One tile", 72, 336, 180, [T.one, T.tile], 126), line(A, "at a time.", 72, 522, 180, [100, 104, T.time], 127),
    line(A, "Domain.", 72, 336, 180, T.domain - 2, 228), line(A, "Not your company's.", 72, 552, 92, [T.not, 202, T.company], 229),
    line(A, "Warm-up.", 72, 336, 180, T.warm - 2, 338), line(A, "A few a day, then more.", 72, 552, 80, [T.few, 270, 273, 286, T.more, 316], 339),
    line(C, "Checks", 72, 336, 146, T.checks, T.sees + 6), line(C, "nobody sees.", 72, 500, 146, [T.nobody, T.sees], 402),
    line(D, "Put them", 540, 360, 150, [T.put, 420], 460, { align: "c" }), line(D, "together", 540, 514, 150, T.together, 461, { align: "c" }),
    line(D, "Replies.", 540, 440, 224, T.replies - 3, 592, { align: "c" }),
    line(E, "Start free at", 148, 288, 84, [T.start, 697, 707], 900),
    line(E, "Pay only when it works.", 148, 1230, 72, 756, 900),
  ],
  camera: [
    { at: 0, v: [765, 945, 6.2] }, { at: 1, v: A, len: 40, curve: "glide" },
    { at: 334, v: C, len: 22 }, { at: 400, v: D, len: 28 }, { at: T.brand - 4, v: E, len: 34 },
  ],
  rest_from: 762,
  scale: ["D3", "F3", "A3", "C4", "D4", "F4"],
  bed: [{ from: 0, to: 462, chord: ["D3", "A3", "E4"], db: -37, fade: 30, fall: 10 }, { from: 545, to: 840, chord: ["D3", "A3", "F4"], db: -36, fade: 20 }],
  sounds: [
    { f: 364, s: "tick", note: "D5", db: -27 }, { f: 375, s: "tick", note: "F5", db: -27 }, { f: 386, s: "tick", note: "A5", db: -27 },
    { f: T.last, s: "draw", note: "D3", to: "A3", len: 32, db: -27 }, { f: 506, s: "pluck", note: "A4", db: -22 },
    { f: 545, s: "glass", note: "D5", db: -23 }, { f: 793, s: "pluck", note: "A4", db: -24 }, { f: 815, s: "glass", note: "D5", db: -24 },
  ],
};
