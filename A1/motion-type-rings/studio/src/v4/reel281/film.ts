import { Change, Film, Ring, Turn, XY, fitSize, layout, startX } from "../kits/type-rings";

// Kismat pe nahi. One wheel is spun again and again; seen whole it has no good word on it. So the wheel itself is changed.
export const T = {
  jua: 29, ek: 63, poori: 94, spam: 142, again: 168, blocked: 194, again2: 221, invoice: 255, gaya: 270,
  whole: 284, kismat: 327, nahi: 341, roll: 374, stand: 414, teen: 435, roz: 478, safe: 518,
  out: 543, inbox: 600, reply: 648, name: 676, brand: 697, small: 727, go: 742, stop: 768, free: 742, pay: 771, end: 840,
};
const look = { ground: "#F47C60", ink: "#171C49", quiet: "#A6C2D8", accent: "#D8431F", floor: "#D95F45", navy: "#171C49", peach: "#FFE0D1", dim: "#434A83", mid: "#9A98C4", ice: "#CFE5F1", hub: "#212760", hub2: "#DDEEF7", font: "familjen", wght: 700 };

export const R = 1000;                       // every wheel
const WIDE = 0.47, NEAR = 1.6, CX: XY = [540, 820];
const GAP = 1090 / WIDE, ROLL = (GAP / R) * (180 / Math.PI);   // a wheel that rolls this far turns this much
const bad = ["spam.", "phir se.", "blocked.", "phir se.", "invoice", "bhi gaya."];
const rimSize = fitSize({ look }, "bhi gaya.", 462);
const rim: Omit<Ring, "name" | "items"> = { r: 496, size: rimSize, set: "spoke", read: "right" };
const hub = (name: string, say: string, r: number, size: number, extra: Partial<Ring> = {}): Ring => ({ name, r, size, items: [say], ...extra });

// the name: the wheel is its last letter
const NAME = "mailinfra.co", nameSize = fitSize({ look }, NAME, 900, { track: -0.02 });
const line = layout(NAME, { size: nameSize, font: look.font, wght: look.wght, track: -0.02 }), x0 = startX(line, 540), o = line.glyphs[line.glyphs.length - 1]!;
const rO = (o.x1 - o.x0) / 2, oX = x0 + (o.x0 + o.x1) / 2, BASE = 800, START = x0 - rO - 10;
export const END = { line, x0, base: BASE, rO, oX };
const away = (rings: string[], at: number, len: number, by: number, curve: Turn["curve"]): Turn[] => rings.map((ring) => ({ at, ring, by, len, curve }));
const OLD = ["wheel", "core", "rim"], NEW = ["wheel2", "core2", "rim2"];

export const film: Film = {
  id: "281-hinglish-type-rings", frames: T.end, look,
  discs: [
    { name: "wheel", r: R, color: "navy", show: [0, T.stand + 1] }, { name: "core", r: 200, color: "navy", show: [0, T.stand + 1] },
    { name: "wheel2", r: R, color: "ice", at: [-GAP, 0], show: [T.roll, T.end] }, { name: "core2", r: 430, color: "ice", at: [-GAP, 0], show: [T.roll, T.end] },
  ],
  rings: [
    { ...rim, name: "rim", items: [...bad, ...bad, ...bad], color: "peach", quiet: "dim", show: [0, T.stand + 1] },
    { ...rim, name: "rim2", items: Array.from({ length: 18 }, (_, i) => (i === 7 ? { say: "reply.", color: "accent" } : "inbox.")), color: "ink", quiet: "quiet", at: [-GAP, 0], show: [T.roll, T.end] },
    hub("jua", "jua?", 330, 142, { read: "bottom", color: "ground", show: [0, 80] }),
    hub("ek", "ek domain,", 398, 94, { color: "peach", show: [50, 150] }), hub("poori", "poori list,", 270, 86, { color: "peach", show: [80, 150] }),
    hub("teen", "teen alag domains.", 402, 66, { color: "ink", show: [T.stand, T.out + 14] }),
    hub("roz", "roz thoda warm-up.", 296, 53, { color: "ink", show: [T.stand, T.out + 14] }),
    hub("safe", "safe limits.", 200, 53, { color: "ink", show: [T.stand, T.out + 14] }),
  ],
  turns: [
    // chance
    { at: 0, ring: "rim", speed: 0.7, len: 1 }, { at: 1, ring: "rim", curve: "even", len: 97 }, { at: 98, ring: "rim", speed: -9, len: 20 }, { at: 118, ring: "rim", curve: "even", len: 4 }, { at: 122, ring: "rim", to: 0, curve: "brake", len: 22 },
    { at: T.again - 10, ring: "rim", to: 1, len: 12 }, { at: T.blocked - 14, ring: "rim", to: 8, dir: -1, len: 17, curve: "glide" },
    { at: T.again2 - 10, ring: "rim", to: 9, len: 12 }, { at: T.invoice - 14, ring: "rim", to: 16, dir: -1, len: 16, curve: "glide" }, { at: T.gaya - 5, ring: "rim", to: 17, len: 11 },
    { at: 0, ring: "jua", by: -100, curve: "cut", len: 1 }, { at: 8, ring: "jua", to: 0, len: 22, curve: "glide" }, { at: 56, ring: "jua", by: 110, len: 14, curve: "fall" },
    { at: 50, ring: "ek", by: -110, curve: "cut", len: 1 }, { at: 54, ring: "ek", to: 0, len: 18, curve: "glide" },
    { at: 80, ring: "poori", by: 120, curve: "cut", len: 1 }, { at: 82, ring: "poori", to: 0, len: 18, curve: "glide" },
    { at: T.whole, ring: "rim", by: -40, len: 66, curve: "hand" },
    // the old wheel goes, a new one comes; both roll on one floor
    ...away(OLD, T.roll, T.stand - T.roll, ROLL, "hand"),
    ...NEW.map((ring): Turn => ({ at: 0, ring, by: -ROLL, curve: "cut", len: 1 })), ...away(NEW, T.roll, T.stand - T.roll, ROLL, "hand"),
    // set up
    ...(["teen", "roz", "safe"] as const).flatMap((ring, i): Turn[] => [{ at: T.stand, ring, by: i % 2 ? 150 : -150, curve: "cut", len: 1 }, { at: T[ring] - 12, ring, to: 0, len: 19, curve: "glide" }]),
    // every spin
    { at: T.out + 4, ring: "rim2", speed: -7, len: 20 }, { at: T.out + 24, ring: "rim2", curve: "even", len: 10 }, { at: T.out + 34, ring: "rim2", to: 0, curve: "brake", len: 25 },
    { at: T.reply - 22, ring: "rim2", to: 7, dir: -1, len: 26, curve: "glide" },
    ...away(["core2", "rim2"], T.small, T.go - T.small, -((540 - START) / (R * 0.12)) * 57.3, "hand"),
    ...away(["core2", "rim2"], T.go, T.stop - T.go, ((oX - START) / rO) * (180 / Math.PI), "hand"),
  ],
  changes: [
    { at: 114, ring: ["ek", "poori"], alpha: 0, len: 10, curve: "even" },
    { at: T.whole - 2, ring: "rim", quiet: "mid", len: 16, curve: "even" }, { at: T.whole, ring: "core", r: 420, len: 1, curve: "cut" },
    ...OLD.map((ring): Change => ({ at: T.roll, ring, pos: [GAP, 0], len: T.stand - T.roll, curve: "hand" })),
    ...NEW.map((ring): Change => ({ at: T.roll, ring, pos: [0, 0], len: T.stand - T.roll, curve: "hand" })),
    { at: T.teen - 18, ring: "core2", r: 175, len: 24 },
    { at: T.out - 2, ring: ["teen", "roz", "safe"], alpha: 0, len: 9, curve: "even" }, { at: T.out - 2, ring: "rim2", quiet: "ink", len: 14, curve: "even" },
    { at: T.inbox - 16, ring: "rim2", quiet: "quiet", len: 16, curve: "even" }, { at: T.name - 4, ring: "rim2", quiet: "ink", len: 16, curve: "even" },
    { at: T.name, ring: "core2", r: 430, len: 1, curve: "cut" }, { at: T.small + 2, ring: "core2", color: "ground", len: 12, curve: "even" },
  ],
  views: [
    { at: 0, on: [0, 0], to: [540, 690], zoom: 1.9 },
    { at: 52, on: [0, 0], to: [540, 1150], zoom: 1.9, len: 22 },
    { at: 106, on: [496, 0], to: [112, 820], zoom: NEAR, len: 28 },
    { at: T.whole, on: [0, 0], to: CX, zoom: WIDE, len: 28 },
    { at: T.teen - 18, on: [0, 0], to: [540, 1190], zoom: 2.1, len: 24 },
    { at: T.out, on: [0, 0], to: CX, zoom: WIDE, len: 22 },
    { at: T.inbox - 22, on: [496, 0], to: [112, 820], zoom: NEAR, len: 24 },
    { at: T.name, on: [0, 0], to: CX, zoom: WIDE, len: 24 },
    { at: T.small, on: [0, 0], to: [START, BASE - rO], zoom: rO / R, len: T.go - T.small, curve: "hand" },
    { at: T.go, on: [0, 0], to: [oX, BASE - rO], zoom: rO / R, len: T.stop - T.go, curve: "hand" },
  ],
  says: [
    { say: "Cold\nemail", x: 0, y: -14, size: 118, in: 0, out: 126, with: "core", grow: 200, color: "peach", lead: 0.84 },
    { say: "Kismat", x: 0, y: 66, size: 236, in: T.kismat, out: T.nahi, how: "rise", with: "core", grow: 420, color: "ground" },
    { say: "pe nahi.", x: 0, y: 66, size: 236, in: T.nahi, out: T.stand + 1, with: "core", grow: 420, color: "ground" },
    { say: "Nayi\nmachine.", x: 0, y: -20, size: 190, in: T.roll, out: T.out + 8, with: "core2", grow: 430, lead: 0.92 },
    { say: "Mailinfra", x: 0, y: 62, size: 184, in: T.brand - 6, out: T.small + 12, how: "rise", with: "core2", grow: 430 },
    { say: "Free mein start karo.", x: 540, y: 962, size: 92, in: T.free, how: "rise", color: "peach" },
    { say: "Paise tab, jab kaam kare.", x: 540, y: 1076, size: 80, in: T.pay, how: "rise", color: "peach" },
  ],
  rest_from: T.pay + 14, grounds: [["#F47C60", 0]], bed: [], sounds: [],
};
