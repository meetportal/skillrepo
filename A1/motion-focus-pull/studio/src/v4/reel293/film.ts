import { disc, Film, fit, letterAt, Thing } from "../kits/focus-pull";

/** Raat ke do baje. The nearer he looks, the larger the light behind him; the day he looks up, it is the full stop of a line. */
const T = { dev: 53, term: 83, plan: 114, simple: 125, list: 152, main: 216, bounce: 268, spam: 301, inv: 333, nahi: 360, cold: 404, alag: 430, late: 485, ek: 542, pull: 564, reply: 590, setup: 647, brand: 672, karta: 688, free: 713, start: 735, paise: 754, land: 797, end: 840 };
const FACE = "outfit", LIGHT = "#5C93A8";

/** The far line, and its full stop, which is the light. */
const LINE = 54, stopOf = letterAt("reply aaya.", 9, FACE, LINE, { align: "r" });
const MOON = { x: 800, y: 470 };
/** The address: the same light is its dot. */
const NAME = { x: 94, y: 872, size: fit("Mailinfra.co", 890, FACE), z: 0.55 }, L = { align: "l" as const };
const BIG = fit("Mailinfra", 890, FACE);
const dotOf = letterAt("Mailinfra.co", 9, FACE, NAME.size, L), cOf = letterAt("Mailinfra.co", 10, FACE, NAME.size, L);

/** The list: towns, each with its light. Out of focus only the lights are left. */
const towns: [string, number, number, number][] = [
  ["Delhi", 130, 320, 0], ["Jaipur", 560, 290, 1], ["Surat", 90, 470, 1], ["Indore", 250, 610, 0], ["Nagpur", 690, 620, 1],
  ["Pune", 110, 1110, 1], ["Kochi", 500, 1090, 0], ["Patna", 800, 1150, 1], ["Bhopal", 300, 1250, 0], ["Lucknow", 640, 1290, 0],
  ["Guwahati", 90, 1400, 1], ["Chennai", 480, 1440, 1], ["Mysuru", 800, 1460, 0], ["Kanpur", 240, 1580, 0], ["Goa", 650, 1620, 1], ["Agra", 110, 1750, 0], ["Shimla", 470, 1780, 1],
];
/** All of them run into one: the main domain. Bounce: it bursts; eight hop and fall out of the picture. Spam: nine sink on a heap and go dull. */
const heap = [[300, 1610], [470, 1650], [640, 1600], [390, 1720], [560, 1740], [730, 1700], [480, 1560], [800, 1640], [250, 1700]] as const;
let heaped = 0;
const list: Thing[] = towns.flatMap(([n, x, y, late], i) => {
  const at = (late ? T.spam : T.bounce) + (i % 4), h = late ? heap[heaped++]! : [0, 0];
  const one = [{ at: T.main + 8 + ((i * 7) % 17), len: 20, x: 540, y: 1290, curve: "hand" as const }];
  return [
    { id: `t${i}`, text: n, seen: "list", x: x + 30, y: y + 17, size: 50, z: 3.5, align: "l" as const, ink: "soft", in: T.list - 8, gather: 14, out: T.main + 5, scatter: 10, set: true },
    { id: `l${i}`, form: disc(9), seen: "list", x, y, z: 3.5, ink: LIGHT, lamp: 0.34, in: T.list - 8, gather: 14, set: true,
      ...(late
        ? { out: T.cold, scatter: 16, move: [...one, { at: T.bounce + (i % 3), len: 12, x, y, curve: "soft" as const }, { at, len: 30, x: h[0], y: h[1], z: 3.5, curve: "glide" as const }], tint: [{ at: at + 6, len: 22, to: "#3E5661" }] }
        : { out: at + 40, move: [...one, { at, len: 12, x, y: y - 130, curve: "soft" as const }, { at: at + 12, len: 20, y: 2300, curve: "fall" as const }] }) },
  ];
});
/** One behind the other, each with its own light. */
const D = { x: 353, y: 1199, size: 112, track: -6 }, dStop = letterAt("alag domain.", 10, FACE, D.size, { align: "l", track: D.track });
const domains: Thing[] = ([["d1", 1, -18, 14, [230, 1450, 0]], ["d2", 1.67, -2, 12, [850, 1490, 3]], ["d3", 5, 2, 16, [520, 1660, 6]]] as const).flatMap(([id, z, at, gather, go]) => [
  { id, text: "alag domain", seen: "stack", x: D.x, y: D.y, size: D.size, track: D.track, z, align: "l" as const, in: T.alag + at, gather, out: T.late - 1, scatter: 10 },
  { id: `${id}light`, form: disc(dStop.w * 0.62), seen: "stack", x: D.x + dStop.x + 4, y: D.y - dStop.w * 0.62, z, ink: "#7FC0D6", lamp: 0.4, in: T.alag + at, gather, out: T.ek + 24, set: true,
    // the full stops stay when the words go: they are the lights of the two weeks, and sink before the last line
    tint: [{ at: T.late - 6, len: 24, to: LIGHT }], move: [{ at: T.late - 8, len: 26, seen: "late", x: go[0]!, y: go[1]!, z: 5, s: 1, curve: "glide" }, { at: T.late + 16, len: 40, x: go[0]!, y: go[1]! - 50, z: 9, curve: "even" }, { at: T.ek - 8 + go[2]!, len: 24, y: 2500, curve: "fall" }] },
]);
export const film: Film = {
  id: "293-hinglish-focus-pull",
  frames: T.end,
  look: { ground: [[0, "#0D3145", "#061A27"]], light: [700, 560, 1500], ink: "#F7E8CC", soft: "#B9C6C2", accent: "#F5A32B", face: FACE, clear: 0.95 },
  lens: { mm: 85, blades: 0, breath: 0.4 },
  poses: {
    home: {}, home2: { z: 0.05 }, desk: { z: 0.5 }, plan: { z: 1 }, plan2: { z: 1.02 }, list: { z: 1.9 }, main: { z: 2 }, dark: { z: 2.2 }, dark2: { z: 2.26 },
    stack: { z: 2.5 }, apart: { x: 40, y: 128, z: 2.75 }, late: { x: 40, y: 128, z: 2.95 }, late2: { x: 40, y: 128, z: 3 },
    line: { show: "reply", x: 515, y: 800, d: 4.5 }, line2: { show: "reply", x: 515, y: 800, d: 4.3 },
    brand: { show: "light", x: 690, y: 345, d: 3.4 }, brand2: { show: "light", x: 690, y: 345, d: 3.385 },
  },
  things: [
    { id: "reply", text: "reply aaya", x: MOON.x + stopOf.x - 0.085 * LINE - stopOf.w / 2, y: MOON.y - stopOf.y, size: LINE, z: 14, align: "r", in: T.pull + 6, gather: 18, out: T.setup, scatter: 14, last: T.reply + 14 },
    { id: "light", form: disc(stopOf.w / 2), x: MOON.x, y: MOON.y, z: 14, ink: "accent", lamp: 0.5, set: true,
      // it nearly goes out with the rest
      tint: [{ at: T.bounce + 2, len: 10, to: "#B87C2C" }, { at: T.spam + 4, len: 12, to: "#80582E" }, { at: T.nahi, len: 7, to: "#0D2F43" }, { at: T.alag + 2, len: 16, to: "accent" }],
      move: [{ at: T.free, len: 54, seen: "brand", x: 690, y: 430, z: 1.1, s: dotOf.w / stopOf.w, curve: "hand" },
        { at: T.land - 30, len: 30, seen: "brand", x: NAME.x + dotOf.x, y: NAME.y + dotOf.y, z: 0.55, s: dotOf.w / stopOf.w, curve: "hand" }] },
    { id: "raat", text: "Raat ke\ndo baje.", x: 92, y: 930, size: 250, z: 1.5, align: "l", lead: 0.94, track: -14, out: T.dev, scatter: 10 },
    { id: "dev", text: "Ek developer.", seen: "desk", x: 84, y: 760, size: 104, z: 1, align: "l", track: -6, in: T.dev - 14, gather: 14, out: T.plan - 2, scatter: 10 },
    { id: "term", text: "Ek terminal.", seen: "desk", x: 996, y: 1235, wide: 905, z: 0.72, align: "r", track: -10, in: T.term - 14, gather: 14, out: T.plan - 2, scatter: 10 },
    { id: "plan", text: "Plan", seen: "plan", x: 540, y: 1030, wide: 870, z: 0.36, track: -14, in: T.plan - 13, gather: 13, out: T.list - 1, scatter: 8 },
    { id: "simple", text: "simple tha.", seen: "plan", x: 968, y: 1200, size: 146, z: 0.36, align: "r", track: -8, in: T.simple - 12, gather: 12, out: T.list - 1, scatter: 8 },
    { id: "poori", text: "poori list pe\ncold email.", seen: "list", x: 540, y: 810, size: 150, z: 3.5, lead: 1, track: -8, in: T.list - 14, gather: 16, out: T.main + 4, scatter: 12 },
    ...list,
    { id: "main", text: "main domain", seen: "main", x: 84, y: 860, wide: 880, z: 0.8, align: "l", track: -9, in: T.main - 9, gather: 12, out: T.bounce - 1, scatter: 12 },
    { id: "comp", text: "Company ke", seen: "main", x: 84, y: 690, size: 96, z: 0.8, align: "l", track: -4, in: T.main - 12, gather: 12, out: T.bounce - 1, scatter: 12 },
    { id: "se", text: "se.", seen: "main", x: 84, y: 985, size: 96, z: 0.8, align: "l", track: -4, in: T.main - 6, gather: 12, out: T.bounce - 1, scatter: 12 },
    // comes back at us out of the list
    { id: "bounce", text: "Bounce.", seen: "main", x: 560, y: 840, size: 62, z: 3.3, track: -10, in: T.bounce - 12, gather: 8, out: T.spam + 2, scatter: 12, move: [{ at: T.bounce - 11, len: 14, x: 540, y: 860, z: 0.8 }] },
    // and this one never does
    { id: "spam", text: "Spam.", seen: "main", x: 996, y: 1180, size: 250, z: 0.8, align: "r", track: -12, in: T.spam - 9, gather: 10, out: T.inv + 2, scatter: 10, move: [{ at: T.spam + 12, len: 28, x: 700, y: 1420, z: 8, curve: "fall" }] },
    // tries to leave, and cannot
    { id: "inv", text: "Ab invoices bhi", seen: "dark", x: 84, y: 752, size: 120, z: 1.3, align: "l", track: -6, in: T.inv - 13, gather: 14, out: T.cold - 2, scatter: 12, move: [{ at: T.inv + 18, len: 9, z: 1.9, curve: "hand" }, { at: T.nahi, len: 9, z: 1.3 }] },
    { id: "nahi", text: "nahi", seen: "dark", x: 84, y: 1085, size: 390, z: 1.3, align: "l", track: -14, in: T.nahi - 9, gather: 12, out: T.cold - 2, scatter: 12 },
    { id: "ja", text: "ja rahe.", seen: "dark", x: 78, y: 1225, size: 120, z: 1.3, align: "l", track: -6, in: T.nahi - 2, gather: 11, out: T.cold - 2, scatter: 12 },
    // one behind the other: one domain. From lower down: three.
    { id: "cold", text: "Cold email ke liye", seen: "stack", x: 353, y: 1060, size: 84, z: 1, align: "l", track: -4, in: T.cold - 12, gather: 16, out: T.alag + 19, scatter: 11 },
    ...domains,
    { id: "late", text: "Do hafte\nbaad,", seen: "late", x: 84, y: 900, size: 208, z: 0.62, align: "l", lead: 0.96, track: -11, in: T.late - 10, gather: 14, out: T.ek, scatter: 14 },
    { id: "ek", text: "sirf ek line:", seen: "late", x: 540, y: 1095, size: 166, z: 0.42, track: -8, in: T.ek - 15, gather: 14, out: T.pull + 8, scatter: 8 },
    // the end: the light is a dot once more
    { id: "setup", text: "Yeh poora setup", seen: "brand", x: NAME.x, y: 640, size: 82, z: 0.55, align: "l", in: T.setup - 3, gather: 10, out: T.free, scatter: 12 },
    // comes to us out of the distance, as the reply did; makes room when the address is said
    { id: "brand", text: "Mailinfra", seen: "brand", x: 330, y: 800, size: BIG * 0.3, z: 2.4, align: "l", in: T.brand - 24, gather: 12, move: [{ at: T.brand - 23, len: 22, x: NAME.x, y: NAME.y, z: NAME.z, size: BIG, curve: "glide" }, { at: T.land - 34, len: 18, size: NAME.size, curve: "glide" }] },
    { id: "karta", text: "karta hai.", seen: "brand", x: NAME.x, y: 1000, size: 82, z: 0.55, align: "l", in: T.karta - 15, gather: 14, out: T.free, scatter: 12 },
    { id: "co", text: "co", seen: "brand", x: NAME.x + cOf.x - cOf.w / 2, y: NAME.y, size: NAME.size, z: NAME.z, align: "l", in: T.land - 26, gather: 14 },
    { id: "free", text: "Free mein start karo.", seen: "brand", x: NAME.x, y: 1036, size: 80, z: 0.55, align: "l", in: T.free - 6, gather: 14 },
    { id: "paise", text: "Paise tab, jab kaam kare.", seen: "brand", x: NAME.x, y: 1146, size: 80, z: 0.55, align: "l", in: T.paise - 10, gather: 14, last: T.land },
    // three full stops, one step lower each, and they open
    ...[0, 1, 2].map((i): Thing => ({ id: `e${i}`, form: disc(12), seen: "brand", x: 235 + i * 305, y: 1480 + i * 85, z: 0.56, ink: "#7FC0D6", lamp: 0.4, in: T.land + 2 + i * 7, gather: 5, set: true, tint: [{ at: T.land + 6 + i * 7, len: 20, to: LIGHT }], move: [{ at: T.land + 5 + i * 7, len: 24, x: 235 + i * 305, y: 1480 + i * 85, z: 1.35, curve: "hand" }] })),
  ],
  focus: [
    { at: 0, z: 0.72 }, { at: 1, on: "raat", len: 14 },
    { at: T.dev - 8, on: "dev", len: 13 }, { at: T.term - 8, on: "term", len: 13 }, { at: T.plan - 9, on: "plan", len: 14 },
    { at: T.list - 10, on: "poori", len: 20 }, { at: T.main - 10, on: "main", len: 15 },
    { at: T.inv - 16, z: 1.3, len: 16 },
    { at: T.cold - 12, on: "d1", len: 16 }, { at: T.alag + 6, on: "d2", len: 12 }, { at: T.alag + 22, on: "d3", len: 12 },
    { at: T.late - 7, on: "late", len: 14 }, { at: T.ek - 11, on: "ek", len: 13 },
    { at: T.pull, on: "light", len: 27 },
    { at: T.setup - 12, on: "setup", len: 16 },
  ],
  stop: [{ at: 0, f: 1.4 }, { at: T.alag + 20, f: 9, len: 14 }, { at: T.late - 9, f: 1.4, len: 12 }],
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
    { f: T.main + 20, s: "drag", len: 22, db: -32 }, { f: T.bounce - 3, s: "by", len: 14, pan: 0.1, db: -24 }, { f: T.bounce, s: "thud", note: "D3", db: -18 },
    { f: T.bounce + 1, s: "tick", note: "A4", db: -29 }, { f: T.bounce + 3, s: "tick", note: "F4", db: -29 }, { f: T.bounce + 10, s: "by", len: 20, db: -29 },
    { f: T.spam, s: "thud", note: "A2", db: -18 }, { f: T.spam + 17, s: "pat", note: "D3", db: -30 }, { f: T.spam + 20, s: "pat", note: "A2", db: -29 }, { f: T.spam + 24, s: "pat", note: "D3", db: -31 },
    { f: T.inv, s: "lock", note: "D4", db: -26 }, { f: T.inv + 18, s: "drag", len: 9, db: -29 }, { f: T.nahi + 2, s: "thud", note: "D2", db: -17 }, { f: T.nahi + 4, s: "click", db: -27 },
    { f: T.cold + 2, s: "lock", note: "D4", db: -27 }, { f: T.alag - 2, s: "lock", note: "D4", db: -25 }, { f: T.alag + 14, s: "lock", note: "F4", db: -25 }, { f: T.alag + 30, s: "lock", note: "A4", db: -25 },
    { f: T.late + 4, s: "lock", note: "D4", db: -26 }, { f: T.ek + 2, s: "lock", note: "A3", db: -24 },
    // the eye looks up
    { f: T.pull, s: "ring", len: 23, note: "D3", db: -22 }, { f: T.reply - 2, s: "lock", note: "A4", db: -22 }, { f: T.reply - 1, s: "pluck", note: "C5", db: -21 }, { f: T.reply + 7, s: "pluck", note: "F5", db: -23 },
    { f: T.setup, s: "lock", note: "C4", db: -28 }, { f: T.setup + 4, s: "by", len: 22, db: -27 }, { f: T.setup + 14, s: "tick", note: "C5", db: -31 }, { f: T.setup + 18, s: "tick", note: "E4", db: -30 }, { f: T.brand - 3, s: "lock", note: "G4", db: -22 }, { f: T.free + 4, s: "lock", note: "E4", db: -29 }, { f: T.land - 24, s: "lock", note: "G4", db: -28 }, { f: T.paise + 2, s: "lock", note: "C4", db: -29 },
    { f: T.land - 26, s: "ring", len: 24, note: "D3", db: -26 }, { f: T.land, s: "lock", note: "A4", db: -19 }, { f: T.land + 1, s: "pluck", note: "C5", db: -20 }, { f: T.land + 9, s: "pluck", note: "F5", db: -22 },
    { f: T.land + 16, s: "pluck", note: "A4", db: -27 }, { f: T.land + 23, s: "pluck", note: "F4", db: -26 },
  ],
};
