import { type Cell, Film, grid, path, type Put, rect, type Run, type Side, word, type Words } from "../kits/turning-tiles/data";

import { layout } from "../kits/turning-tiles/type";

/** Jam. Word starts from the waveform, in frames. */
const T = {
  yeh: 5, ek: 38, hi: 44, office: 54, invoices: 75, client: 103, mails: 116, hiring: 134, sab: 161, se: 175,
  phir: 193, cold: 213, email: 221, poori: 254, list: 266, din: 281, jam: 311, ab: 360, inv2: 368, nahi: 389,
  toh: 426, naye: 451, chhote: 459, post: 477, office2: 482, bane: 486, har: 505, apna: 529, sending: 537, domain: 557, roz: 563, thodi: 573,
  reply: 609, yehs: 650, brand: 682, free: 720, start: 735, paise: 758, tab: 770, jab: 786, kaam: 791, kare: 800,
};
const S = 140, COLS = 17, ROWS = 31, X0 = 540 - 8.5 * S, Y0 = 750 - 14.5 * S;
/** the one middle */
const MID: Cell = [8, 14];
const cells = (list: Put[]): Cell[] => list.map(([c, r]) => [c, r]);

/* ---- 1. one middle: two roads in, one out ---- */
const WEST = path([[0, 14, "W"], [7, 14, "E"]]), EAST = path([[16, 14, "E"], [9, 14, "W"]]), DOWN = path([[8, 15, "N"], [8, 30, "S"]]);
const TEE: Put[] = [...WEST, ...EAST, ...DOWN];

/* ---- 2. the whole list: both roads are folded up, tile after tile, each one already full ---- */
const LEFT = path([[0, 20, "W"], [7, 20], [7, 19], [4, 19], [4, 18], [7, 18], [7, 17], [4, 17], [4, 16], [7, 16], [7, 15], [4, 15], [4, 14], [7, 14, "E"]]).reverse();
const RIGHT = LEFT.map(([c, r]): Cell => [16 - c, r]);
const mirror = path([[16, 20, "E"], [9, 20], [9, 19], [12, 19], [12, 18], [9, 18], [9, 17], [12, 17], [12, 16], [9, 16], [9, 15], [12, 15], [12, 14], [9, 14, "W"]]).reverse();
const SEEN = 28; // tiles of each side that can be seen
/** slow at first, then all at once */
const unrolled = (k: number) => (k < 4 ? T.cold - 6 + k * 2 : T.cold + 4 + 78 * Math.pow((k - 4) / (SEEN - 4), 0.72));
const LEN = 9;
const FLIP = 0.313; // part of an `over` at which the back comes into view
/** side a tile is entered by, walking from the far end to the middle */
const sides = (way: Cell[]): Side[] => way.map(([c, r], i) => {
  const from = way[i + 1];
  if (!from) return c < 8 ? "W" : "E";
  return from[1] > r ? "S" : from[1] < r ? "N" : from[0] < c ? "W" : "E";
});

/* ---- 3. JAM ---- */
const WORD = word("JAM", 5, 11, { rows: 7 }).filter(([c, r, t]) => !(c === MID[0] && r === MID[1]) && !(c > 6 && r === 17) && t !== ".");
const LEGS: Put[] = [7, 8, 9, 10, 11].flatMap((c) => Array.from({ length: 8 }, (_, i): Put => [c, 17 + i, "bar0"]));
/** A and M do not stop: the queue goes on for as long as the list is */
const JAM = [...WORD, ...LEGS];
const isJam = new Map(JAM.map(([c, r, t]) => [`${c},${r}`, t as string]));
const far = (c: number, r: number) => Math.hypot(c - MID[0], r - MID[1]);
const WAVE = 1.2, jamAt = (c: number, r: number) => T.jam + 2 + far(c, r) * WAVE;
/** the letters go as they came, the road is there again */
const clearAt = (c: number, r: number) => 360 + far(c, r) * 1.6;
const ALL = rect(0, 0, COLS, ROWS).filter(([c, r]) => !(c === MID[0] && r === MID[1]));

/* ---- runners ---- */
const R = 21;
const one = (id: string, side: "W" | "E", at: number, fill: string, more: Partial<Run> = {}): Run => ({ id, board: "town", from: side === "W" ? [5, 14, "W"] : [11, 14, "E"], at, speed: 17, r: R, fill, until: 300, ...more });
const BENDS = new Set([...LEFT, ...mirror].filter(([, , t]) => String(t).startsWith("bend")).map(([c, r]) => `${c},${r}`)), bent = (c: number, r: number) => BENDS.has(`${c},${r}`);
const queue: Run[] = ([[cells(LEFT), "l"], [RIGHT, "r"]] as [Cell[], string][]).flatMap(([way, n]) => {
  const side = sides(way);
  return way.slice(0, SEEN).flatMap(([c, r], k) => (bent(c, r) ? [0.76, 0.24] : [0.83, 0.5, 0.17]).map((start, j): Run => ({
    id: `${n}${k}-${j}`, board: "town", from: [c, r, side[k]!], at: Math.ceil(unrolled(k) + LEN * FLIP), start, speed: [[0, 17], [T.jam, 0]], r: R, fill: n === "l" && j === 1 && k % 7 === 3 ? "white" : "corn",
    until: Math.ceil(jamAt(c, r) + LEN * FLIP), sound: false,
  })));
});
/** they stand in the letters exactly as they stood in the road */
const stuck: Run[] = JAM.flatMap(([c, r, t]) => {
  const k = String(t), turn = Number(k.replace(/\D/g, "") || 0), side = (["N", "E", "S", "W"] as Side[])[turn]!;
  const at = Math.ceil(jamAt(c, r) + LEN * FLIP);
  return (k.startsWith("end") ? [0.3, 0.92] : k.startsWith("bend") ? [0.24, 0.76] : [0.17, 0.5, 0.83]).filter((_, j) => !(c === 8 && ((r === 13 && j === 2) || (r === 15 && j === 0)))).map((start, j): Run => ({ id: `j${c},${r}-${j}`, board: "town", from: [c, r, side], at, start, speed: 0, r: R, fill: j === 1 && ["7,14", "6,12", "11,16"].includes(`${c},${r}`) ? "white" : "corn", until: Math.ceil(clearAt(c, r) + LEN * FLIP), sound: false }));
});

/* ---- 4. small ways round it ---- */
const NEW: { mid: Cell; way: Put[]; at: number }[] = [
  { mid: [7, 15], at: T.naye, way: path([[0, 15, "W"], [7, 15], [7, 30, "S"]]) },
  { mid: [9, 14], at: T.chhote, way: path([[16, 14, "E"], [9, 14], [9, 30, "S"]]) },
  { mid: [6, 16], at: T.post - 4, way: path([[0, 16, "W"], [6, 16], [6, 30, "S"]]) },
  { mid: [10, 15], at: T.office2, way: path([[16, 15, "E"], [10, 15], [10, 30, "S"]]) },
  { mid: [11, 16], at: T.bane + 4, way: path([[16, 16, "E"], [11, 16], [11, 30, "S"]]) },
];
const FAN: Put[] = NEW.flatMap(({ mid, way }) => way.map(([c, r, t]): Put => (c === mid[0] && r === mid[1] ? [c, r, c < 8 ? "bend0:night/white" : "bend3:night/white"] : [c, r, t])));
const fan = new Map([...WEST, ...DOWN, ...FAN].map(([c, r, t]) => [`${c},${r}`, t as string]));

/* ---- 5. the town ---- */
/** the small ways go on outwards, and the same again above: roads all round one place */
const PLATE: [number, number, number, number] = [2, 10, 14, 4];
const away = (c: number) => (c <= 8 ? 8 - c : c - 9);
const TOWN: Put[] = rect(0, 0, COLS, ROWS).filter(([, r]) => r < 10 || r > 13).map(([c, r]): Put => {
  const k = away(c), low = r > 13, d = low ? r - 14 : 9 - r, left = c <= 8;
  if (d === k) return [c, r, (low ? (left ? "bend2" : "bend1") : left ? "bend3" : "bend0") + ":night/white"];
  return [c, r, d < k ? "bar1" : "bar0"];
});
const town = new Map(TOWN.map(([c, r, t]) => [`${c},${r}`, t as string]));
/** its corners lie the wrong way round at first, but for the six that are open already */
const wrong = new Map([...town].map(([k, t]) => { const m = /^bend(.)(.*)$/.exec(t), [c, r] = k.split(",").map(Number) as Cell; return [k, m && !(r >= 14 && r <= 16) ? `bend${(Number(m[1]) + 2) % 4}${m[2]}` : t]; }));
const TEE_NOW = new Map(TEE.map(([c, r, t]) => [`${c},${r}`, t as string]));
TEE_NOW.set(MID.join(","), "bend1:night/white");
/** the stuck one stays what it is */
const held: [string, string] = [MID.join(","), "bend2:night/white"];
const EVERY = rect(0, 0, COLS, ROWS);

/** only what becomes something else is turned over */
const plain = (m: Map<string, string>, k: string) => m.get(k) ?? ".";
const become = (was: Map<string, string>, is: Map<string, string>) => ({ do: "over" as const, len: LEN, order: "ring" as const, from: MID, cells: EVERY.filter(([c, r]) => plain(was, `${c},${r}`) !== plain(is, `${c},${r}`)), to: (c: number, r: number) => plain(is, `${c},${r}`) });

/* ---- the camera: world point in the middle, zoom ---- */
type Cam = [number, number, number];
/** right up to the tile: from here, all of it */
/** the three mails: the picture, the tile from very near, all of it from far away */
const NEAR: Cam = [598, 631, 4.4], FAR: Cam = [540, 410, 1];
const A2: Cam = [540, 682, 3.2];
const A: Cam = [540, 725, 2], B: Cam = [540, 900, 1], C: Cam = [610, 770, 1], R2: Cam = [650, 725, 2], E: Cam = [30, 1235, 1.5], D: Cam = [610, 740, 0.5];
/** a line of type as the picture shows it at that camera: left edge, right edge or middle; top of the capitals; size in px */
const line = ([cx, cy, z]: Cam, text: string, x: number, top: number, size: number, at: Words["at"], out: number, more: Partial<Words> = {}): Words => {
  const wx = cx + (x - 540) / z, wy = cy + (top - 960) / z, al = more.align ?? "l";
  const edge = al === "l" ? X0 : al === "r" ? X0 + COLS * S : X0 + (COLS * S) / 2;
  return { text, board: "town", cell: [0, 0, COLS, ROWS], size: size / z, fill: "night", at, out, valign: "t", pad: 0, track: -0.02, dx: wx - edge, dy: wy - Y0, ...more };
};
const NAME = 181, type = (text: string) => layout(text, { font: "funnel", wght: 700, track: -0.03, size: NAME });
/** width of the name, and where the full stop of the address stands */
const wide = type("Mailinfra").x1, dot = type("Mailinfra.co").glyphs[9]!.x + type(".co").x0 - type("Mailinfra").x0;
const sw = (at: number, by: number, len = 12) => ({ at, do: "turn" as const, cells: [MID], by, len, tuck: 0.06 });

export const film: Film = {
  id: "291-hinglish-turning-tiles",
  frames: 840,
  face: "funnel",
  palette: { mustard: "#E2A92B", white: "#FBF4E4", corn: "#F8CF5A", night: "#141B3C" },
  ground: "mustard",
  boards: [{
    id: "town", cols: COLS, rows: ROWS, size: S, x: X0, y: Y0, ink: "night", paper: "mustard", width: 0.46,
    tiles: grid(COLS, ROWS, ".", [TEE, [[MID[0], MID[1], "bend1:night/white"]]]),
    does: [
      // everybody is served, one after the other
      sw(4, 1), sw(32, -1), sw(70, 1), sw(104, -1), sw(132, 1), sw(154, -1, 11), sw(174, 1, 10), sw(194, -1, 10),
      sw(213, 1, 8), sw(228, -1, 8), sw(242, 1, 7), sw(255, -1, 7), sw(268, 1, 7),
      // it no longer gets round
      ...([[281, 30], [291, 44], [301, 26]] as const).map(([at, lean]) => ({ at, do: "refuse" as const, cells: [MID], lean: -lean, len: 9 })),
      ...cells(LEFT).slice(0, SEEN).map((c, k) => ({ at: unrolled(k), do: "over" as const, cells: [c], to: LEFT[k]![2] as string, len: LEN, bed: "own", axis: "y" as const })),
      ...RIGHT.slice(0, SEEN).map((c, k) => ({ at: unrolled(k), do: "over" as const, cells: [c], to: mirror[k]![2] as string, len: LEN, bed: "own", axis: "y" as const })),
      // stuck
      { at: T.jam, do: "refuse", cells: [MID], lean: 38, hold: 0.95, len: 198, knocks: [341, 386, 401] },
      { at: T.jam + 2, do: "over", cells: ALL, to: (c, r) => isJam.get(`${c},${r}`) ?? ".", order: "ring", from: MID, step: WAVE, len: LEN },
      { at: 360, ...become(new Map([...isJam, held]), new Map([...TEE_NOW, held])), step: 1.6 },
      // round it
      { at: T.toh, ...become(new Map([...TEE_NOW, held]), new Map([...fan, held])), step: 1.6 },
      ...NEW.map(({ mid, at }) => ({ at: at - 1, do: "turn" as const, cells: [mid], by: mid[0] < 8 ? 2 : 2, len: 12 })),
      // while nobody looks the tile has turned away; on "aa gaya" it opens for the one that comes back
      { at: 568, do: "turn", cells: [[9, 14]], by: -1, len: 10, sound: false },
      { at: 618, do: "turn", cells: [[9, 14]], by: 1, len: 12 },
      // the town
      { at: T.yehs - 6, ...become(new Map([...fan, held]), wrong), step: 1.3 },
      { at: T.brand - 10, do: "solve", goal: TOWN, order: "ring", from: [8, 12], step: 1.3, len: 12, loose: true, bed: "night" },
      { at: T.brand - 9, do: "over", cells: rect(...PLATE), to: ".:night/white", bed: "own", len: 10 },
      // one row goes back, the others become the upper part of the picture
      { at: T.free - 4, do: "over", cells: rect(2, 13, 14, 1), to: ".", bed: "own", len: LEN },
      { at: T.free - 4, ...become(town, TEE_NOW), step: 0.5 },
      { at: T.kaam - 2, do: "turn", cells: [MID], len: 13 },
    ],
  }],
  runs: [
    one("first", "W", -14, "white"), one("second", "E", 14, "white"),
    one("invoice", "W", 62, "white", { count: 3, every: 4 }), one("client", "E", 92, "white", { count: 2, every: 4 }), one("hiring", "W", 120, "white"),
    one("s1", "E", 139, "white"), one("s2", "W", 160, "white"), one("s3", "E", 180, "white"),
    ...queue, ...stuck,
    { id: "bills", board: "town", from: [5, 14, "W"], at: 369, start: 0.5, speed: 21, r: R, fill: "white", count: 4, every: 17, until: 600 },
    { id: "rest", board: "town", from: [10, 14, "E"], at: 369, start: 0, speed: 14, r: R, fill: "corn", count: 9, every: 4, until: T.toh + 6 },
    ...NEW.map(({ mid }, i): Run => ({ id: `small${i}`, board: "town", from: mid[0] < 8 ? [mid[0] - 2, mid[1], "W"] : [mid[0] + 2, mid[1], "E"], at: T.toh + 20 + i * 2, start: 0.1, speed: 11, r: R, fill: "corn", count: i === 2 ? 3 : 2, every: i === 2 ? 66 : 48, until: 640 })),
    { id: "reply", board: "town", from: [9, 19, "S"], at: 594, speed: [[594, 30], [616, 10]], r: 27, fill: "white", until: T.yehs },
    // the town at work
    ...[3, 5, 4, 6, 2].flatMap((k, i): Run[] => ([[8 - k, 14 + k, "W"], [9 + k, 14 + k, "E"], [8 - k, 9 - k, "W"], [9 + k, 9 - k, "E"]] as [number, number, Side][])
      .filter((_, j) => (i + j) % 2 === 0).map(([c, r, side], j): Run => ({ id: `t${i}${j}`, board: "town", from: [c, r, side], at: Math.ceil(T.brand - 10 + Math.hypot(c - 8, r - 12) * 1.3 + 12), speed: 15, r: R, fill: "corn", until: T.free, sound: false }))),
    { id: "last", board: "town", from: [5, 14, "W"], at: 738, speed: [[738, 15], [790, 6.5]], r: R, fill: "white" },
  ],
  words: [
    line(A, "Ek hi", 71, 300, 250, -12, 65), line(A, "domain.", 71, 540, 246, -12, 65),
    line(A, "Invoices.", 71, 620, 226, T.invoices - 4, 97, { outBy: "cut" }),
    line(NEAR, "Client", 1010, 330, 290, 97, 131, { align: "r", len: 7, outBy: "cut" }), line(NEAR, "mails.", 1010, 600, 290, T.client - 1, 131, { align: "r", outBy: "cut" }),
    line(FAR, "Hiring.", 71, 330, 312, T.hiring - 3, 154),
    line(A2, "Sab", 71, 330, 260, T.sab - 1, 192), line(A2, "yahin se.", 71, 580, 228, [T.sab + 5, T.se], 192),
    line(B, "Cold email.", 71, 420, 180, [T.cold, T.email], 246),
    line(B, "Poori list,", 71, 330, 150, [T.poori - 2, T.list], 308, { outLen: 4 }), line(B, "ek hi din mein.", 71, 500, 130, [281, 286, 291, 295], 309, { outLen: 4 }),
    line(A, "Invoices", 71, 352, 220, T.inv2 + 1, 424), line(A, "bhi nahi.", 71, 586, 220, [385, T.nahi], 425),
    line(C, "Naye chhote", 71, 420, 158, [T.naye - 2, T.chhote], 534), line(C, "domains.", 71, 600, 158, T.post, 535),
    line(E, "Roz thodi", 71, 815, 152, [557, 563], 590), line(E, "mails.", 71, 985, 152, 567, 590),
    line(R2, "Reply.", 71, 524, 340, T.reply - 2, 642),
    { text: "Mailinfra", board: "town", cell: [0, 0, COLS, ROWS], size: NAME, fill: "night", at: T.brand - 2, track: -0.03, set: true, screen: [[T.free - 11, 540 - wide / 2, 730, NAME], [T.free + 13, 71, 350, NAME]] },
    { text: ".co", board: "town", cell: [0, 0, COLS, ROWS], size: NAME, fill: "night", at: T.free + 8, track: -0.03, set: true, screen: [[T.free + 13, 71 + dot, 350, NAME]] },
    line(A, "Free mein start karo.", 71, 630, 82, [T.free + 4, 731, 737, 743], 900),
    line(A, "Paise tab, jab kaam kare.", 71, 728, 82, [T.paise, T.tab, T.jab, T.kaam, T.kare], 900),
  ],
  camera: [
    { at: 0, v: A }, { at: 97, v: NEAR, curve: "cut" }, { at: 131, v: FAR, curve: "cut" }, { at: 153, v: A2, len: 20 }, { at: T.phir - 1, v: B, len: 22 }, { at: 356, v: A, len: 22 }, { at: T.toh - 4, v: C, len: 30 }, { at: 536, v: E, len: 28 }, { at: 593, v: R2, len: 20 }, { at: T.yehs - 8, v: D, len: 36 }, { at: T.free - 9, v: A, len: 23 },
  ],
  rest_from: 762,
  scale: ["D3", "F3", "A3", "C4", "D4", "F4"],
  tile_db: -27, roll_db: -38,
  bed: [
    { from: 0, to: 306, chord: ["D3", "A3", "F4"], db: -37, fade: 24, fall: 5 },
    { from: 430, to: 640, chord: ["F3", "C4", "A4"], db: -38, fade: 30, fall: 16 },
    { from: 640, to: 840, chord: ["D3", "A3", "F4"], db: -36, fade: 24, fall: 24 },
  ],
  sounds: [
    // who goes through the middle, sounds: three notes, and they come back
    { f: 19, s: "pluck", note: "D4", db: -27 }, { f: 47, s: "pluck", note: "F4", db: -27 },
    { f: 89, s: "pluck", note: "D4", db: -24 }, { f: 125, s: "pluck", note: "F4", db: -24 }, { f: 151, s: "pluck", note: "A4", db: -24 },
    { f: 174, s: "pluck", note: "F4", db: -25 }, { f: 190, s: "pluck", note: "A4", db: -25 },
    { f: T.jam, s: "thud", note: "D2", db: -17 }, { f: T.jam + 1, s: "knock", note: "D3", db: -19 },
    { f: 513, s: "pluck", note: "D4", db: -25 }, { f: 517, s: "pluck", note: "F4", db: -27 }, { f: 521, s: "pluck", note: "A4", db: -27 }, { f: 525, s: "pluck", note: "D5", db: -27 },
    { f: 630, s: "pluck", note: "D4", db: -25 }, { f: 634, s: "glass", note: "A5", db: -24 },
    { f: T.brand, s: "deep", note: "D2", db: -25 },
    { f: 812, s: "pluck", note: "D4", db: -23 }, { f: 818, s: "pluck", note: "A4", db: -24 }, { f: 824, s: "glass", note: "D5", db: -24 },
  ],
};
