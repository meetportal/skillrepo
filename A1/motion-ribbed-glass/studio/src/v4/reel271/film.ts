import { Film, Word } from "../kits/ribbed-glass/film";

/** Frames of the voice. */
export const T = { reply: 3, nahi: 14, subject: 37, line: 52, healthy: 89, copy: 106, bilkul: 129, fit: 146, ruko: 168, yeh: 201, domain: 227, cold: 255, invoices: 288, sab: 316, ek: 327, isiliye: 382, spam: 413, apart: 444, alag: 481, main: 520, aaram: 548, dekha: 580, inbox: 608, brand: 641, set: 693, free: 727, paise: 763, kaam: 801, end: 840 };
const LILAC = "#A99BC8", CREAM = "#FBF1DF", INDIGO = "#231942", RED = "#DC4326";
const ALL = { x: 540, y: 960, w: 1130, h: 2010 };
/** Three panes stand exactly over the width of the one they come from: 3 x 264 + 2 x 36 = 864 = twelve ribs. */
const three = [240, 540, 840];
/** Four panes of four ribs close up to one that fills the frame. */
const cols = [108, 396, 684, 972], SHUT = T.set + 12;

export const film: Film = {
  id: "271-hinglish-ribbed-glass", frames: T.end, rest_from: T.paise, face: "gabarito",
  room: [{ at: 0, ground: LILAC, ink: INDIGO }],
  forms: [
    // the email: one sheet for the whole film
    { name: "email", kind: "slab", round: 30, keys: [
      { at: 0, x: 540, y: 860, w: 800, h: 1120, rot: -8, soft: 2, far: 70, color: CREAM }, { at: 0, y: 820, len: 34 },
      { at: T.cold - 14, y: 680, w: 1700, h: 1920, len: 30 }, { at: T.main - 8, y: -1300, len: 26, curve: "fall" },
      { at: T.dekha - 8, y: 2700, h: 1120, w: 860, rot: 0, far: 0, curve: "cut" }, { at: T.dekha - 7, y: 830, len: 26, curve: "glide" },
      { at: T.brand - 17, y: -800, len: 18, curve: "fall" }] },
    { name: "night", kind: "slab", round: 30, in: T.spam - 16, out: T.main, keys: [{ at: 0, x: 540, y: 2760, w: 1700, h: 1920, rot: -8, soft: 2, far: 70, color: INDIGO }, { at: T.spam - 16, y: 680, len: 24, curve: "glide" }, { at: T.apart - 9, y: 3100, len: 17, curve: "fall" }] },
    { name: "evening", kind: "disc", in: T.main, out: T.dekha + 10, keys: [{ at: 0, x: 540, y: 2300, r: 380, soft: 2, far: 70, color: CREAM }, { at: T.main + 2, y: 660, len: 30, curve: "glide" }, { at: T.aaram - 4, y: 880, len: 40 }, { at: T.dekha - 7, y: 2400, len: 16, curve: "fall" }] },
    { name: "floor", kind: "slab", in: T.brand, keys: [{ at: 0, x: 540, y: 2700, w: 1700, h: 900, rot: -14, soft: 2, far: 80, color: CREAM }, { at: T.brand + 14, y: 1960, len: 46 }, { at: T.free, y: 1890, len: 112, curve: "even" }] },
  ],
  words: [
    { say: "Reply", in: 0, out: T.subject - 1, x: 540, y: 640, size: 330, wght: 760, far: 44, how: "cut", keys: [{ at: 1, far: 9, len: 9, curve: "glide" }, { at: T.nahi + 9, far: 170, len: 20, curve: "fall" }], go: "cut" },
    { say: "nahi aa rahe?", in: 6, out: T.subject + 6, x: 540, y: 940, size: 118, wght: 640, front: true, how: "fade", go: "fade" },
    { say: "Subject\nline", in: T.subject - 4, out: T.copy - 1, x: 200, y: 580, size: 190, wght: 740, lead: 0.92, align: "l", far: 15 },
    { say: "healthy.", in: T.subject + 7, out: T.copy - 1, x: 610, y: 960, size: 104, wght: 700, far: 60, color: RED, last: T.healthy },
    { say: "Copy?", in: T.copy - 9, out: T.bilkul + 1, x: 200, y: 1060, size: 200, wght: 740, align: "l", far: 15 },
    { say: "Bilkul\nfit.", in: T.bilkul - 5, out: T.ruko + 1, x: 540, y: 820, size: 260, wght: 760, lead: 0.9, far: 60, color: RED, last: T.fit },
    { say: "Ruko.", in: T.ruko - 2, out: T.yeh + 1, x: 540, y: 800, size: 340, wght: 800, front: true, how: "fade", go: "fade" },
    { say: "Yeh dekho.", in: T.yeh - 2, out: T.cold - 6, x: 540, y: 360, size: 112, wght: 700, front: true, how: "fade", go: "fade", last: T.yeh + 11 },
    { say: "domain", in: T.domain - 2, out: T.sab + 4, x: 0, y: 0, size: 188, wght: 760, on: "glass", how: "fade", go: "fade", keys: [{ at: T.cold - 12, y: -222, s: 0.5, len: 20 }] },
    { say: "ek hi domain", in: T.ek + 12, out: T.spam - 10, x: 0, y: -222, size: 94, wght: 760, on: "glass", how: "fade", go: "fade" },
    { say: "cold email", in: T.cold - 3, out: T.spam + 12, x: 540, y: 385, size: 186, wght: 760, far: 0, color: RED, how: "fade", go: "cut", keys: [{ at: T.sab - 2, y: 840, len: 32 }], facet: [{ at: 0, a: -1, b: 0.01 }, { at: T.ek + 24, b: 0.5, len: 18 }, { at: T.ek + 42, b: -0.5, len: 20 }, { at: T.spam - 12, b: -1, len: 20 }] },
    { say: "invoices", in: T.invoices - 3, out: T.spam + 12, x: 540, y: 1215, size: 214, wght: 760, far: 0, how: "fade", go: "cut", keys: [{ at: T.sab + 2, y: 840, len: 32 }], facet: [{ at: 0, a: -0.01, b: 1 }, { at: T.ek + 24, a: 0.5, len: 18 }, { at: T.ek + 42, a: -0.5, len: 20 }, { at: T.spam - 12, a: 1, len: 20 }] },
    { say: "Spam", in: T.spam - 12, out: T.apart, x: 540, y: 800, size: 356, wght: 800, far: 0, color: CREAM, how: "cut", facet: [{ at: 0, a: 0, b: 0 }, { at: T.spam - 12, a: -1, b: 1, len: 20 }] },
    { say: "cold\nemail", in: T.apart - 2, out: T.main + 18, x: 540, y: 610, size: 300, wght: 760, lead: 0.84, color: RED, far: 0, go: "cut", keys: [{ at: T.main - 8, y: -1370, len: 26, curve: "fall" }] },
    ...three.map((_, i): Word => ({ say: "domain", in: T.alag + 2 + i * 5, out: T.main + 18, x: 0, y: 330, size: 66, wght: 640, on: `new ${i}`, how: "fade", go: "fade" })),
    { say: "main domain", in: T.alag - 18, out: T.aaram - 9, x: 0, y: 0, size: 134, wght: 700, on: "glass", how: "fade", go: "fade" },
    { say: "aaram.", in: T.aaram + 1, out: T.dekha, x: 0, y: 0, size: 260, wght: 760, on: "glass", how: "fade", go: "fade" },
    { say: "Dekha?", in: T.dekha - 7, out: T.brand + 4, x: 540, y: 2270, size: 112, wght: 700, how: "cut", go: "cut", keys: [{ at: T.dekha - 7, y: 400, len: 26, curve: "glide" }, { at: T.brand - 17, y: -1230, len: 18, curve: "fall" }] },
    { say: "Inbox.", in: T.inbox - 5, out: T.brand + 4, x: 540, y: 820, size: 260, wght: 800, color: RED, how: "fade", go: "cut", keys: [{ at: T.brand - 17, y: -810, len: 18, curve: "fall" }] },
    { say: "Mailinfra", in: T.brand - 2, out: T.end, x: 540, y: 560, size: 226, wght: 800, how: "fade" },
    { say: "Free mein start karo", in: T.free - 3, out: T.end, x: 540, y: 800, size: 88, wght: 640, how: "fade" },
    { say: "mailinfra.co", in: T.free + 14, out: T.end, x: 540, y: 920, size: 88, wght: 800, how: "fade" },
    { say: "Paise tab, jab kaam kare.", in: T.paise - 3, out: T.end, x: 540, y: 1190, size: 66, wght: 640, how: "fade", last: T.kaam + 10 },
  ],
  panes: [
    { name: "glass", still: true, out: T.dekha + 10, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, ...ALL, rib: 72 }, { at: T.yeh - 1, x: 540, y: 800, w: 864, h: 620, len: 32 },
      { at: T.apart - 2, y: 1340, h: 400, len: 26 }, { at: T.main - 2, y: 820, len: 26 }, { at: T.aaram - 13, angle: 90, w: 600, h: 1000, len: 28 }, { at: T.dekha - 7, y: 2400, len: 16, curve: "fall" }] },
    ...three.map((x, i) => ({ name: `new ${i}`, still: true, in: T.apart - 2, out: T.main + 18, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, x: 252 + i * 288, y: 800, w: 288, h: 620, rib: 72 }, { at: T.apart - 2, x, y: 660, w: 264, h: 820, len: 26 }, { at: T.main - 8, y: -1320, len: 26, curve: "fall" as const }] })),
    ...cols.map((x, i) => ({ name: `set ${i}`, still: true, in: T.brand, out: SHUT, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, x, y: 3100, w: 288, h: 2010, rib: 72 }, { at: T.brand + 12 + i * 6, y: 960, len: 30, curve: "glide" as const }] })),
    { name: "whole", still: true, in: SHUT, tint: "#C9C2F0", stain: 0.35, keys: [{ at: 0, ...ALL, w: 1152, rib: 72 }, { at: SHUT + 2, light: 0.45, len: 24 }] },
  ],
  lenses: [
    { name: "eye", edge: INDIGO, in: 24, out: T.yeh + 14, keys: [{ at: 0, x: 1400, y: 380, r: 225, mag: 1.18 }, { at: T.subject - 13, x: 430, y: 500, len: 17, curve: "glide" }, { at: T.line - 6, x: 330, y: 670, len: 16 }, { at: T.healthy - 23, x: 610, y: 960, r: 275, mag: 1.28, len: 20 }, { at: T.copy - 8, x: 465, y: 1060, r: 330, mag: 1.12, len: 16 }, { at: T.bilkul - 8, x: 540, y: 820, r: 420, mag: 1.12, len: 20 }, { at: T.ruko - 12, x: 1110, y: 1230, r: 260, len: 14, curve: "fall" }, { at: T.yeh, x: 1500, len: 14, curve: "fall" }] },
    { name: "again", edge: INDIGO, in: T.dekha, out: T.brand + 4, keys: [{ at: 0, x: 1400, y: 1100, r: 260, mag: 1.28 }, { at: T.dekha + 2, x: 830, y: 820, len: 22 }, { at: T.inbox - 2, x: -300, len: 32 }] },
    { name: "small print", edge: INDIGO, in: T.paise - 14, keys: [{ at: 0, x: -200, y: 1190, r: 212, mag: 1.25 }, { at: T.paise - 12, x: 285, len: 22 }, { at: T.paise + 16, x: 735, len: 40 }] },
  ],
  grounds: [["lilac", 0]],
  bed: [{ from: 0, to: 166, chord: ["E2", "B2", "G3"], db: -36, fade: 24, fall: 6 }, { from: 200, to: 400, chord: ["C2", "G2", "E3"], db: -36, fade: 24, fall: 14 }, { from: 440, to: 650, chord: ["A1", "E2", "C3"], db: -36, fade: 30 }, { from: 640, to: T.end, chord: ["E2", "B2", "G#3"], db: -35, fade: 24 }],
  sounds: [
    { f: 8, s: "glass", note: "B4", db: -27 }, { f: 27, s: "drag", len: 14, db: -32 }, { f: T.healthy - 3, s: "glass", note: "E4", db: -25 }, { f: T.copy - 1, s: "tick", note: "G4", db: -27 }, { f: T.fit - 3, s: "glass", note: "B4", db: -24 },
    { f: T.ruko, s: "tap", note: "E3", db: -20 }, { f: T.yeh + 14, s: "drag", len: 28, db: -27 }, { f: T.domain, s: "thud", note: "C3", db: -21 },
    { f: T.cold, s: "tick", note: "G4", db: -27 }, { f: T.invoices, s: "tick", note: "E4", db: -27 }, { f: T.ek + 10, s: "draw", note: "G4", to: "F4", len: 24, db: -29 }, { f: T.spam, s: "deep", note: "C2", db: -19 },
    { f: T.apart + 10, s: "drag", len: 22, db: -28 }, ...three.map((_, i) => ({ f: T.alag + 3 + i * 5, s: "tick", note: ["A4", "C5", "E5"][i], db: -25, pan: -0.4 + i * 0.4 })),
    { f: T.main + 14, s: "tap", note: "A3", db: -25 }, { f: T.aaram + 4, s: "air", len: 26, db: -27 }, { f: T.aaram + 20, s: "thud", note: "A2", db: -24 },
    { f: T.inbox, s: "glass", note: "E5", db: -21 }, { f: T.brand, s: "pluck", note: "E4", db: -22 }, ...cols.map((_, i) => ({ f: T.brand + 22 + i * 6, s: "tick", note: ["E4", "G#4", "B4", "E5"][i], db: -25, pan: -0.45 + i * 0.3 })),
    { f: T.free, s: "tap", note: "B3", db: -26 }, { f: T.paise + 30, s: "draw", note: "B4", to: "E5", len: 30, db: -32 }, { f: T.end - 18, s: "glass", note: "E4", db: -24 },
  ] as Film["sounds"],
};
