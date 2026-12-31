import { Film, Word } from "../kits/ribbed-glass/film";

/** Frames of the voice. */
export const T = { reply: 3, nahi: 14, subject: 37, line: 52, healthy: 89, copy: 106, bilkul: 129, fit: 146, ruko: 168, yeh: 201, domain: 227, cold: 255, invoices: 288, sab: 316, ek: 327, isiliye: 382, spam: 413, apart: 444, alag: 481, main: 520, aaram: 548, dekha: 580, inbox: 608, domains: 490, brand: 641, set: 693, free: 727, paise: 763, kaam: 801, end: 840 };
const LILAC = "#A99BC8", CREAM = "#FBF1DF", INDIGO = "#231942", RED = "#DC4326";
const ALL = { x: 540, y: 960, w: 1130, h: 2010 };
/** One pane parts into three; the main one comes out below. Rows of 210 with gaps of 36, twice that above the main one. */
const rows = [375, 621, 867], MAIN = 1159;
const shelves = [375, 621, 867, 1113], SHUT = T.set + 21;

export const film: Film = {
  id: "271-hinglish-ribbed-glass", frames: T.end, rest_from: T.paise, face: "gabarito",
  room: [{ at: 0, ground: LILAC, ink: INDIGO }],
  forms: [
    // the email: one sheet for the whole film
    { name: "email", kind: "slab", round: 30, keys: [
      { at: 0, x: 540, y: 860, w: 800, h: 1120, rot: -8, soft: 2, far: 70, color: CREAM }, { at: 0, y: 820, len: 34 },
      { at: T.cold - 14, y: 680, w: 1700, h: 1920, len: 30 }, { at: T.main - 11, y: -1300, len: 32, curve: "fall" },
      { at: T.dekha - 8, y: 2700, h: 1120, w: 860, rot: 0, far: 0, curve: "cut" }, { at: T.dekha - 7, y: 830, len: 26, curve: "glide" },
      { at: T.brand - 14, y: -800, len: 17, curve: "fall" }] },
    { name: "night", kind: "slab", round: 30, in: T.spam - 16, out: T.main, keys: [{ at: 0, x: 540, y: 2760, w: 1700, h: 1920, rot: -8, soft: 2, far: 70, color: INDIGO }, { at: T.spam - 16, y: 680, len: 24, curve: "glide" }, { at: T.apart - 9, y: 3100, len: 17, curve: "fall" }] },
    { name: "evening", kind: "disc", in: T.main, out: T.dekha + 10, keys: [{ at: 0, x: 540, y: 2300, r: 380, soft: 2, far: 70, color: CREAM }, { at: T.main - 2, y: 660, len: 32 }, { at: T.aaram - 4, y: 880, len: 40 }, { at: T.dekha - 7, y: 2400, len: 16, curve: "fall" }] },
    { name: "floor", kind: "slab", in: T.brand, keys: [{ at: 0, x: 540, y: 2700, w: 1700, h: 900, rot: -14, soft: 2, far: 80, color: CREAM }, { at: T.set - 2, y: 1960, len: 34 }, { at: T.free, y: 1890, len: 112, curve: "even" }] },
  ],
  words: [
    { say: "Reply", in: 0, out: T.subject - 1, x: 540, y: 640, size: 330, wght: 760, far: 44, how: "cut", keys: [{ at: 1, far: 9, len: 9, curve: "glide" }, { at: T.nahi + 9, far: 170, len: 20, curve: "fall" }], go: "cut" },
    { say: "nahi aa rahe?", in: 6, out: T.subject + 6, x: 540, y: 940, size: 118, wght: 640, front: true, how: "fade", go: "fade" },
    // the check-up: findings exist only in the lens
    { say: "Subject\nline", in: T.subject - 4, out: T.copy - 3, x: 200, y: 560, size: 168, wght: 740, lead: 0.92, align: "l", far: 18 },
    { say: "healthy.", in: T.healthy - 17, out: T.copy + 4, x: 600, y: 850, size: 140, wght: 740, through: "eye", how: "fade", go: "cut", last: T.healthy },
    { say: "Copy?", in: T.copy - 4, out: T.bilkul + 8, x: 510, y: 1180, size: 180, wght: 740, through: "eye", how: "cut", go: "cut" },
    { say: "Bilkul\nfit.", in: T.copy + 8, out: T.ruko + 8, x: 540, y: 640, size: 260, wght: 760, lead: 0.9, through: "eye", how: "cut", go: "cut", last: T.fit },
    { say: "Ruko.", in: T.ruko - 2, out: T.yeh, x: 540, y: 800, size: 340, wght: 800, front: true, how: "fade", go: "cut" },
    { say: "Yeh dekho.", in: T.yeh, out: T.domain, x: 540, y: 800, size: 172, wght: 760, front: true, how: "cut", go: "cut", last: T.yeh + 11 },
    { say: "domain", in: T.domain, out: T.invoices + 9, x: 0, y: 0, size: 208, wght: 760, on: "glass", how: "cut", go: "fade", keys: [{ at: T.cold - 12, y: -222, s: 0.45, len: 20 }] },
    { say: "ek hi domain", in: T.ek + 12, out: T.spam - 10, x: 0, y: -222, size: 94, wght: 760, on: "glass", how: "fade", go: "fade" },
    // whole alone, then two words in the same ribs
    { say: "cold email", in: T.cold - 3, out: T.spam + 12, x: 540, y: 378, size: 186, wght: 760, far: 0, color: RED, how: "fade", go: "cut", keys: [{ at: T.invoices + 7, y: 820, len: 27 }], facet: [{ at: 0, a: -1, b: 1 }, { at: T.sab + 8, b: 0.01, len: 22 }, { at: T.ek + 28, b: 0.5, len: 16 }, { at: T.ek + 44, b: -0.5, len: 18 }, { at: T.spam - 12, b: -1, len: 20 }] },
    { say: "invoices", in: T.invoices - 3, out: T.spam + 12, x: 540, y: 1222, size: 214, wght: 760, far: 0, how: "fade", go: "cut", keys: [{ at: T.sab + 1, y: 820, len: 28 }], facet: [{ at: 0, a: -0.01, b: 1 }, { at: T.ek + 28, a: 0.5, len: 16 }, { at: T.ek + 44, a: -0.5, len: 18 }, { at: T.spam - 12, a: 1, len: 20 }] },
    { say: "Spam", in: T.spam - 12, out: T.apart, x: 540, y: 800, size: 330, wght: 800, far: 0, color: CREAM, how: "cut", facet: [{ at: 0, a: 0, b: 0 }, { at: T.spam - 12, a: -1, b: 1, len: 20 }] },
    ...rows.map((y, i): Word => ({ say: "cold email", in: [T.apart, T.alag - 1, T.domains - 1][i]!, out: T.main + 22, x: 540, y, size: 160, wght: 760, color: RED, go: "cut", keys: [...(i ? [] : [{ at: 0, y: 593.3 }, { at: T.apart - 2, y, len: 24 }]), { at: T.main - 11, y: y - 1980, len: 32, curve: "fall" as const }] })),
    { say: "main domain", in: T.apart + 24, out: T.aaram - 9, x: 0, y: 0, size: 134, wght: 700, on: "glass", how: "fade", go: "fade" },
    { say: "aaram.", in: T.aaram + 1, out: T.dekha - 5, x: 0, y: 0, size: 260, wght: 760, on: "glass", how: "fade", go: "fade" },
    { say: "Dekha?", in: T.dekha - 7, out: T.inbox + 5, x: 540, y: 2270, size: 112, wght: 700, how: "cut", go: "fade", keys: [{ at: T.dekha - 7, y: 400, len: 26, curve: "glide" }] },
    { say: "Inbox.", in: T.dekha + 12, out: T.brand + 4, x: 526, y: 830, size: 296, wght: 800, color: RED, how: "cut", go: "cut", side: { lens: "again", keep: "right" }, keys: [{ at: T.brand - 14, y: -810, len: 17, curve: "fall" }] },
    { say: "Mailinfra", in: T.brand - 1, out: T.end, x: 540, y: 621, size: 226, wght: 800, how: "fade", front: true },
    // one line, two sentences: the lens reads the second into the place of the first
    { say: "Free mein start karo.", in: T.free - 3, out: T.kaam + 14, x: 540, y: 867, size: 80, wght: 640, how: "fade", go: "cut", side: { lens: "small print", keep: "right", by: 185 } },
    { say: "Paise tab, jab kaam kare.", in: T.paise - 12, out: T.end, x: 540, y: 867, size: 80, wght: 640, how: "cut", side: { lens: "small print", keep: "left", by: 112 }, last: T.kaam + 10 },
    { say: "mailinfra.co", in: T.free + 14, out: T.end, x: 540, y: 1113, size: 80, wght: 800, how: "fade", front: true },
  ],
  panes: [
    { name: "glass", still: true, out: T.dekha + 10, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, ...ALL, rib: 72 }, { at: T.yeh - 1, x: 540, y: 800, w: 864, h: 620, len: 32 },
      { at: T.apart - 2, y: MAIN, h: 230, len: 26 }, { at: T.main - 2, y: 820, h: 400, len: 26 }, { at: T.aaram - 13, angle: 90, w: 600, h: 1000, len: 28 }, { at: T.dekha - 7, y: 2400, len: 16, curve: "fall" }] },
    ...rows.map((y, i) => ({ name: `new ${i}`, still: true, in: T.apart - 2, out: T.main + 22, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, x: 540, y: 593.3 + i * 206.7, w: 864, h: 206.7, rib: 72 }, { at: T.apart - 2, y, h: 210, len: 24 }, { at: T.main - 11, y: y - 1980, len: 32, curve: "fall" as const }] })),
    // the four rows once more, now in order: they come from both sides and close up to the glass of the first frame
    ...shelves.map((y, i) => ({ name: `set ${i}`, still: true, in: T.brand, out: SHUT, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, x: i % 2 ? 1560 : -480, y, w: 864, h: 210, rib: 72 }, { at: T.brand + 5 + i * 3, x: 540, len: 26, curve: "glide" as const }, { at: T.set - 6, y: 206 + i * 502.5, w: 1152, h: 502.5, len: 26 }] })),
    { name: "whole", still: true, in: SHUT, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, ...ALL, w: 1152, rib: 72 }, { at: SHUT + 2, light: 0.55, len: 24 }, { at: T.kaam - 6, power: 0, light: 0, stain: 0, len: 28 }] },
  ],
  lenses: [
    { name: "eye", edge: INDIGO, in: 24, out: T.yeh + 14, keys: [{ at: 0, x: 1500, y: 420, r: 360, mag: 1.08 }, { at: T.subject - 13, x: 480, y: 565, len: 22, curve: "glide" }, { at: T.healthy - 21, x: 600, y: 850, r: 325, mag: 1.12, len: 18 }, { at: T.copy - 9, x: 510, y: 1180, r: 290, len: 16 }, { at: T.bilkul - 9, x: 540, y: 640, r: 420, mag: 1.1, len: 18 }, { at: T.ruko - 13, x: 1130, y: 1230, r: 270, len: 15 }, { at: T.yeh - 2, x: 1500, len: 14, curve: "fall" }] },
    { name: "again", edge: INDIGO, in: T.dekha, out: T.brand + 4, keys: [{ at: 0, x: 1400, y: 820, r: 250, mag: 1.2 }, { at: T.dekha + 2, x: 900, len: 20, curve: "glide" }, { at: T.inbox - 12, x: -300, len: 34 }] },
    { name: "small print", edge: INDIGO, in: T.paise - 16, out: T.end, keys: [{ at: 0, x: -240, y: 867, r: 150, mag: 1.3 }, { at: T.paise - 14, x: 1290, len: 54 }] },
  ],
  grounds: [["lilac", 0]],
  bed: [{ from: 0, to: 166, chord: ["E2", "B2", "G3"], db: -36, fade: 24, fall: 6 }, { from: 200, to: 400, chord: ["C2", "G2", "E3"], db: -36, fade: 24, fall: 14 }, { from: 440, to: 650, chord: ["A1", "E2", "C3"], db: -36, fade: 30 }, { from: 640, to: T.end, chord: ["E2", "B2", "G#3"], db: -35, fade: 24 }],
  sounds: [
    { f: 8, s: "glass", note: "B4", db: -27 }, { f: 27, s: "drag", len: 14, db: -32 }, { f: T.healthy - 3, s: "glass", note: "E4", db: -25 }, { f: T.copy - 1, s: "tick", note: "G4", db: -27 }, { f: T.fit - 3, s: "glass", note: "B4", db: -24 },
    { f: T.ruko, s: "tap", note: "E3", db: -20 }, { f: T.yeh + 14, s: "drag", len: 28, db: -27 }, { f: T.domain, s: "thud", note: "C3", db: -21 },
    { f: T.cold, s: "tick", note: "G4", db: -27 }, { f: T.invoices, s: "tick", note: "E4", db: -27 }, { f: T.ek + 10, s: "draw", note: "G4", to: "F4", len: 24, db: -29 }, { f: T.spam, s: "deep", note: "C2", db: -19 },
    { f: T.apart + 10, s: "drag", len: 22, db: -28 }, ...rows.map((_, i) => ({ f: [T.apart + 4, T.alag, T.domains][i]!, s: "tick", note: ["A4", "C5", "E5"][i], db: -25 })),
    { f: T.main + 14, s: "tap", note: "A3", db: -25 }, { f: T.aaram + 4, s: "air", len: 26, db: -27 }, { f: T.aaram + 20, s: "thud", note: "A2", db: -24 },
    { f: T.inbox, s: "glass", note: "E5", db: -21 }, { f: T.brand, s: "pluck", note: "E4", db: -22 }, ...shelves.map((_, i) => ({ f: T.brand + 14 + i * 3, s: "tick", note: ["E4", "G#4", "B4", "E5"][i], db: -25, pan: -0.45 + i * 0.3 })),
    { f: T.free, s: "tap", note: "B3", db: -26 }, { f: T.paise + 8, s: "draw", note: "B4", to: "E5", len: 36, db: -32 }, { f: T.kaam + 18, s: "glass", note: "E4", db: -22 },
  ] as Film["sounds"],
};
