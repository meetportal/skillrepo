import { Film, grid, loop, put, rect, scatter, word, type Put, type Words } from "../kits/turning-tiles/data";

/** The last tile fills itself. Word starts from the waveform, in frames. */
const T = { email: 44, one: 78, tile: 88, time: 108, domain: 138, not: 189, company: 208, warm: 238, few: 267, more: 303, checks: 349, nobody: 363, sees: 379, put: 415, together: 429, last: 474, replies: 549, brand: 596, every: 629, start: 683, address: 716 };

const Y = 5; // row of MAIL
const ADDRESS: Put[] = [...word("MAIL", 4, Y), ...word("INFRA", 4, Y + 3), ...word(".C", 8, Y + 6)].filter(([, , t]) => t !== ".");
/** below the address the same loop again and again, quiet; one of them has its last tile wrong until the very end */
const LOOPS: Put[] = [0, 1].flatMap((n) => [0, 1, 2, 3, 4, 5, 6].flatMap((k) => loop(1 + n + k * 2, 16 + n * 3, 2, 3, "pale/cream")));
const LATE: [number, number] = [10, 17];
const LETTERS: Put[] = [...ADDRESS, ...LOOPS];
const late = (q: Put) => q[0] === LATE[0] && q[1] === LATE[1];
const wrong = new Map([...scatter(LETTERS.filter((q) => !late(q)), 4), ...put(...LATE, "bar1:pale/cream")].map(([c, r, t]) => [`${c},${r}`, t]));
const name = (c: number, r: number) => { const t = wrong.get(`${c},${r}`)!; return typeof t === "string" ? t : `${t.kind}${t.turn}${r > 14 ? ":pale/cream" : ""}`; };

/** the four places of the camera: middle of the picture and zoom */
const A: Cam = [746.9, 1056, 5], B: Cam = [719.9, 870, 4], C: Cam = [963.1, 1056, 5], D: Cam = [855, 1040, 3.6], E: Cam = [540, 960, 1];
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
    tiles: grid(18, 26, ".", [
      rect(9, 8, 2, 2).map(([c, r]): Put => [c, r, ".:ink/pale"]),
      // the loop, every tile but one the wrong way round
      put(11, 13, "bend3:ink/pale"), put(11, 12, "bar1:ink/tomato"), put(11, 11, "bend0:ink/pale"), put(12, 11, "bend2:ink/pale!"), put(12, 12, "bar1:ink/pale"), put(12, 13, "bend3:ink/pale"),
    ]),
    does: [
      { at: 46, do: "refuse", cells: [[11, 13]], lean: 11 },
      { at: T.tile - 4, do: "turn", cells: [[11, 13]], len: 13 },
      { at: T.domain, do: "refuse", cells: [[11, 12]], lean: 58, len: 58, hold: 0.66 },
      { at: T.company - 6, do: "over", cells: [[11, 12]], to: "bar0:ink/pale", len: 14 },
      { at: 0, do: "ratchet", cells: [[11, 11]], beats: [244, 258, 271, 282, 292, 301, 308] },
      { at: 0, do: "ratchet", cells: [[9, 8]], block: 2, beats: [244, 258, 271, 282, 292, 301, 308], sound: false },
      { at: 354, do: "refuse", cells: [[12, 11]], lean: 3, tries: 3, len: 33 },
      { at: 402, do: "over", cells: rect(9, 8, 2, 2), to: ".", step: 2 },
      { at: T.together - 2, do: "over", cells: [[12, 11]], to: "bend2:ink/pale", len: 14 },
      // nobody pushes this one
      { at: T.last, do: "turn", cells: [[12, 12]], ease: "slow", len: 32, tuck: 0, sound: false },
      { at: T.brand + 6, do: "over", cells: LETTERS.map(([c, r]) => [c, r]), to: name, order: "ring", from: [11, 12], step: 1.5, len: 10, bed: "own" },
      { at: T.every, do: "solve", goal: LETTERS.filter((q) => !late(q)), order: "ring", from: [11, 12], step: 3.2, len: 13, loose: true },
      { at: 782, do: "turn", cells: [LATE], ease: "slow", len: 24, by: -1, tuck: 0 },
    ],
  }],
  runs: [{
    id: "mail", board: "main", from: [11, 13, "N"], at: -2, start: 0.12, r: 15, fill: "tomato",
    speed: [[-2, 6.5], [324, 1.15], [390, 7], [500, 11], [556, 5]], trail: "tomato", trailFrom: 501, turns: [[501, "cream"]],
  }, {
    // another one, waiting; it comes round as well
    id: "next", board: "main", from: [10, 16, "W"], at: 690, start: 0.2, r: 15, fill: "tomato", speed: [[690, 5], [790, 19]], trail: "tomato", trailFrom: 795, turns: [[803, "cream"]],
  }],
  words: [
    line(A, "Your", 72, 334, 190, -12, 72), line(A, "cold", 72, 514, 190, -6, 73), line(A, "email.", 72, 694, 190, 1, 74),
    line(A, "One tile", 72, 334, 136, [T.one, T.tile], 126), line(A, "at a time.", 72, 480, 112, [100, 104, T.time], 127),
    line(A, "Domain.", 72, 334, 136, T.domain, 226), line(A, "Not your", 72, 500, 96, [T.not, 202], 227), line(A, "company's.", 72, 608, 96, T.company - 2, 228),
    { text: "Warm-up", board: "main", cell: [9, 8, 2, 2], size: "fit", pad: 18, fill: "ink", at: 200, out: 404, in: "cut", align: "c", stuck: true, lies: -1, track: -0.03 },
    line(B, "a few a day,", 72, 890, 80, T.few, 346), line(B, "then a few more.", 72, 1000, 80, T.more, 347, { last: 316 }),
    { text: "Checks", board: "main", cell: [12, 11, 1, 1], size: 22, fill: "cream", at: T.checks, out: 418, align: "c", set: true, track: -0.03 },
    line(C, "nobody", 492, 440, 136, T.nobody, 404), line(C, "sees.", 492, 584, 136, T.sees, 405),
    line(D, "Put them", 540, 310, 104, [T.put, 420], 460, { align: "c" }), line(D, "together", 540, 424, 104, T.together, 461, { align: "c" }),
    line(D, "Replies.", 540, 320, 178, T.replies - 3, 592, { align: "c" }),
    line(E, "Start free at", 148, 296, 84, [T.start, 697, 707], 900),
    line(E, "Pay only when it works.", 148, 1232, 68, 756, 900),
  ],
  camera: [
    { at: 0, v: [752.3, 1062, 5.25] }, { at: 1, v: A, len: 50, curve: "glide" },
    { at: 224, v: B, len: 22 }, { at: 338, v: C, len: 22 }, { at: 400, v: D, len: 28 }, { at: T.brand - 4, v: E, len: 34 },
  ],
  rest_from: 762,
  scale: ["D3", "F3", "A3", "C4", "D4", "F4"],
  bed: [{ from: 0, to: 462, chord: ["D3", "A3", "E4"], db: -37, fade: 30, fall: 10 }, { from: 545, to: 840, chord: ["D3", "A3", "F4"], db: -36, fade: 20 }],
  sounds: [
    { f: 360, s: "tick", note: "D5", db: -27 }, { f: 371, s: "tick", note: "F5", db: -27 }, { f: 382, s: "tick", note: "A5", db: -27 },
    { f: T.last, s: "draw", note: "D3", to: "A3", len: 32, db: -27 }, { f: 506, s: "pluck", note: "A4", db: -22 },
    { f: 545, s: "glass", note: "D5", db: -23 }, { f: 804, s: "pluck", note: "A4", db: -24 }, { f: 826, s: "glass", note: "D5", db: -24 },
  ],
};
