import { bar, circle, envelope, Film, fit, gate, Mark, openLetter, shareAt, widthOf } from "../kits/ink-line";

/** Word starts from the voice, in frames. */
const T = {
  once: -9, very: 27, letter: 47, round: 56, out: 74, gate: 89, front: 100, domain: 112, gone: 106, others: 132, fast: 218, hm: 246, back: 270,
  no: 291, o: 299, stop: 369, road: 402, own: 440, each: 490, hero: 511, morning: 548, sun: 556, came: 585, go: 603,
  houses: 630, name: 660, start: 701, co: 741, pay: 746, fold: 788, end: 840,
};
/** Every picture has its own place on the one sheet: `P(x, y)` takes a point as seen on screen to its place in the world. */
const stage = (ox: number, oy: number, z: number) => ({ z, k: 1 / z, v: [ox, oy, z] as [number, number, number], p: (x: number, y: number) => ({ x: ox + (x - 540) / z, y: oy + (y - 960) / z }) });
const A = stage(540, 960, 1), B = stage(540, -803, 0.3), N = stage(1232, -797, 0.26), C = stage(5600, 1500, 0.3), D = stage(10200, 1500, 0.3), E = stage(14400, 1500, 0.3);

const GW = 1700, GH = 2950, BRUSH = { pen: "brush" as const, dryBrush: 0.55 };
/** Letters on letters, in front of each other, quicker and quicker: x, y above the foot of the gate, turn. */
const HEAP: [number, number, number][] = [[-330, 250, -2], [340, 270, 4], [-60, 640, -7], [430, 720, 9], [-430, 800, 14], [180, 1010, -12], [-240, 1180, 6], [420, 1240, -18], [-20, 1480, 13], [-450, 1450, -23], [370, 1620, 21], [90, 1790, -9], [-300, 1740, 28], [30, 1240, -34], [300, 930, 26], [-640, -110, -19], [610, -190, 15], [-210, -330, 9], [260, -420, -13]];
const heap = (): Mark[] => [...HEAP.map(([x, y, rot], i) => ({ x, y, rot, at: Math.round(T.others + (T.fast - T.others) * (1 - Math.pow(1 - i / HEAP.length, 1.75))), len: Math.max(3, Math.round(15 - i * 1.4)), late: Math.floor((HEAP.length - 1 - i) / 2) })), { x: 40, y: -640, rot: 6, at: 233, len: 9, late: 0 }]
  .map((q, i) => ({ id: `heap${i}`, draw: envelope(760, 500), x: 540 + q.x, y: B.p(0, 1400).y - q.y, rot: q.rot, at: q.at, len: q.len, weight: 34, waver: 0.6 + i * 0.12, cover: true, back: { at: T.back + q.late, len: 9 } }));
const hut = (x: number, y: number, w: number, h: number, left = false) => { const s = left ? -1 : 1; return `L ${x} ${y} L ${x} ${y - h * 0.55} L ${x + (s * w) / 2} ${y - h} L ${x + s * w} ${y - h * 0.55} L ${x + s * w} ${y}`; };
/** Mail from a house: stands on the road and goes its way. */
const post = (id: string, at: number, from: number, to: number): Mark => ({ id, draw: envelope(150, 100), s: C.k, ...C.p(0, 0), at, len: 9, weight: 9 * C.k, cover: true, ride: { on: "road", at, len: 64, from, to, up: 58 * C.k } });

const NAME = fit("Mailinfra.co", 868, "letter"), W0 = widthOf("Mailinfra", "letter", NAME), CO = widthOf(".co", "letter", NAME) + 18, N_FOOT = 1340;
const LOOK = { paper: "#D9E0D3", ink: "#2A120B", dry: "#6E3F29", second: "#C2371B", secondDry: "#CC4A2C", hand: "letter", pen: "point" } as const;
const LEVEL = "M -150 1430 C 20 1430 -90 1090 60 1090 L 1040 1090 C 1170 1090 1060 1465 1200 1465 L 1290 1465";
/** Share of the hill at which one stands in the middle of the gate; the link from the road counts too. */
const CENTRE = 0.476;
const ROW = "M 60 1465 L 250 1465 L 250 1290 L 395 1130 L 540 1290 L 685 1130 L 830 1290 L 830 1465 L 1240 1463";
const NAMED = { write: "Mailinfra", ...E.p(540, 760), size: NAME * E.k };
/** The good letter: through the gate and far away; refused and back again; and later out of the first house. What is written on it goes with it. */
const GOOD = [{ at: T.gone, len: 34, curve: "hand" as const, ...B.p(540, 760), s: 0.002 }, { at: 344, len: 26, ...B.p(470, 1600), s: 1, rot: -5 }, { at: 470, len: 1, curve: "cut" as const, s: 0.01, rot: 0 }, { at: T.hero, len: 9, curve: "soft" as const, s: 0.75 }, { at: 572, len: 13, curve: "hand" as const, s: 0.002 }];

export const film: Film = {
  id: "262-english-ink-line",
  frames: T.end,
  look: LOOK,
  marks: [
    { id: "once", write: "Once,", x: 520, y: 560, size: 290, at: T.once, len: 30, eat: { at: T.out - 6, len: 14 } },
    // the gate, 880 px high on the screen, two strokes
    { id: "gate", draw: gate(GW, GH), x: 540, y: B.p(0, 1400).y, at: T.gate, len: 21, weight: 150, ...BRUSH },
    { id: "domain", write: "our domain", x: 540, y: B.p(0, 425).y, size: 124 * B.k, weight: 11.5 * B.k, at: T.domain, len: 22 },
    ...heap(),
    { id: "hm", write: "Hm.", ...B.p(535, 755), size: 175 * B.k, hand: "note", pen: "brush", ink: "second", at: T.hm, len: 9, back: { at: 284, len: 7 } },
    { id: "slash", draw: bar(GW, GH), x: 540, y: B.p(0, 1400).y, at: T.no, len: 7, weight: 165, ...BRUSH, ink: "second", curve: "even" },
    { id: "o", draw: circle(150, 205), ...N.p(795, N_FOOT - 212), s: N.k, ...BRUSH, weight: 165, ink: "second", at: T.o, len: 13 },
    { id: "stop", draw: [[0, 0], [16, 5]], ...N.p(986, N_FOOT - 22), at: T.stop, len: 3, weight: 170, pen: "round", ink: "second", waver: 0 },
    { id: "road", from: "stop", draw: `M 0 760 L 150 760 ${hut(170, 760, 210, 240)} L 700 760 C 1040 760 1040 1080 800 1080 ${hut(800, 1080, 170, 180, true)} L 330 1080 C 20 1080 20 1430 280 1430 ${hut(370, 1430, 300, 285)} L 1200 1430`, x: C.p(0, 0).x, y: C.p(0, 0).y, s: C.k, weight: 18 * C.k, at: T.road, len: 86, curve: "even" },
    { id: "level", from: "road", draw: LEVEL, ...D.p(0, 0), s: D.k, weight: 18 * D.k, at: T.morning - 16, len: 28, curve: "even" },
    { id: "again", draw: gate(890 * D.k, 640 * D.k), ...D.p(540, 1085), at: T.morning + 6, len: 17, weight: 150, ...BRUSH },
    // drawn first, but lies on top of the road later
    { id: "sheet", draw: envelope(900, 740, 0.22), x: 540, y: 1000, at: T.round, len: 20, weight: 22, cover: true, move: GOOD, ride: [{ on: "road", at: T.hero, len: 28, from: 0.896, to: 1, up: 83 * C.k }, { on: "level", at: T.hero + 28, len: 26, to: CENTRE, up: 83 * D.k }] },
    { id: "avery", write: "a very good", x: 535, y: 912, size: 136, weight: 12, at: T.very, len: 22, with: "sheet" },
    { id: "letter", write: "letter", x: 515, y: 1240, size: 280, at: T.letter, len: 17, with: "sheet" },
    { id: "own", write: "more domains", ...C.p(540, 440), size: 122 * C.k, weight: 11.5 * C.k, at: T.own, len: 26 },
    post("p1", T.each, 0.27, 0.352), post("p2", T.each + 11, 0.535, 0.65),
    { id: "theirs", write: "their inbox", ...D.p(540, 399), size: 128 * D.k, hand: "note", pen: "brush", ink: "second", weight: 12 * D.k, at: T.morning + 13, len: 17 },
    { id: "reply", draw: envelope(730, 540, 0.24), ...D.p(540, 850), s: D.k, weight: 20 * D.k, ink: "second", at: T.came, len: 12, cover: true, move: [{ at: 0, len: 1, curve: "cut", s: 0.42 }, { at: T.came + 8, len: 16, y: D.p(540, 792).y, s: 1 }] },
    { id: "yes", write: "Yes,", ...D.p(490, 815), size: 170 * D.k, hand: "note", pen: "brush", ink: "second", weight: 16 * D.k, at: T.go, len: 7 },
    { id: "goon", write: "go on.", ...D.p(560, 980), size: 170 * D.k, hand: "note", pen: "brush", ink: "second", weight: 16 * D.k, at: T.go + 7, len: 10 },
    { id: "row", draw: ROW, ...E.p(0, 0), s: E.k, weight: 18 * E.k, at: T.houses, len: 22, curve: "even", out: T.name + 18, becomes: [{ write: "M", align: "l", ...E.p(540 - W0 / 2, 760), size: NAME * E.k, at: T.name, len: 18, how: "glide", weight: 14 * E.k, match: [[shareAt({ draw: ROW, waver: 0 }, LOOK, 249), 0.01], [shareAt({ draw: ROW, waver: 0 }, LOOK, 831), 0.97]] }] },
    // from here on the pen writes: the M is there already
    { id: "name", ...NAMED, weight: 14 * E.k, at: T.name + 12, len: 26, shows: T.name + 18, move: [{ at: T.co - 6, len: 14, x: E.p(540 - CO / 2, 0).x }] },
    { id: "start", write: "Start free", ...E.p(540, 505), size: 106 * E.k, weight: 9.5 * E.k, at: T.start, len: 24 },
    { id: "co", write: ".co", align: "l", ...E.p(540 + W0 / 2 - CO / 2 + 18, 760), size: NAME * E.k, weight: 14 * E.k, at: T.co, len: 12 },
    { id: "pay", write: "Pay only when it works.", ...E.p(540, 990), size: 80 * E.k, weight: 8 * E.k, at: T.pay, len: 26 },
    // the one house left over: an open letter
    { id: "ground", from: "level", draw: "M 60 1465 L 1280 1465", x: E.p(0, 0).x, y: E.p(0, 0).y, s: E.k, weight: 18 * E.k, at: T.houses - 6, len: 24, curve: "even" },
    { id: "house", draw: openLetter(360, 238, 0.58), ...E.p(540, 1346), s: E.k, weight: 18 * E.k, waver: 0.4, at: T.name + 18, len: 18, becomes: [{ at: T.fold, len: 13, how: "glide", waver: 0.4, draw: envelope(360, 238, 0.55), ...E.p(540, 1346), s: E.k, weight: 18 * E.k }] },
    // the full stop of "No." comes back as a seal
    { id: "seal", draw: [[0, 0], [16, 5]], ...E.p(540, 1366), at: T.fold + 17, len: 3, weight: 44 * E.k, pen: "round", ink: "second", waver: 0 },
  ],
  camera: [
    { at: 0, v: A.v }, { at: T.out - 2, v: B.v, len: 26, curve: "hand" }, { at: T.no - 2, v: N.v, len: 20 },
    { at: T.road, v: C.v, len: 40, curve: "hand" }, { at: T.morning - 21, v: D.v, len: 34, curve: "hand" }, { at: T.houses + 4, v: E.v, len: 27, curve: "hand" },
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
    ...HEAP.map((_, i) => ({ f: Math.min(T.fast + 2, Math.round(T.others + (T.fast - T.others) * (1 - Math.pow(1 - i / HEAP.length, 1.75))) + Math.max(3, Math.round(15 - i * 1.4))), s: "tick", note: ["D4", "F4", "A4", "D5"][i % 4]!, db: -31 + i * 0.5, pan: i % 2 ? 0.3 : -0.3 })),
    { f: T.fast, s: "dot", note: "D3", db: -18 }, { f: T.hm, s: "dot", note: "E4", db: -25 }, { f: T.back, s: "swish", len: 15, db: -24 },
    { f: T.no, s: "swish", len: 7, db: -12 }, { f: T.no + 6, s: "deep", note: "D2", db: -12 }, { f: T.o, s: "swish", len: 12, db: -18 }, { f: T.stop, s: "stamp", note: "D2", db: -12 },
    { f: 368, s: "pat", note: "D3", db: -24 },
    { f: 427, s: "pluck", note: "D4", db: -26 }, { f: 451, s: "pluck", note: "F4", db: -26 }, { f: 474, s: "pluck", note: "Bb4", db: -26 },
    { f: T.each, s: "tick", note: "D4", db: -26 }, { f: T.each + 11, s: "tick", note: "F4", db: -26 }, { f: T.hero, s: "tick", note: "Bb4", db: -26 },
    { f: T.morning + 15, s: "thud", note: "D3", db: -20 }, { f: T.morning + 24, s: "thud", note: "A2", db: -19 }, { f: T.came + 9, s: "sheet", len: 14, db: -24 }, { f: T.came + 21, s: "pat", note: "G3", db: -20 }, { f: T.go + 17, s: "dot", note: "D4", db: -20 },
    { f: T.houses + 12, s: "pluck", note: "D4", db: -28 }, { f: T.houses + 17, s: "pluck", note: "F#4", db: -28 }, { f: T.name + 4, s: "air", len: 16, db: -32 }, { f: T.name + 17, s: "glass", note: "A4", db: -27 },
    { f: T.pay + 26, s: "dot", note: "A4", db: -24 }, { f: T.fold + 2, s: "sheet", len: 10, db: -20 }, { f: T.fold + 9, s: "crease", note: "D4", db: -14 }, { f: T.fold + 17, s: "stamp", note: "D3", db: -15 }, { f: T.fold + 19, s: "pluck", note: "D4", db: -22 },
  ],
};
