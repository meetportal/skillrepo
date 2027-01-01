import { Change, Film, Ring, Turn, XY, fitSize, layout, startX } from "../kits/type-rings";

// Kismat pe nahi. One wheel is spun again and again; seen whole it has no good word on it. So the wheel itself is changed.
export const T = {
  jua: 29, ek: 63, poori: 94, spam: 142, again: 168, blocked: 194, again2: 221, invoice: 255, gaya: 270,
  whole: 284, kismat: 327, nahi: 341, roll: 374, stand: 414, teen: 435, roz: 478, safe: 518,
  out: 548, inbox: 600, reply: 648, name: 681, brand: 697, small: 717, go: 738, stop: 763, free: 740, pay: 771, end: 840,
};
const look = { ground: "#F47C60", ink: "#171C49", quiet: "#92B3CC", accent: "#CF3A17", floor: "#C04B37", navy: "#171C49", peach: "#FFE0D1", dim: "#434A83", ghost: "#292F68", mid: "#9A98C4", ice: "#CFE5F1", hub: "#212760", hub2: "#DDEEF7", font: "familjen", wght: 700 };

export const R = 1000;                       // every wheel
const WIDE = 0.485, NEAR = 1.8, CX: XY = [540, 820];
const deg = (d: number) => (d / R) * (180 / Math.PI);   // a wheel that rolls this far turns this much
const FAR = 2800, HIT = 382;                 // the new wheel comes from FAR away and meets the old one on this frame
const bad = ["spam.", "phir se.", "blocked.", "phir se.", "invoice", "bhi gaya."];
const rimSize = fitSize({ look }, "bhi gaya.", 462);
const rim: Omit<Ring, "name" | "items"> = { r: 496, size: rimSize, set: "spoke", read: "right" };
const hub = (name: string, say: string, r: number, size: number, extra: Partial<Ring> = {}): Ring => ({ name, r, size, items: [say], ...extra });

// the name: the wheel is its last letter
const NAME = "mailinfra.co", nameSize = fitSize({ look }, NAME, 900, { track: -0.02 });
const line = layout(NAME, { size: nameSize, font: look.font, wght: look.wght, track: -0.02 }), x0 = startX(line, 540), o = line.glyphs[line.glyphs.length - 1]!;
const rO = (o.x1 - o.x0) / 2 + 0.5, oX = x0 + (o.x0 + o.x1) / 2, BASE = 840, START = x0 - rO - 10;
export const END = { line, x0, base: BASE, rO, oX };
const away = (rings: string[], at: number, len: number, by: number, curve: Turn["curve"]): Turn[] => rings.map((ring) => ({ at, ring, by, len, curve }));
const DAYS = [0, 7, 14, 21, 28].map((d) => T.roz + d), SPINS = [584, 600, 616, 632];
const HOP = T.pay + 34;
const OLD = ["wheel", "core", "rim"], NEW = ["wheel2", "core2", "rim2"];

export const film: Film = {
  id: "281-hinglish-type-rings", frames: T.end, look, voice: true,
  discs: [
    { name: "wheel", r: R, color: "navy", show: [0, T.stand + 6] }, { name: "core", r: 200, color: "navy", show: [0, T.stand + 6] },
    { name: "wheel2", r: R, color: "ice", at: [-FAR, 0], show: [T.roll - 8, T.end] }, { name: "core2", r: 430, color: "ice", at: [-FAR, 0], show: [T.roll - 8, T.end] },
  ],
  rings: [
    { ...rim, name: "rim", items: [...bad, ...bad, ...bad.slice(0, 4), { say: "invoice", color: "ground", keep: T.invoice - 18 }, { say: "bhi gaya.", color: "ground", keep: T.invoice - 18 }], color: "peach", quiet: "ghost", show: [0, T.stand + 6] },
    { ...rim, name: "rim2", items: Array.from({ length: 18 }, (_, i) => (i === 5 ? { say: "reply", color: "accent", keep: T.reply - 9 } : i === 6 ? { say: "aa gaya.", color: "accent", keep: T.reply + 6 } : "inbox.")), color: "quiet", quiet: "quiet", at: [-FAR, 0], show: [T.roll - 8, T.end] },
    hub("jua", "jua?", 338, 162, { read: "bottom", color: "ground", show: [0, 80] }),
    hub("ek", "ek domain,", 398, 94, { color: "peach", show: [58, 150] }), hub("poori", "poori list,", 270, 86, { color: "peach", show: [80, 150] }),
    // one domain parts into three; every day one small notch; then a limit
    ...["one", "two", "three"].map((name) => hub(name, "domain", 406, 146, { color: "ink", reads: false, show: [T.teen - 4, T.roz + 12] })),
    ...DAYS.map((at, i) => hub(`day${i}`, "roz", 335, [60, 82, 112, 152, 206][i]!, { color: "ink", part: 0, reads: false, show: [at, T.out + 8] })),
  ],
  bands: [{ name: "tyre", r: R - 1, w: 0, color: "ink", z: 3.5, show: [T.small, T.end] }, { name: "limit", r: 1300, w: 16, color: "accent", show: [T.safe - 10, T.name + 12] }],
  turns: [
    // chance
    { at: 0, ring: "rim", by: 126, curve: "cut", len: 1 }, { at: 1, ring: "rim", speed: 0.7, len: 1 }, { at: 2, ring: "rim", curve: "even", len: 96 }, { at: 98, ring: "rim", speed: -9, len: 20 }, { at: 118, ring: "rim", curve: "even", len: 4 }, { at: 122, ring: "rim", to: 0, curve: "brake", len: 22 },
    { at: T.again - 10, ring: "rim", to: 1, len: 12 }, { at: T.blocked - 14, ring: "rim", to: 8, dir: -1, len: 17, curve: "glide" },
    { at: T.again2 - 10, ring: "rim", to: 9, len: 12 }, { at: T.invoice - 14, ring: "rim", to: 16, dir: -1, len: 16, curve: "glide" }, { at: T.gaya - 5, ring: "rim", to: 17, len: 11 },
    { at: 0, ring: "jua", by: -100, curve: "cut", len: 1 }, { at: 2, ring: "jua", to: 0, len: 24, curve: "glide" }, { at: 47, ring: "jua", by: 70, len: 12, curve: "fall" },
    { at: 50, ring: "ek", by: -110, curve: "cut", len: 1 }, { at: 56, ring: "ek", to: 0, len: 17, curve: "glide" },
    { at: 80, ring: "poori", by: 120, curve: "cut", len: 1 }, { at: 82, ring: "poori", to: 0, len: 18, curve: "glide" },
    { at: T.whole, ring: "rim", by: -40, len: 66, curve: "hand" },
    // the old wheel goes, a new one comes; both roll on one floor
    { at: 350, ring: "rim", by: -12, len: 8, curve: "soft" }, { at: 358, ring: "rim", by: 12, len: 11, curve: "hand" }, ...away(OLD, 370, 12, -deg(124), "hand"),
    ...away(OLD, HIT, 34, deg(FAR + 124), "glide"),
    ...NEW.map((ring): Turn => ({ at: 0, ring, by: -deg(FAR), curve: "cut", len: 1 })), ...away(NEW, T.roll - 8, T.stand - T.roll + 8, deg(FAR), "hand"),
    // set up
    { at: T.teen + 8, ring: "two", by: 120, len: 26, curve: "glide" }, { at: T.teen + 8, ring: "three", by: -120, len: 26, curve: "glide" },
    ...DAYS.map((_, i): Turn => ({ at: 0, ring: `day${i}`, by: [-204, -165, -120, -66, 0][i]!, curve: "cut", len: 1 })),
    // every spin
    ...[...SPINS, T.reply].map((at, i): Turn => ({ at: at - 9, ring: "rim2", to: i + 1, len: 11 })), { at: T.reply + 6, ring: "rim2", to: 6, len: 12 }, { at: T.name + 2, ring: "rim2", by: -10, len: 22, curve: "glide" },
    ...away(["core2", "rim2"], T.small, T.go - T.small, -((540 - START) / (R * 0.12)) * 57.3, "hand"),
    ...away(["core2", "rim2"], T.go, T.stop - T.go, ((oX - START) / rO) * (180 / Math.PI), "hand"),
    { at: HOP, ring: ["rim2", "core2"], by: 90, len: 12 },
  ],
  changes: [
    { at: 47, ring: "jua", r: 760, len: 12, curve: "fall" }, { at: 114, ring: ["ek", "poori"], alpha: 0, len: 10, curve: "even" },
    { at: T.whole - 2, ring: "rim", quiet: "mid", color: "mid", len: 16, curve: "even" }, { at: T.whole, ring: "core", r: 420, len: 1, curve: "cut" },
    ...OLD.map((ring): Change => ({ at: 370, ring, pos: [-124, 0], len: 12, curve: "hand" })),
    ...OLD.map((ring): Change => ({ at: HIT, ring, pos: [FAR, 0], len: 34, curve: "glide" })),
    ...NEW.map((ring): Change => ({ at: T.roll - 8, ring, pos: [0, 0], len: T.stand - T.roll + 8, curve: "hand" })),
    { at: 100, ring: "rim", quiet: "dim", len: 14, curve: "even" }, { at: T.kismat - 6, ring: "rim", quiet: "dim", color: "dim", len: 12, curve: "even" },
    ...DAYS.map((at, i): Change => ({ at, ring: `day${i}`, part: 1, len: 5, curve: "even" })),
    { at: T.safe - 3, ring: "limit", r: 478, len: 11, curve: "soft" },
    { at: T.out - 4, ring: "limit", r: R - 8, len: 11, curve: "glide" }, { at: T.name - 2, ring: "limit", color: "ice", len: 10, curve: "even" }, { at: T.out - 4, ring: DAYS.map((_, i) => `day${i}`), alpha: 0, len: 7, curve: "even" },
    { at: T.teen - 18, ring: "rim2", alpha: 0, len: 9, curve: "even" }, { at: T.out, ring: "rim2", alpha: 1, len: 9, curve: "even" },
    { at: T.roz - 5, ring: ["one", "two", "three"], r: 1000, len: 14, curve: "fall" }, { at: T.safe - 1, ring: "day4", size: 240, len: 6, curve: "soft" }, { at: T.safe + 6, ring: "day4", size: 220, len: 9, curve: "soft" },
    ...DAYS.slice(0, 4).map((_, i): Change => ({ at: T.safe - 2, ring: `day${i}`, color: "quiet", len: 8, curve: "even" })),
    { at: T.teen - 18, ring: "core2", r: 175, len: 20 },
    { at: T.out - 2, ring: "rim2", color: "ink", len: 10, curve: "even" },
    { at: T.name - 2, ring: "rim2", color: "quiet", len: 8, curve: "even" }, { at: T.name, ring: "core2", r: 430, len: 1, curve: "cut" }, { at: T.small + 8, ring: "rim2", alpha: 0.75, len: 10, curve: "even" }, { at: T.go - 6, ring: "core2", r: 350, len: 8 }, { at: T.small + 4, ring: "tyre", r: 815, w: 370, len: 14 }, { at: T.small + 2, ring: "core2", color: "ground", len: 12, curve: "even" },
  ],
  views: [
    { at: 0, on: [0, 0], to: [540, 668], zoom: 1.9 },
    { at: 52, on: [0, 0], to: [540, 1150], zoom: 1.9, len: 22 },
    { at: 106, on: [496, 0], to: [104, 820], zoom: 1.5, len: 28 }, { at: T.blocked - 13, on: [496, 0], to: [104, 820], zoom: 1.65, len: 18 }, { at: T.invoice - 13, on: [496, 0], to: [104, 820], zoom: NEAR, len: 18 },
    { at: T.whole, on: [0, 0], to: CX, zoom: WIDE, len: 28 },
    { at: T.teen - 18, on: [0, 0], to: CX, zoom: 1, len: 22 },
    { at: T.out, on: [496, 0], to: [104, 820], zoom: NEAR, len: 26 },
    { at: T.name, on: [0, 0], to: CX, zoom: WIDE, len: 24 },
    { at: T.small, on: [0, 0], to: [START, BASE - rO], zoom: rO / R, len: T.go - T.small, curve: "hand" },
    { at: T.go, on: [0, 0], to: [oX, BASE - rO], zoom: rO / R, len: T.stop - T.go, curve: "hand" },
    // it works: one small hop
    { at: HOP, on: [0, 0], to: [oX, BASE - rO - 30], zoom: rO / R, len: 6, curve: "soft" }, { at: HOP + 6, on: [0, 0], to: [oX, BASE - rO], zoom: rO / R, len: 6, curve: "fall" },
  ],
  says: [
    { say: "Cold\nemail", x: 0, y: -14, size: 118, in: 0, out: 126, with: "core", grow: 200, color: "peach", lead: 0.84 },
    { say: "Asli\nkhiladi", x: 0, y: -28, size: 240, in: 300, out: T.kismat - 1, how: "rise", with: "core", grow: 420, color: "peach", lead: 0.92 },
    { say: "Kismat", x: 0, y: -28, size: 240, in: T.kismat - 1, out: T.stand + 1, with: "core", grow: 420, color: "peach" },
    { say: "pe nahi.", x: 0, y: 192, size: 240, in: T.nahi - 1, out: T.stand + 1, how: "rise", with: "core", grow: 420, color: "peach" },
    { say: "Nayi\nmachine.", x: 0, y: -26, size: 204, in: T.roll - 8, out: T.teen - 3, with: "core2", grow: 430, lead: 0.92 },
    { say: "Teen\nalag", x: 0, y: -12, size: 186, in: T.teen - 3, out: T.roz - 3, with: "core2", grow: 175, lead: 0.92 },
    { say: "thoda\nwarm-up.", x: 0, y: -12, size: 118, in: T.roz - 3, out: T.safe - 2, with: "core2", grow: 175, lead: 0.92 },
    { say: "Safe\nlimits.", x: 0, y: -12, size: 146, in: T.safe - 2, out: T.out + 1, leave: "fade", with: "core2", grow: 175, lead: 0.92 },
    { say: "Mailinfra", x: 0, y: 62, size: 204, in: T.brand - 8, out: T.small + 12, how: "rise", with: "core2", grow: 430 },
    { say: "Free mein start karo.", x: 540, y: 990, size: 78, in: T.free, how: "rise", color: "peach", ground: "floor" },
    { say: "Paise tab, jab kaam kare.", x: 540, y: 1106, size: 86, in: T.pay, how: "rise", color: "peach", ground: "floor" },
  ],
  rest_from: T.pay + 14, grounds: [["#F47C60", 0]], bed: [
    { from: 0, to: 116, chord: ["D2", "A2", "F3"], db: -41, bright: 0.28, fade: 16, fall: 12 },
    { from: 140, to: 292, chord: ["D2", "A2", "C3"], db: -44, bright: 0.2, fade: 24, fall: 10 },
    { from: 296, to: 380, chord: ["A#1", "F2", "D3"], db: -41, bright: 0.26, fade: 20, fall: 20 },
    { from: 404, to: 560, chord: ["G2", "D3", "A3"], db: -41, bright: 0.3, fade: 24, fall: 20 },
    { from: 600, to: 680, chord: ["C2", "G2", "E3"], db: -42, bright: 0.28, fade: 16, fall: 16 },
    { from: 676, to: 840, chord: ["D2", "A2", "F#3"], db: -39, bright: 0.32, fade: 24, fall: 30 },
  ],
  sounds: [
    { f: 0, s: "whirr", len: 40, note: "D3", db: -30 }, { f: 27, s: "notch", note: "F4", db: -20 },
    { f: 69, s: "notch", note: "A4", db: -20 }, { f: 97, s: "notch", note: "D5", db: -20 },
    { f: 98, s: "wheel", len: 44, rate: 26, end: 3, note: "A4", db: -23 }, { f: 98, s: "whirr", len: 40, note: "D2", db: -26 }, { f: 143, s: "lock", note: "D3", db: -13 }, { f: 143, s: "thud", note: "D2", db: -13 },
    { f: T.again - 2, s: "notch", note: "A4", db: -18 }, { f: T.blocked - 14, s: "wheel", len: 15, rate: 24, end: 8, note: "A4", db: -24 }, { f: T.blocked + 1, s: "lock", note: "C3", db: -13 }, { f: T.blocked + 1, s: "thud", note: "C2", db: -13 },
    { f: T.again2 - 2, s: "notch", note: "A4", db: -18 }, { f: T.invoice - 14, s: "wheel", len: 14, rate: 24, end: 8, note: "A4", db: -24 }, { f: T.invoice, s: "lock", note: "A#2", db: -13 }, { f: T.gaya + 2, s: "thud", note: "A#1", db: -9 },
    { f: T.whole, s: "air", len: 24, db: -27 }, { f: T.nahi, s: "tap", note: "D4", db: -18 },
    { f: 350, s: "wheel", len: 8, rate: 16, end: 8, note: "A4", db: -26 }, { f: 367, s: "tap", note: "D4", db: -20 },
    { f: T.roll - 6, s: "whirr", len: 48, note: "D2", db: -20 }, { f: HIT + 1, s: "thud", note: "D2", db: -8 }, { f: HIT, s: "rim", db: -23 }, { f: HIT + 4, s: "wheel", len: 28, rate: 18, end: 5, note: "D4", db: -26 }, { f: T.stand - 3, s: "lock", note: "G3", db: -14 },
    { f: T.teen - 2, s: "tap", note: "G4", db: -20 }, { f: T.teen + 8, s: "whirr", len: 22, note: "G2", db: -27 }, { f: T.teen + 25, s: "lock", note: "G3", db: -15 },
    ...["G4", "A4", "B4", "D5", "G5"].map((note, i) => ({ f: DAYS[i]! + 3, s: "notch", note, db: -21 })),
    { f: T.safe - 3, s: "air", len: 9, db: -25 }, { f: T.safe + 3, s: "lock", note: "D3", db: -11 },
    ...SPINS.map((f, i) => ({ f: f - 1, s: "lock", note: ["G3", "B3", "D4", "G4"][i]!, db: -16 })), { f: T.reply, s: "lock", note: "C4", db: -14 }, { f: T.reply + 14, s: "glass", note: "G4", db: -17 },
    { f: T.name, s: "air", len: 20, db: -28 }, { f: T.brand + 2, s: "pluck", note: "D3", db: -19 },
    { f: T.out - 3, s: "air", len: 16, db: -25 }, { f: T.small, s: "air", len: 20, db: -26 }, { f: T.go, s: "wheel", len: 26, rate: 30, end: 10, note: "A4", db: -24 }, { f: T.stop - 2, s: "lock", note: "D4", db: -13 },
    { f: T.pay + 3, s: "pluck", note: "A3", db: -22 }, { f: HOP + 11, s: "notch", note: "F#5", db: -17 }, { f: HOP + 11, s: "glass", note: "D4", db: -22 },
  ],
};

