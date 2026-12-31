import { bar, circle, envelope, Film, fit, gate, Mark, openLetter, shareAt, widthOf } from "../kits/ink-line";

/** Word starts from the voice, in frames. */
const T = {
  once: -9, very: 27, letter: 47, round: 56, out: 74, gate: 89, front: 100, domain: 112, gone: 106, others: 132, fast: 218, hm: 256, back: 273,
  no: 291, o: 299, stop: 369, road: 402, own: 440, each: 499, morning: 548, sun: 556, came: 589, go: 602,
  houses: 630, name: 662, start: 701, co: 741, pay: 746, fold: 796, end: 840,
};
/** Every picture has its own place on the one sheet: `P(x, y)` takes a point as seen on screen to its place in the world. */
const stage = (ox: number, oy: number, z: number) => ({ z, k: 1 / z, v: [ox, oy, z] as [number, number, number], p: (x: number, y: number) => ({ x: ox + (x - 540) / z, y: oy + (y - 960) / z }) });
const A = stage(540, 960, 1), B = stage(540, -803, 0.3), N = stage(1170, -743, 0.27), C = stage(5600, 1500, 0.3), D = stage(10200, 1500, 0.3), E = stage(14400, 1500, 0.3);

// letters on letters, one line, the pen never lifted: neat at first, then hardly a letter any more
const GW = 1700, GH = 2950, BRUSH = { pen: "brush" as const, dryBrush: 0.55 };
const pile = () => {
  const at: [number, number, number, number][] = [[-330, -260, 1, -3], [330, -420, 1, 4], [-250, -700, 1, -8], [300, -900, 0.95, 7], [-300, -1130, 0.95, 12], [180, -330, 1, -15], [-60, -860, 1, 19], [280, -1280, 0.95, -22], [-300, -480, 1, 30], [40, -1240, 0.95, -12], [120, -640, 1, 39], [-120, -1010, 1.05, -35]];
  let d = "";
  at.forEach(([x, y, s, r], i) => {
    const c = Math.cos((r * Math.PI) / 180) * s, q = Math.sin((r * Math.PI) / 180) * s, w = 380, h = 250, loose = i / at.length;
    const pts: [number, number][] = [[-w, -h], [-w, h], [w, h], [w, -h], [-w, -h], [0, h * 0.2], [w, -h]];
    for (const [a, b] of pts) { const u = x + a * c - b * q, v = y + a * q + b * c; d += d === "" ? `M ${u} ${v}` : loose > 0.45 ? ` S ${u + a * 0.2 * loose} ${v - b * 0.5 * loose} ${u} ${v}` : ` L ${u} ${v}`; }
  });
  return d;
};
const hut = (x: number, y: number, w: number, h: number, left = false) => { const s = left ? -1 : 1; return `L ${x} ${y} L ${x} ${y - h * 0.55} L ${x + (s * w) / 2} ${y - h} L ${x + s * w} ${y - h * 0.55} L ${x + s * w} ${y}`; };
/** Mail from a house: small, on its way. */
const post = (id: string, at: number, x: number, y: number, tx: number, ty: number, rot: number): Mark => ({ id, draw: envelope(150, 100), s: C.k, ...C.p(x, y), at, len: 11, weight: 7.5 * C.k, move: [{ at: at + 12, len: 44, x: C.p(tx, ty).x, y: C.p(tx, ty).y, rot, curve: "hand" }] });

const NAME = fit("Mailinfra.co", 880, "letter"), W0 = widthOf("Mailinfra", "letter", NAME), CO = widthOf(".co", "letter", NAME) + 6, N_FOOT = 1340;
const LOOK = { paper: "#D9E0D3", ink: "#2A120B", dry: "#6E3F29", second: "#C2371B", secondDry: "#CC4A2C", hand: "letter", pen: "point" } as const;
const ROW = "M -260 1465 L 60 1465 L 60 1355 L 135 1265 L 210 1355 L 285 1265 L 360 1355 L 360 1465 L 1240 1463";
const NAMED = { write: "Mailinfra", ...E.p(540, 830), size: NAME * E.k };
/** The good letter: through the gate and far away, and later refused and back again, all its marks as one thing. */
const LET = [540, 1000] as const;
const through = (x: number, y: number) => { const to = (sx: number, sy: number, s: number) => { const q = B.p(sx, sy); return { x: q.x + (x - LET[0]) * s, y: q.y + (y - LET[1]) * s, s }; }; return [{ at: T.gone, len: 34, curve: "hand" as const, ...to(540, 760, 0.002) }, { at: 344, len: 26, curve: "glide" as const, ...to(470, 1600, 1), rot: -5 }]; };

export const film: Film = {
  id: "262-english-ink-line",
  frames: T.end,
  look: LOOK,
  marks: [
    { id: "once", write: "Once,", x: 520, y: 560, size: 290, at: T.once, len: 30, eat: { at: T.out - 6, len: 14 } },
    { id: "avery", write: "a very good", x: 535, y: 925, size: 138, weight: 12, at: T.very, len: 22, move: through(535, 925) },
    { id: "letter", write: "letter", x: 515, y: 1235, size: 280, at: T.letter, len: 17, move: through(515, 1235) },
    { id: "sheet", draw: envelope(900, 740, 0.28), x: 540, y: 1000, at: T.round, len: 20, weight: 22, move: through(540, 1000) },
    // the gate, 880 px high on the screen, two strokes
    { id: "gate", draw: gate(GW, GH), x: 540, y: B.p(0, 1400).y, at: T.gate, len: 21, weight: 150, ...BRUSH },
    { id: "domain", write: "our domain", x: 540, y: B.p(0, 425).y, size: 132 * B.k, weight: 12 * B.k, at: T.domain, len: 22 },
    { id: "pile", draw: pile(), x: 540, y: B.p(0, 1400).y, at: T.others, len: T.fast - T.others, curve: "fall", weight: 32, waver: 2, back: { at: T.back, len: 16 } },
    { id: "hm", write: "Hm.", ...B.p(535, 800), size: 200 * B.k, hand: "note", pen: "brush", ink: "second", at: T.hm, len: 9, back: { at: 284, len: 7 } },
    { id: "slash", draw: bar(GW, GH), x: 540, y: B.p(0, 1400).y, at: T.no, len: 7, weight: 165, ...BRUSH, ink: "second", curve: "even" },
    { id: "o", draw: circle(150, 205), ...N.p(808, N_FOOT - 212), s: N.k, ...BRUSH, weight: 165, ink: "second", at: T.o, len: 13 },
    { id: "stop", draw: [[0, 0], [16, 5]], ...N.p(1005, N_FOOT - 22), at: T.stop, len: 3, weight: 170, pen: "round", ink: "second", waver: 0 },
    { id: "road", from: "stop", draw: `M 0 760 L 150 760 ${hut(170, 760, 210, 230)} L 700 760 C 1040 760 1040 1080 800 1080 ${hut(780, 1080, 210, 230, true)} L 330 1080 C 20 1080 20 1410 280 1410 ${hut(430, 1410, 210, 230)} L 1200 1410`, x: C.p(0, 0).x, y: C.p(0, 0).y, s: C.k, weight: 13 * C.k, at: T.road, len: 84, curve: "even" },
    { id: "own", write: "own domains", ...C.p(540, 440), size: 128 * C.k, weight: 12 * C.k, at: T.own, len: 26 },
    post("p1", T.each - 1, 560, 660, 1230, 560, 7), post("p2", T.each + 13, 400, 940, -150, 880, -7), post("p3", T.each + 25, 800, 1270, 1240, 1190, 6),
    { id: "sun", from: "road", draw: "M -100 1465 L 270 1465 C 270 1105 810 1105 810 1465 L 1000 1465", x: D.p(0, 0).x, y: D.p(0, 0).y, s: D.k, weight: 13 * D.k, at: T.morning, len: 26, curve: "even" },
    { id: "reply", draw: envelope(700, 470, 0.34), ...D.p(1560, 720), s: D.k, weight: 17 * D.k, ink: "second", at: 520, len: 20, move: [{ at: T.came, len: 20, x: D.p(540, 720).x, curve: "soft" }] },
    { id: "goon", write: "Go on.", ...D.p(530, 895), size: 195 * D.k, hand: "note", pen: "brush", ink: "second", at: T.go, len: 13 },
    { id: "row", draw: ROW, x: E.p(0, 0).x, y: E.p(0, 0).y, s: E.k, weight: 13 * E.k, at: T.houses, len: 24, curve: "even", becomes: [{ ...NAMED, at: T.name, len: 26, how: "glide", weight: 14 * E.k, match: [[shareAt({ draw: ROW, waver: 0 }, LOOK, 58), 0.004], [shareAt({ draw: ROW, waver: 0 }, LOOK, 361), shareAt(NAMED, LOOK, 1)]] }], move: [{ at: T.co - 6, len: 14, x: E.p(-CO / 2, 0).x }] },
    { id: "start", write: "Start free", ...E.p(540, 540), size: 150 * E.k, at: T.start, len: 24 },
    { id: "co", write: ".co", align: "l", ...E.p(540 + W0 / 2 - CO / 2 + 6, 830), size: NAME * E.k, weight: 14 * E.k, at: T.co, len: 12 },
    { id: "pay", write: "Pay only when it works.", ...E.p(540, 1030), size: 88 * E.k, weight: 8 * E.k, at: T.pay, len: 26 },
    // the one house left over: an open letter
    { id: "ground", from: "sun", draw: "M -200 1467 L 1280 1464", x: E.p(0, 0).x, y: E.p(0, 0).y, s: E.k, weight: 13 * E.k, at: T.houses - 6, len: 24, curve: "even" },
    { id: "house", draw: openLetter(300, 200, 0.6), ...E.p(620, 1364), s: E.k, weight: 15 * E.k, waver: 0.4, at: T.houses + 14, len: 22, becomes: [{ at: T.fold, len: 13, how: "glide", waver: 0.4, draw: envelope(300, 200, 0.55), ...E.p(620, 1364), s: E.k, weight: 15 * E.k }], move: [{ at: T.name + 6, len: 24, x: E.p(540, 0).x }] },
  ],
  camera: [
    { at: 0, v: A.v }, { at: T.out - 2, v: B.v, len: 26, curve: "hand" }, { at: T.no - 2, v: N.v, len: 20 },
    { at: T.road, v: C.v, len: 40, curve: "hand" }, { at: T.morning - 6, v: D.v, len: 30, curve: "hand" }, { at: T.houses + 4, v: E.v, len: 27, curve: "hand" },
  ],
  rest_from: 765,
  scratch: -23,
  bed: [
    { from: 0, to: 230, chord: ["D3", "A3", "F4"], db: -37, fade: 26 }, { from: 212, to: 286, chord: ["D3", "Bb3", "E4"], db: -38, fade: 14, fall: 6 },
    { from: 398, to: 560, chord: ["Bb2", "F3", "D4"], db: -37, fade: 26 }, { from: 540, to: 640, chord: ["G2", "D3", "Bb3"], db: -39, fade: 24 }, { from: 624, to: 840, chord: ["D3", "A3", "F#4"], db: -36, fade: 26, fall: 40 },
  ],
  sounds: [
    { f: 0, s: "dot", note: "D4", db: -26 }, { f: T.letter + 17, s: "pluck", note: "A4", db: -30 }, { f: T.round + 19, s: "pluck", note: "D5", db: -27 },
    { f: T.out, s: "air", len: 22, db: -34 }, { f: T.gate + 9, s: "thud", note: "D3", db: -17 }, { f: T.gate + 21, s: "thud", note: "A2", db: -16 }, { f: T.gone + 28, s: "pluck", note: "F5", db: -32 },
    ...[8, 22, 34, 44, 52, 59, 65, 71, 76, 80].map((d, i) => ({ f: T.others + d, s: "tick", note: ["D4", "F4", "A4", "D5"][i % 4]!, db: -31 + i * 0.5, pan: i % 2 ? 0.3 : -0.3 })),
    { f: T.fast, s: "dot", note: "D3", db: -18 }, { f: T.hm, s: "dot", note: "E4", db: -25 }, { f: T.back, s: "swish", len: 15, db: -24 },
    { f: T.no, s: "swish", len: 7, db: -12 }, { f: T.no + 6, s: "deep", note: "D2", db: -12 }, { f: T.o, s: "swish", len: 12, db: -18 }, { f: T.stop, s: "stamp", note: "D2", db: -12 },
    { f: 366, s: "pat", note: "D3", db: -24 },
    { f: 427, s: "pluck", note: "D4", db: -26 }, { f: 451, s: "pluck", note: "F4", db: -26 }, { f: 474, s: "pluck", note: "Bb4", db: -26 },
    { f: T.each - 1, s: "tick", note: "D4", db: -26 }, { f: T.each + 13, s: "tick", note: "F4", db: -26 }, { f: T.each + 25, s: "tick", note: "Bb4", db: -26 },
    { f: 572, s: "glass", note: "D5", db: -34 }, { f: T.came + 1, s: "sheet", len: 16, db: -24 }, { f: T.came + 14, s: "pat", note: "G3", db: -20 }, { f: T.go + 13, s: "dot", note: "D4", db: -20 },
    { f: T.houses + 12, s: "pluck", note: "D4", db: -28 }, { f: T.houses + 17, s: "pluck", note: "F#4", db: -28 }, { f: T.name + 4, s: "air", len: 16, db: -32 }, { f: T.name + 22, s: "glass", note: "A4", db: -27 },
    { f: T.pay + 26, s: "dot", note: "A4", db: -24 }, { f: T.fold + 2, s: "sheet", len: 10, db: -20 }, { f: T.fold + 9, s: "crease", note: "D4", db: -14 }, { f: T.fold + 11, s: "pluck", note: "D4", db: -20 },
  ],
};
