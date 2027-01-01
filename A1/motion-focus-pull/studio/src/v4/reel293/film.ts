import { disc, Film, fit, letterAt, Thing } from "../kits/focus-pull";

/** Raat ke do baje. The nearer he looks, the larger the light behind him; the day he looks up, it is the full stop of a line. */
const T = { dev: 53, term: 83, plan: 114, simple: 125, list: 152, main: 216, bounce: 268, spam: 301, inv: 333, nahi: 360, cold: 404, alag: 438, late: 485, ek: 542, pull: 564, reply: 590, setup: 647, brand: 672, karta: 688, free: 713, start: 735, paise: 754, land: 789, end: 840 };
const FACE = "outfit", LIGHT = "#5C93A8";

/** The far line, and its full stop, which is the light. */
const LINE = 54, stopOf = letterAt("reply aaya.", 9, FACE, LINE, { align: "r" });
const MOON = { x: 800, y: 470 };
/** The address: the same light is its dot. */
const NAME = { x: 94, y: 872, size: fit("Mailinfra.co", 890, FACE) }, L = { align: "l" as const };
const dotOf = letterAt("Mailinfra.co", 9, FACE, NAME.size, L), cOf = letterAt("Mailinfra.co", 10, FACE, NAME.size, L);

/** The list: towns, each with its light. Out of focus only the lights are left. */
const towns: [string, number, number, number][] = [
  ["Delhi", 130, 320, 0], ["Jaipur", 560, 290, 1], ["Surat", 90, 470, 1], ["Indore", 250, 610, 0], ["Nagpur", 690, 620, 1],
  ["Pune", 110, 1110, 1], ["Kochi", 500, 1090, 0], ["Patna", 800, 1150, 1], ["Bhopal", 300, 1250, 0], ["Lucknow", 640, 1290, 0],
  ["Guwahati", 90, 1400, 1], ["Chennai", 480, 1440, 1], ["Mysuru", 800, 1460, 0], ["Kanpur", 240, 1580, 0], ["Goa", 650, 1620, 1], ["Agra", 110, 1750, 0], ["Shimla", 470, 1780, 1],
];
const list: Thing[] = towns.flatMap(([n, x, y, late], i) => {
  const off = (late ? T.spam + 2 : T.bounce + 2) + (i % 3) * 2;
  return [
    { id: `t${i}`, text: n, seen: "list", x: x + 30, y: y + 17, size: 50, z: 3.5, align: "l" as const, ink: "soft", in: T.list - 8, gather: 14, out: T.main + 8, scatter: 10, set: true },
    { id: `l${i}`, form: disc(9), seen: "list", x, y, z: 3.5, ink: LIGHT, lamp: 0.34, in: T.list - 8, gather: 14, out: off + 8, scatter: 8, set: true },
  ];
});
/** Lights that come on again: frame, x, y as seen from a pose. */
const lamps = (name: string, seen: string, z: number, out: number, all: [number, number, number][]): Thing[] =>
  all.map(([at, x, y], i) => ({ id: `${name}${i}`, form: disc(9), seen, x, y, z, ink: LIGHT, lamp: 0.36, in: at, gather: 12, ...(out < T.end ? { out, scatter: 16 } : {}), set: true }));

export const film: Film = {
  id: "293-hinglish-focus-pull",
  frames: T.end,
  look: { ground: [[0, "#0D3145", "#061A27"]], light: [700, 560, 1500], ink: "#F7E8CC", soft: "#B9C6C2", accent: "#F5A32B", face: FACE, clear: 0.95 },
  lens: { mm: 85, blades: 0, breath: 0.4 },
  poses: {
    home: {}, home2: { z: 0.05 }, desk: { z: 0.5 }, plan: { z: 1 }, plan2: { z: 1.03 }, list: { z: 1.9 }, main: { z: 2 }, dark: { z: 2.2 }, dark2: { z: 2.26 },
    stack: { z: 2.5 }, apart: { y: 119, z: 2.5 }, late: { y: 119, z: 2.9 }, late2: { y: 119, z: 2.95 },
    line: { show: "reply", x: 515, y: 800, d: 4.25 }, line2: { show: "reply", x: 515, y: 800, d: 4.05 },
    brand: { show: "light", x: 800, y: 385, d: 3.4 }, brand2: { show: "light", x: 800, y: 385, d: 3.385 },
  },
  things: [
    { id: "reply", text: "reply aaya", x: MOON.x + stopOf.x - 0.085 * LINE - stopOf.w / 2, y: MOON.y - stopOf.y, size: LINE, z: 14, align: "r", in: T.pull + 6, gather: 18, out: T.setup, scatter: 14, last: T.reply + 14 },
    { id: "light", form: disc(stopOf.w / 2), x: MOON.x, y: MOON.y, z: 14, ink: "accent", lamp: 0.5, set: true,
      move: [{ at: T.land - 26, len: 26, seen: "brand", x: NAME.x + dotOf.x, y: NAME.y + dotOf.y, z: 0.55, s: dotOf.w / stopOf.w, curve: "glide" }] },
    { id: "raat", text: "Raat ke\ndo baje.", x: 92, y: 930, size: 250, z: 1.5, align: "l", lead: 0.94, track: -14, out: T.dev, scatter: 10 },
    { id: "dev", text: "Ek developer.", seen: "desk", x: 84, y: 860, size: 142, z: 1, align: "l", track: -8, in: T.dev - 14, gather: 14, out: T.plan - 2, scatter: 10 },
    { id: "term", text: "Ek\nterminal.", seen: "desk", x: 996, y: 1030, size: 218, z: 0.72, align: "r", lead: 0.94, track: -10, in: T.term - 14, gather: 14, out: T.plan - 2, scatter: 10 },
    { id: "plan", text: "Plan", seen: "plan", x: 540, y: 1030, wide: 870, z: 0.5, track: -14, in: T.plan - 13, gather: 13, out: T.list + 3, scatter: 12 },
    { id: "simple", text: "simple tha.", seen: "plan", x: 968, y: 1200, size: 146, z: 0.5, align: "r", track: -8, in: T.simple - 12, gather: 12, out: T.list + 3, scatter: 12 },
    { id: "poori", text: "poori list pe\ncold email.", seen: "list", x: 540, y: 810, size: 150, z: 3.5, lead: 1, track: -8, in: T.list - 14, gather: 16, out: T.main + 4, scatter: 12 },
    ...list,
    { id: "main", text: "Company ke\nmain\ndomain se.", seen: "main", x: 84, y: 700, size: 166, z: 0.8, align: "l", lead: 1.02, track: -9, in: T.main - 12, gather: 14, out: T.bounce - 1, scatter: 12 },
    // comes back at us out of the list
    { id: "bounce", text: "Bounce.", seen: "main", x: 560, y: 840, size: 62, z: 3.3, track: -10, in: T.bounce - 12, gather: 8, out: T.spam + 2, scatter: 12, move: [{ at: T.bounce - 11, len: 14, x: 540, y: 860, z: 0.8 }] },
    // and this one never does
    { id: "spam", text: "Spam.", seen: "main", x: 540, y: 980, size: 300, z: 0.8, track: -12, in: T.spam - 9, gather: 10, out: T.inv + 2, scatter: 10, move: [{ at: T.spam + 11, len: 28, x: 560, y: 900, z: 8, curve: "fall" }] },
    // tries to leave, and cannot
    { id: "inv", text: "Ab invoices bhi", seen: "dark", x: 84, y: 1070, size: 128, z: 1.3, align: "l", track: -6, in: T.inv - 13, gather: 14, out: T.cold - 2, scatter: 16, move: [{ at: T.inv + 18, len: 9, z: 1.9, curve: "hand" }, { at: T.nahi, len: 9, z: 1.3 }] },
    { id: "nahi", text: "nahi ja rahe.", seen: "dark", x: 84, y: 1212, size: 128, z: 1.3, align: "l", track: -6, in: T.nahi - 8, gather: 13, out: T.cold - 2, scatter: 16 },
    // one behind the other: one domain. From lower down: three.
    { id: "cold", text: "Cold email ke liye", seen: "stack", x: 84, y: 985, size: 100, z: 1, align: "l", track: -4, in: T.cold - 12, gather: 16, out: T.late - 1, scatter: 10 },
    { id: "d1", text: "alag domain", seen: "stack", x: 84, y: 1145, size: 158, z: 1, align: "l", track: -8, in: T.alag - 18, gather: 14, out: T.late - 1, scatter: 10 },
    { id: "d2", text: "alag domain", seen: "stack", x: 84, y: 1145, size: 158, z: 1.67, align: "l", track: -8, in: T.alag - 4, gather: 14, out: T.late - 1, scatter: 10 },
    { id: "d3", text: "alag domain", seen: "stack", x: 84, y: 1145, size: 158, z: 5, align: "l", track: -8, in: T.alag - 2, gather: 18, out: T.late - 1, scatter: 10 },
    ...lamps("a", "apart", 9, T.reply - 2, [[T.alag + 2, 260, 1330], [T.alag + 16, 820, 1420], [T.alag + 30, 470, 1560]]),
    { id: "late", text: "Do hafte\nbaad,", seen: "late", x: 84, y: 900, size: 208, z: 0.62, align: "l", lead: 0.96, track: -11, in: T.late - 10, gather: 14, out: T.ek, scatter: 14 },
    { id: "ek", text: "sirf ek line:", seen: "late", x: 540, y: 1150, size: 166, z: 0.42, track: -8, in: T.ek - 15, gather: 14, out: T.pull + 12, scatter: 12 },
    // the end: the light is a dot once more
    { id: "setup", text: "Yeh poora setup", seen: "brand", x: NAME.x, y: 682, size: 82, z: 0.55, align: "l", in: T.setup - 3, gather: 10, out: T.free, scatter: 12 },
    { id: "brand", text: "Mailinfra", seen: "brand", x: NAME.x, y: NAME.y, size: NAME.size, z: 0.55, align: "l", in: T.brand - 16, gather: 16 },
    { id: "karta", text: "karta hai.", seen: "brand", x: NAME.x, y: 1000, size: 82, z: 0.55, align: "l", in: T.karta - 15, gather: 14, out: T.free, scatter: 12 },
    { id: "co", text: "co", seen: "brand", x: NAME.x + cOf.x - cOf.w / 2, y: NAME.y, size: NAME.size, z: 0.55, align: "l", in: T.start - 8, gather: 14 },
    { id: "free", text: "Free mein start karo.", seen: "brand", x: NAME.x, y: 1032, size: 82, z: 0.55, align: "l", in: T.free - 6, gather: 14 },
    { id: "paise", text: "Paise tab, jab kaam kare.", seen: "brand", x: NAME.x, y: 1144, size: 72, z: 0.55, align: "l", in: T.paise - 10, gather: 14, last: T.land },
    ...lamps("e", "brand", 9, T.end, [[T.land + 2, 250, 1500], [T.land + 9, 760, 1400], [T.land + 16, 520, 1690], [T.land + 23, 930, 1640]]),
  ],
  focus: [
    { at: 0, z: 0.72 }, { at: 1, on: "raat", len: 14 },
    { at: T.dev - 8, on: "dev", len: 13 }, { at: T.term - 8, on: "term", len: 13 }, { at: T.plan - 9, on: "plan", len: 14 },
    { at: T.list - 10, on: "poori", len: 20 }, { at: T.main - 10, on: "main", len: 15 },
    { at: T.inv - 16, z: 1.3, len: 16 },
    { at: T.cold - 12, on: "d1", len: 16 }, { at: T.alag + 6, on: "d2", len: 12 }, { at: T.alag + 22, on: "d3", len: 12 },
    { at: T.late - 7, on: "late", len: 14 }, { at: T.ek - 11, on: "ek", len: 13 },
    { at: T.pull, on: "light", len: 27 },
    { at: T.setup - 12, on: "brand", len: 16 },
  ],
  stop: [{ at: 0, f: 1.4 }, { at: T.alag + 20, f: 6, len: 14 }, { at: T.late - 9, f: 1.4, len: 12 }],
  camera: [
    { at: 0, pose: "home" }, { at: 1, pose: "home2", len: 42, curve: "even" }, { at: T.dev - 12, pose: "desk", len: 24 }, { at: T.plan - 16, pose: "plan", len: 22 }, { at: T.plan + 6, pose: "plan2", len: 24 },
    { at: T.list - 7, pose: "list", len: 28 }, { at: T.main - 14, pose: "main", len: 26 },
    { at: T.spam + 12, pose: "dark", len: 24 }, { at: T.nahi + 8, pose: "dark2", len: 26 }, { at: T.cold - 18, pose: "stack", len: 22 }, { at: T.alag - 2, pose: "apart", len: 30 },
    { at: T.late - 12, pose: "late", len: 22 }, { at: T.ek - 34, pose: "late2", len: 50 },
    { at: T.reply - 3, pose: "line", len: 28 }, { at: T.reply + 20, pose: "line2", len: 18 }, { at: T.setup - 22, pose: "brand", len: 24 }, { at: T.brand, pose: "brand2", len: T.end - T.brand, curve: "even" },
  ],
  rest_from: T.paise,
  bed: [
    { from: 0, to: T.bounce - 4, chord: ["D3", "A3", "F4"], db: -39, fade: 24, fall: 8 },
    { from: T.spam + 12, to: T.cold - 10, chord: ["D2", "A2"], db: -37, fade: 20, fall: 14 },
    { from: T.cold, to: T.ek, chord: ["A#2", "F3", "D4"], db: -40, fade: 20, fall: 18 },
    // nothing under the long pull
    { from: T.reply + 6, to: T.brand, chord: ["F3", "C4", "A4"], db: -40, fade: 26, fall: 20 },
    { from: T.setup, to: T.land - 8, chord: ["C3", "G3", "E4"], db: -40, fade: 26, fall: 8 },
    { from: T.land, to: T.end, chord: ["F2", "C3", "A3"], db: -36, fade: 6, fall: 18 },
  ],
  sounds: [
    { f: 1, s: "ring", len: 11, note: "D3", db: -29 }, { f: 12, s: "lock", note: "A4", db: -24 },
    // nearer and nearer: each time a step lower
    { f: T.dev - 1, s: "lock", note: "F4", db: -25 }, { f: T.term, s: "lock", note: "D4", db: -24 },
    { f: T.plan + 1, s: "lock", note: "A3", db: -21 }, { f: T.plan + 1, s: "deep", note: "D2", db: -23 },
    { f: T.list + 1, s: "by", len: 24, pan: -0.2, db: -23 }, { f: T.list + 7, s: "lock", note: "A4", db: -26 },
    { f: T.main + 2, s: "lock", note: "D4", db: -24 },
    { f: T.bounce - 3, s: "by", len: 14, pan: 0.1, db: -24 }, { f: T.bounce, s: "thud", note: "D3", db: -18 },
    { f: T.bounce + 7, s: "tick", note: "A4", db: -30 }, { f: T.bounce + 11, s: "tick", note: "F4", db: -31 },
    { f: T.spam, s: "thud", note: "A2", db: -18 }, { f: T.spam + 9, s: "tick", note: "D4", db: -30 }, { f: T.spam + 13, s: "tick", note: "A3", db: -31 }, { f: T.spam + 22, s: "air", db: -30 },
    { f: T.inv, s: "lock", note: "D4", db: -26 }, { f: T.inv + 18, s: "drag", len: 9, db: -29 }, { f: T.nahi + 6, s: "thud", note: "D2", db: -18 },
    { f: T.cold + 2, s: "lock", note: "D4", db: -27 }, { f: T.alag - 2, s: "lock", note: "D4", db: -25 }, { f: T.alag + 14, s: "lock", note: "F4", db: -25 }, { f: T.alag + 30, s: "lock", note: "A4", db: -25 },
    { f: T.late + 4, s: "lock", note: "D4", db: -26 }, { f: T.ek + 2, s: "lock", note: "A3", db: -24 },
    // the eye looks up
    { f: T.pull, s: "ring", len: 23, note: "D3", db: -22 }, { f: T.reply - 2, s: "lock", note: "A4", db: -22 }, { f: T.reply - 1, s: "pluck", note: "C5", db: -21 }, { f: T.reply + 7, s: "pluck", note: "F5", db: -23 },
    { f: T.setup, s: "lock", note: "C4", db: -28 }, { f: T.brand, s: "lock", note: "G4", db: -25 }, { f: T.free + 4, s: "lock", note: "E4", db: -29 }, { f: T.start + 3, s: "lock", note: "G4", db: -28 }, { f: T.paise + 2, s: "lock", note: "C4", db: -29 },
    { f: T.land - 20, s: "ring", len: 18, note: "D3", db: -26 }, { f: T.land, s: "lock", note: "A4", db: -19 }, { f: T.land + 1, s: "pluck", note: "C5", db: -20 }, { f: T.land + 9, s: "pluck", note: "F5", db: -22 },
    { f: T.land + 16, s: "pluck", note: "A5", db: -29 }, { f: T.land + 23, s: "pluck", note: "C5", db: -30 }, { f: T.land + 30, s: "pluck", note: "F4", db: -30 },
  ],
};
