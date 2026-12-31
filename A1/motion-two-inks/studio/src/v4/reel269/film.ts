import { Film, Item, Key, addFace, barWord, fit, layout } from "../kits/two-inks";
import shoulders from "../kits/two-inks/shoulders.json";

/** Fit nahi hua. Ink b is the picture with its stems missing, ink a is what people put into it: one huge slab, or five plain bars, one after the other. */
addFace("shoulders", shoulders);
const F = { font: "shoulders", wght: 900 }, K = { ...F, track: 0.004 };
const V = {
  picture: 24, bas: 46, poora: 68, log: 98, pehla: 111, force: 140, lagate: 158, main: 183, domain: 194, poori: 214, list: 226, fit: 251, nahi: 259, hua: 273,
  sahi: 305, tareeka: 315, one: 338, piece: 349, alag: 365, sending: 377, domains: 388, two: 415, roz: 438, thoda: 455, warm: 467, three: 493, daily: 515, limit: 529,
  last: 553, last2: 569, reply: 603, yeh: 658, puzzle: 667, brand: 689, jodta: 702, free: 728, start: 743, karo: 751, paise: 768, tab: 779, jab: 800, kare: 817, click: 829, end: 840,
};
const X0 = 74, BASE = 1120, XH = 560, W = barWord("reply", { bar: 84, width: 190, gap: 22, xh: XH }), TOP = BASE - XH;
const ox = X0 - 540, oy = BASE - 840;          // the plate turns about the middle of its word
const cx = W.bars.map((b) => X0 + b.x);
// the name: five of its stems are the same five bars
const NY = 716, NS = fit("Mailinfra", 932, 600, K), name = layout("Mailinfra", { ...K, size: NS }), NX = X0 - name.x0;
const stem = [2, 3, 4, 5, 7].map((i) => name.glyphs[i]!), sw = (name.glyphs[3]!.x1 - name.glyphs[3]!.x0), sh = name.xh;
const sx = stem.map((g) => NX + g.x0 + sw / 2);
const GO = V.yeh + 2, h1 = 120, h2 = [165, 218, 320];
const big = (say: string, w: number, max = 600) => fit(say, w, max, K);
const both = (say: string, x: number, y: number, size: number, from: number, out: number, extra: Partial<Item> = {}): Item =>
  ({ ink: "both", kind: "word", say, align: "l", x, y, size, lead: 0.9, show: [from, out + 1], wipe: [{ at: from, len: 13 }, { at: out - 8, len: 8, out: true }], ...extra }) as Item;
const cutAt = V.fit - 2, clear = V.sahi - 13;

// "fit nahi hua.": both plates print all of it, further apart with every word
const miss: [string, number, number, number, number, number][] = [["fit", V.fit, 92, 596, 11, 7], ["nahi", V.nahi, 150, 944, 15, 10], ["hua.", V.hua, 224, 1292, 22, 14]];
const missed = miss.flatMap(([say, at, x, y, dx, dy]): Item[] => (["a", "b"] as const).map((ink, i) => { const e = i ? 1 : -1; return {
  ink, kind: "word", say, align: "l", x: x + e * (dx + 90), y: y + e * dy, size: 430, set: true, show: [at - 2, clear + 14],
  keys: [{ at: at - 3, x: x + e * dx, len: 8, curve: "soft" }, { at: clear + (i ? 2 : 0), x: e * 1300, len: 12, curve: "leave" }] } as Item; }));
// the bars come up through the blue and keep standing in it: dark below, persimmon above
const DEEP = 1960, tall = (h: number) => ({ y: (BASE - h + DEEP) / 2, h: DEEP - BASE + h });
const bars: Item[] = cx.map((x, i) => {
  // one block comes up; on "alag" it comes apart, the last bar first
  const at = V.one, go = [0, V.domains, V.sending + 4, V.sending - 4, V.alag][i]!;
  const k: Key[] = [{ at: at - 9, ...tall(h1), len: 13 }];
  if (i) k.push({ at: go - 5, x, len: 15 });
  [V.roz, V.thoda, V.warm].forEach((t, j) => k.push({ at: t - 4 + i, ...tall(h2[j]!), len: 9 }));
  k.push({ at: V.limit - 6, ...tall(XH + 14), len: 8, curve: "leave" }, { at: V.limit + 3, ...tall(XH), len: 6, curve: "soft" }, { at: V.last2 + 5 + i, h: XH, y: TOP + XH / 2, len: 12, curve: "hand" });
  k.push({ at: GO + i, x: sx[i]!, y: NY - sh / 2, w: sw, h: sh, len: 20 });
  if (i === 1) k.push({ at: V.kare + 1, y: NY - sh / 2 + 58, len: 7, curve: "soft" }, { at: V.click - 2, y: NY - sh / 2, len: 6, curve: "snap" });
  return { id: `bar${i}`, ink: "a", kind: "box", x: cx[0]! + i * W.bar, w: W.bar, ...tall(-900), show: [at - 9, V.end], keys: k };
});
/** words that lie on the bars and are lifted by them */
const ride: Key[] = [V.roz, V.thoda, V.warm].map((t, j) => ({ at: t - 2, y: BASE - h2[j]! - 100, len: 9 }));
const FL = 1520, floorUp = V.one - 24;

export const film: Film = {
  id: "269-hinglish-two-inks",
  frames: V.end,
  look: { paper: "#F5EFE2", a: "#E85D2A", b: "#2C6BDD", both: "#211B36", ...K },
  items: [
    // 1 the picture, without its stems; every push moves it further out of place
    { id: "key", ink: "b", kind: "box", w: 0, h: 0, x: 540, y: 1010, show: [0, cutAt], set: true, keys: [
      { at: 0, y: 840, len: 15, curve: "soft" },
      { at: 63, x: 518, len: 4, curve: "soft" }, { at: 70, x: 540, len: 9 },
      { at: 106, x: 490, y: 1000, rot: -3, len: 9, curve: "soft" }, { at: 127, x: 430, y: 1030, rot: -5.5, len: 7, curve: "soft" }, { at: 144, x: 380, y: 1060, rot: -8, len: 9, curve: "soft" },
      { at: V.poori - 10, x: 470, y: 1400, rot: -13, len: 20, curve: "hand" }] },
    { ink: "b", kind: "path", d: W.rest, on: "key", x: ox, y: oy, show: [0, cutAt], set: true },
    both("inbox ki\npicture", X0, 386, 130, 0, V.bas - 1, { wipe: [{ at: -9, len: 14 }, { at: V.bas - 9, len: 8, out: true }] }),
    both("puzzle", X0, 396, 158, V.bas - 1, V.log + 4, { last: 64 }),
    both("poora karna hai.", X0, 510, big("poora karna hai.", 580), V.poora - 4, V.log + 4, { last: 85 }),
    // 2 one slab, pushed in three times, then over everything
    { id: "slab", ink: "a", kind: "box", x: 1740, y: 950, w: 1200, h: 1420, show: [46, cutAt], keys: [
      { at: 53, x: 1590, len: 11, curve: "leave" }, { at: 66, x: 1655, len: 10, curve: "soft" },
      { at: V.log, x: 1280, len: 13, curve: "leave" }, { at: V.pehla + 1, x: 1390, len: 7, curve: "soft" },
      { at: 118, x: 990, len: 10, curve: "leave" }, { at: 129, x: 1060, len: 6, curve: "soft" },
      { at: 135, x: 576, len: 10, curve: "leave" }, { at: V.poori - 4, x: 540, y: 960, w: 1500, h: 2300, len: 20, curve: "hand" }] },
    // the word lies still and the slab uncovers it, a little more with every push
    { ink: "a", kind: "word", say: "zabardasti", cut: true, align: "l", x: X0, y: 454, size: big("zabardasti", 932), show: [V.log + 5, V.main + 1], last: 155, wipe: { at: V.main - 5, len: 6, out: true } },
    { ink: "a", kind: "word", say: "main domain", cut: true, align: "l", x: X0, y: 440, size: big("main domain", 932), show: [V.main, cutAt], wipe: { at: V.main, len: 15 }, last: 205 },
    { ink: "a", kind: "word", say: "poori list", cut: true, align: "l", x: X0, y: 740, size: big("poori list", 932), show: [V.poori + 2, cutAt], wipe: { at: V.poori + 2, len: 16 }, last: 232 },
    // 3 it does not fit, and nobody corrects it
    ...missed,
    // 4 what the bars stand on, and which turn it is
    both("sahi\ntareeka?", X0, 560, big("tareeka?", 700), V.sahi + 1, V.alag - 4, { wipe: [{ at: V.sahi + 1, len: 14 }, { at: V.alag - 12, len: 8, out: true }], last: 322 }),
    { id: "floor", ink: "b", kind: "box", x: 540, y: 2320, w: 1080, h: 800, show: [floorUp, V.last2 + 18], keys: [{ at: floorUp, y: FL, len: 22 }, { at: V.last2 + 5, y: 2330, len: 12, curve: "leave" }] },
    ...bars,
    ...([["pehla", V.one, V.two], ["doosra", V.two, V.three], ["teesra", V.three, V.last - 5], ["aakhri", V.last - 5, V.last2 + 19]] as [string, number, number][]).map(([say, at, to], i): Item =>
      ({ ink: "both", kind: "word", say, cut: true, on: "floor", align: "l", x: X0 - 540, y: BASE + 145 - FL, size: 150, show: [at - 2, to - 1], wipe: i < 3 ? [{ at: at - 2, len: 11 }, { at: to - 9, len: 7, out: true }] : [{ at: at - 2, len: 11 }] })),
    both("alag\ndomains", X0, 560, big("domains", 740), V.alag - 2, V.roz - 6, { last: 400, wipe: [{ at: V.alag - 2, len: 26, from: "top" }, { at: V.roz - 14, len: 8, out: true }] }),
    { id: "ride", ink: "b", kind: "box", w: 0, h: 0, x: 0, y: BASE - h1 - 100, show: [V.roz - 6, V.daily - 5], set: true, keys: ride },
    both("roz thoda", X0, -212, big("roz thoda", 932), V.roz - 2, V.daily - 6, { on: "ride", last: 466, wipe: [{ at: V.roz - 2, len: 16, from: "bottom" }, { at: V.daily - 14, len: 8, out: true }] }),
    both("warm-up", X0, 0, big("warm-up", 932) * 0.94, V.warm - 2, V.daily - 6, { on: "ride", wipe: [{ at: V.warm - 2, len: 11, from: "bottom" }, { at: V.daily - 14, len: 8, out: true }] }),
    // 5 the limit is a line, and the bars stop at it
    { id: "line", ink: "b", kind: "box", x: 540, y: TOP - 10, w: 0, h: 20, show: [V.daily - 6, V.last2], keys: [{ at: V.daily - 6, w: 932, len: 16 }, { at: V.limit + 1, y: TOP - 24, len: 2, curve: "soft" }, { at: V.limit + 3, y: TOP - 10, len: 6, curve: "soft" }, { at: V.last2 - 10, w: 0, len: 9, curve: "leave" }] },
    both("daily limit", X0, -86, big("daily limit", 932), V.daily - 2, V.last2 - 2, { on: "line", x: X0 - 540, last: 540, wipe: [{ at: V.daily - 2, len: 18 }, { at: V.last2 - 11, len: 9, out: true }] }),
    // 6 the last plate: the same picture as in the first frame
    { id: "last", ink: "b", kind: "box", w: 0, h: 0, x: 1700, y: 760, rot: 5, show: [V.last2 - 6, GO + 20], set: true, keys: [
      { at: V.last2 - 6, x: 806, y: 770, rot: 5, len: 22 }, { at: V.reply - 12, x: 554, y: 828, rot: 0, len: 12, curve: "hand" }, { at: V.reply, x: 540, y: 840, len: 5, curve: "snap" },
      { at: GO - 3, y: -620, len: 15, curve: "leave" }] },
    { ink: "b", kind: "path", d: W.rest, on: "last", x: ox, y: oy, show: [V.last2 - 6, GO + 20], set: true },
    // 7 the same five bars stand in the name
    { id: "name", ink: "b", kind: "word", say: "Mailinfra", align: "l", x: X0, y: NY, size: NS, show: [GO + 12, V.end], wipe: { at: GO + 12, len: 15 }, last: 700 },
    ...sx.map((x, i): Item => { const h = sh - [0, 34, 0, 34, 34][i]!; return { ink: "b", kind: "box", cut: true, x, y: NY - h / 2, w: sw + 3, h, show: [GO + 12, V.end] }; }),
    both("puzzle jodta hai.", X0, 916, big("puzzle jodta hai.", 932), V.brand + 2, V.free + 4, { last: 715, wipe: [{ at: V.brand + 2, len: 14 }, { at: V.free - 3, len: 7, out: true }] }),
    // 8 the address is only there when both plates lie right
    { id: "left", ink: "a", kind: "box", x: -640, y: 1556, w: 1240, h: 900, show: [V.free + 13, V.end], keys: [{ at: V.free + 14, x: 540, len: 20 }, { at: V.click - 2, y: 1526, len: 6, curve: "snap" }] },
    { id: "right", ink: "b", kind: "box", x: 1720, y: 1526, w: 1240, h: 900, show: [V.free + 13, V.end], keys: [{ at: V.free + 14, x: 540, len: 20 }] },
    { ink: "both", kind: "word", say: "mailinfra.co", cut: true, within: ["left", "right"], align: "l", x: X0, y: 1284, size: big("mailinfra.co", 932), show: [V.free + 14, V.end] },
    both("Free mein start karo.", X0, 916, big("Free mein start karo.", 932), V.free + 4, V.paise + 3, { last: 755, wipe: [{ at: V.free + 4, len: 18 }, { at: V.paise - 4, len: 6, out: true }] }),
    both("Paise tab, jab kaam kare.", X0, 910, big("Paise tab, jab kaam kare.", 932), V.paise + 2, V.end + 40, { last: 822, wipe: { at: V.paise + 2, len: 22 } }),
  ],
  rest_from: 792,
  bed: [
    { from: 0, to: 112, chord: ["A2", "E3", "C4"], db: -38 }, { from: 104, to: 246, chord: ["D2", "A2", "F3"], db: -36, fade: 12, fall: 5 },
    { from: 312, to: 420, chord: ["F2", "C3", "A3"], db: -39 }, { from: 410, to: 500, chord: ["G2", "D3", "B3"], db: -38 }, { from: 488, to: 566, chord: ["E2", "B2", "G3"], db: -37, fall: 10 },
    { from: V.reply, to: 672, chord: ["C2", "G2", "E3", "C4"], db: -34, fade: 5 }, { from: 660, to: 736, chord: ["F2", "C3", "A3"], db: -37 }, { from: 722, to: V.end, chord: ["C2", "G2", "E3"], db: -37 },
  ],
  sounds: [
    { f: 1, s: "slide", len: 13, db: -22 }, { f: 13, s: "press", note: "A2", db: -20 }, { f: V.bas, s: "tick", note: "E4", db: -30 },
    { f: 54, s: "slide", len: 9, db: -26, pan: 0.7 }, { f: 64, s: "press", note: "E3", db: -22, pan: 0.5 }, { f: 99, s: "slide", len: 12, db: -22, pan: 0.6 }, { f: 111, s: "press", note: "D2", db: -15, pan: 0.4 }, { f: 111, s: "thud", db: -22 },
    { f: 119, s: "slide", len: 8, db: -21, pan: 0.5 }, { f: 128, s: "press", note: "D2", db: -13, pan: 0.3 }, { f: 128, s: "thud", db: -19 },
    { f: 136, s: "slide", len: 9, db: -20, pan: 0.4 }, { f: 145, s: "press", note: "D2", db: -11 }, { f: 145, s: "thud", db: -16 },
    { f: V.main, s: "tick", note: "A3", db: -28 }, { f: V.poori - 3, s: "slide", len: 18, db: -17 }, { f: V.poori + 12, s: "deep", note: "D2", db: -16 },
    { f: V.fit, s: "press", note: "E3", db: -18 }, { f: V.fit + 1, s: "tap", note: "F4", db: -24 }, { f: V.nahi + 1, s: "press", note: "D3", db: -18 }, { f: V.nahi + 2, s: "tap", note: "D#4", db: -24 }, { f: V.hua, s: "press", note: "A2", db: -16 }, { f: V.hua + 2, s: "tap", note: "A#3", db: -22 },
    { f: clear + 1, s: "peel", len: 12, db: -22 }, { f: floorUp + 2, s: "slide", len: 18, db: -27 }, { f: V.sahi, s: "tick", note: "C5", db: -31 }, { f: floorUp + 17, s: "press", note: "F2", db: -21 },
    { f: V.one - 7, s: "slide", len: 10, db: -25 }, { f: V.one + 3, s: "press", note: "C3", db: -18 }, { f: V.one + 3, s: "tap", note: "C4", db: -20 },
    ...["D4", "E4", "G4", "A4"].flatMap((note, i) => { const f = [V.alag, V.sending - 4, V.sending + 4, V.domains][i]! + 3; return [{ f, s: "tap", note, db: -17, pan: 0.4 - i * 0.2 }, { f: f - 7, s: "slide", len: 9, db: -28, pan: 0.3 }]; }),
    ...[V.roz, V.thoda, V.warm].flatMap((f, j) => [{ f: f + 1, s: "press", note: ["G2", "A2", "B2"][j]!, db: -20 }, { f: f + 4, s: "tap", note: ["D4", "E4", "G4"][j]!, db: -25 }]),
    { f: V.daily - 4, s: "slide", len: 14, db: -27 }, { f: V.limit - 5, s: "slide", len: 6, db: -22 }, { f: V.limit + 1, s: "tap", note: "E4", db: -12 }, { f: V.limit + 1, s: "press", note: "E2", db: -15 },
    { f: V.last, s: "tick", note: "B4", db: -30 }, { f: V.last2 + 6, s: "peel", len: 10, db: -25 }, { f: V.last2 - 2, s: "slide", len: 19, db: -23, pan: 0.5 }, { f: V.reply - 11, s: "slide", len: 11, db: -24 },
    { f: V.reply + 1, s: "pin", note: "C5", db: -11 }, { f: V.reply + 1, s: "press", note: "C2", db: -11 }, ...["C4", "D4", "E4", "G4", "A4", "C5"].map((note, i) => ({ f: V.reply + 3 + i * 2, s: "pluck", note, db: -20, pan: (i - 2) * 0.2 })),
    { f: GO - 2, s: "peel", len: 13, db: -21 }, { f: GO + 2, s: "slide", len: 22, db: -24 }, ...["C4", "D4", "E4", "G4", "A4"].map((note, i) => ({ f: GO + 14 + i, s: "tap", note, db: -24 })), { f: GO + 24, s: "press", note: "F2", db: -18 },
    { f: V.free + 15, s: "slide", len: 17, db: -21 }, { f: V.free + 29, s: "press", note: "C2", db: -15 }, { f: V.paise, s: "tick", note: "G4", db: -30 },
    { f: V.kare + 4, s: "tap", note: "D4", db: -23 }, { f: V.click, s: "pin", note: "C5", db: -13 }, { f: V.click, s: "press", note: "C2", db: -18 }, { f: V.click + 1, s: "pluck", note: "E4", db: -22 },
  ],
};
