import { box, closed, counterOf, crowd, disc, Dot, dotsOf, drift, Film, grid, hand, inside, join, keep, Layout, letterDot, lin, live, mix, ripple, still, track, union, word, wordShape } from "../kits/dot-field/core";

const face = "redhat", GAP = 32, H = 1130;                    // H: the horizon
export const T = {
  young: 72, hop: 108, hop2: 126, send: 154, all: 206, plain: 240, rush: 352, shut: 378, spam: 386, close: 414, dawn: 426, day: 446,
  herd: 447, apart: 509, slow: 553, reply: 588, stir: 636, home: 656, dot: 712, end: 738, wink: 806,
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** The still grid that is there the whole night. `size` is the radius of a dot in pixels at a place and a frame. */
const field = grid({ cols: 36, rows: 72, gap: GAP, kind: "offset", dot: 0 });
const land_ = (size: (x: number, y: number, f: number) => number, more: (d: Dot, f: number) => Partial<Dot> = () => ({})): Layout =>
  live(field, (d, _, f) => ({ ...d, r: size(d.x, d.y, f), ...more(d, f) }));

// ---- night: a plain, a sun behind it
const FULL = closed(GAP) + 1;
const plain = (y: number) => (y < H ? 0 : 3 + 4 * ((y - H) / 790));
const sunY = (f: number) => mix(H + 210, H + 40, hand(f, -30, 74));
const sunrise = (x: number, y: number, f: number) => {
  const sun = y < H ? FULL * smooth(0.5 + (340 - Math.hypot(x - 540, y - sunY(f))) / 90) : 0;
  const path = y >= H ? 9 * Math.exp(-(((x - 540) / (170 + (y - H) * 0.35)) ** 2)) * (0.62 + 0.38 * Math.sin((y - H) / 44 - f / 13)) * (1 - (y - H) / 900) : 0;
  return Math.max(plain(y) + path, sun);
};
const spread = ripple({ at: T.send, x: 540, y: H, speed: 27, width: 420, reach: 1e6 });
const dawn = land_(sunrise, (d, f) => (f > T.send ? { c2: "accent", v: Math.hypot(d.x - 540, d.y - H) < (f - T.send) * 27 ? 1 : spread(d.x, d.y, f) } : {}));

const ALL = { font: face, wght: 800, width: 880, y: 790 };

// ---- the ring that looks for the one that rushes
const MEET: [number, number] = [560, 960];
const ring = (f: number) => track(f, [
  { at: 0, v: [250, 1010, 165] }, { at: 262, v: [800, 1120, 165], len: 24, ease: "hand" }, { at: 300, v: [360, 1290, 165], len: 24, ease: "hand" }, { at: 332, v: [...MEET, 165], len: 22, ease: "hand" }, { at: T.shut, v: [...MEET, 62], len: 12, ease: "soft" },
]) as [number, number, number];
const watched = land_((x, y, f) => {
  const [cx, cy, r] = ring(f), d = Math.abs(Math.hypot(x - cx, y - cy) - r);
  return Math.max(4.2 * smooth((y - 600) / 150), 15.5 * smooth(1.25 - d / 48));
});
const SPAM = { font: face, wght: 800, width: 880, y: 820 }, bowl = counterOf("spam", 1, SPAM);
const spam = word("spam", { ...SPAM, gap: 13.5 }), shut = inside(union(wordShape("spam", SPAM), disc(bowl.x, bowl.y, bowl.r + 14)), { gap: 13.5 });

// ---- day
const flood = land_((x, y, f) => (f < T.dawn + 2 ? 0 : FULL * smooth((lin(f, T.dawn + 2, T.day) ** 1.5 * 2100 - Math.hypot(x - 540, (y - 1500) * 0.9)) / 460)));
const COLS = [2, 3, 4, 5, 6, 7, 7, 6, 5, 4];
/** A leader and the small ones behind it, in the shape of a drop. */
const herd = (x: number, y: number, speed: number, n = 0): Layout => {
  const g = 30, small = COLS.flatMap((c, k) => Array.from({ length: c }, (_, i) => ({ x: x - 74 - k * g * 0.88, y: y + (i - (c - 1) / 2) * g, r: 9.2 })));
  return live(live(still([{ x, y, r: 38 }, ...small], g), drift(3.5, 110 + n * 13)), (d, _, f) => ({ ...d, x: d.x + (f - T.apart - 40) * speed }));
};
const LEAD: [number, number, number][] = [[560, 670, 0.8], [900, 870, 0.62], [400, 1050, 0.95], [810, 1250, 0.7], [470, 1450, 0.85], [900, 1650, 0.75]];
const herds: Layout = (() => {
  const all = LEAD.map(([x, y, v], n) => herd(x, y, v, n));
  const list = all.flatMap((l) => dotsOf(l).map((_, i) => [l, i] as const));
  return { n: list.length, gap: 30, name: "herds", at: (i, f) => list[i]![0].at(list[i]![1], f) };
})();
const together = live(crowd({ n: herds.n, x: 540, y: 980, gap: 33, dot: 9.6, loose: 0.24, wide: 1.18 }), drift(4, 120));
export const front = (f: number) => herds.at(COLS.reduce((a, b) => a + b, 0) + 1, f);          // the leader that is answered
const NAME = { font: face, wght: 800, width: 900, y: 800 }, tittle = letterDot("Mailinfra", 4, NAME);
const name = keep(word("Mailinfra", { ...NAME, gap: 10.5, fill: 0.48 }), disc(tittle.x, tittle.y, tittle.r + 5), true);
/** The open inbox again, by day, under the name: the dots the name does not need. */
const shore = live(keep(field, box(540, 1660, 1300, 560)), (d, _, f) => ({ ...d, r: 3 + 5.5 * smooth((d.y - 1380) / 420) * (0.5 + 0.5 * Math.sin((d.y - 1380) / 52 - f / 15 + Math.sin(d.x / 210 + f / 40))) }));
const stir = ripple({ at: T.stir, x: 910, y: 870, speed: 30, width: 150, reach: 1500 });

const hop = (f: number, at: number, up: number, len = 15) => (f > at && f < at + len ? 4 * up * lin(f, at, at + len) * (1 - lin(f, at, at + len)) : 0);

export const film: Film = {
  id: "254-english-dot-field", frames: 840, rest_from: 764, face, dots: 2592,
  look: { ground: "#12353D", dot: "#F3D3C1", accent: "#F0532D" },
  looks: [{ at: T.day, look: { ground: "#F3D3C1", dot: "#12353D", accent: "#DE431D" } }],
  start: dawn,
  turns: [
    { at: T.all, to: word("All", { ...ALL, dots: 2560, c: "accent", fill: 0.47 }), len: 13, spread: 0, order: "all" },          // every dot on the same frame: that is the line
    { at: T.plain, to: watched, len: 22, spread: 8, order: "out", about: [540, 900] },
    { at: T.spam, to: spam, len: 15, spread: 5, order: "out", about: MEET },
    { at: T.close, to: shut, len: 7, spread: 0 },
    { at: T.dawn, to: flood, len: 15, spread: 3, order: "down" },
    { at: T.day, to: land_(() => 0.1), len: 0 },
    { at: T.herd, to: together, len: 22, spread: 10, order: "in", about: [540, 980] },
    { at: T.apart, to: herds, len: 30, spread: 10, order: "right" },
    { at: T.home, to: join(name, shore), len: 26, spread: 14, order: "right" },
  ],
  star: [
    { near: [540, H + 10], keys: [
      { at: T.young, x: 540, y: H - 40, r: 40, c: "accent", len: 14, curve: "land" },
      { at: T.hop, to: (f) => ({ y: H - 40 - hop(f, T.hop, 150) - hop(f, T.hop2, 90, 12) }), len: 0 },
      { at: T.all, home: true, len: 13 },
      { at: T.plain + 8, x: 930, y: 1330, r: 21, c: "accent", len: 16 },
      { at: 280, x: 190, y: 1240, len: 13 }, { at: 306, x: 880, y: 960, len: 13 }, { at: 328, x: 150, y: 930, len: 13 },
      { at: T.rush, x: MEET[0], y: MEET[1], len: 12, curve: "soft" },
      { at: T.spam, x: bowl.x, y: bowl.y, r: bowl.r * 0.6, len: 15 },
      { at: T.close, r: 0, len: 6, curve: "hand" },
      { at: T.dawn, home: true, len: 0 },
    ] },
    { near: [1080, 870], keys: [
      { at: T.reply, x: 1240, y: 870, r: 38, c: "accent", len: 0 },
      { at: T.reply + 1, to: (f) => ({ x: front(f).x + 38 * 2 + 18, y: front(f).y }), len: 38, curve: "glide" },
      { at: T.home, x: 968, y: 640, r: 26, len: 34, curve: "hand" },
      { at: T.dot, x: tittle.x, y: tittle.y, r: tittle.r, len: 14, bend: 0.45, curve: "hand" },
      { at: T.wink, to: (f) => ({ y: tittle.y - hop(f, T.wink, 46, 16) }), len: 0 },
    ] },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }, { at: T.young - 4, v: [540, 1050, 1.32], len: 44 }, { at: T.send + 2, v: [540, 960, 1], len: 40 }, { at: T.reply + 2, v: [800, 830, 1.55], len: 40 }, { at: T.home - 4, v: [540, 960, 1], len: 34 }],
  last: (d, _, f) => { const v = f > T.stir && f < T.home + 6 ? stir(d.x, d.y, f) : 0; return v ? { ...d, r: d.r * (1 + 0.55 * v), y: d.y - 10 * v } : d; },
  says: [
    { say: "Dawn on", in: 0, out: 68, y: 470, size: 112, cut: true }, { say: "the open inbox.", in: 0, out: 68, y: 590, size: 112, cut: true },
    { say: "A young domain,", in: [69, 74, 81], out: 147, y: 470, size: 112 }, { say: "eager to be seen.", in: [109, 120, 125, 130], out: 147, y: 590, size: 112 },
    { say: "He sends to", in: [148, 154, 164], out: T.all, y: 470, size: 112 }, { say: "the whole list.", in: [166, 173, 191], out: T.all, y: 590, size: 112 },
    { say: "at once.", in: [213, 220], out: T.plain, y: 1220, size: 112 },
    { say: "The spam filter", in: [271, 279, 289], out: T.shut, y: 410, size: 112 }, { say: "is always watching.", in: [298, 310, 325], out: T.shut, y: 530, size: 112 },
    { say: "The older ones", in: T.day + 4, out: 505, y: 440, size: 112 }, { say: "know better.", in: [461, 470], out: 505, y: 560, size: 112 },
    { say: "Separate domains.", in: [513, 518], out: 551, y: 470, size: 112 },
    { say: "Slowly.", in: T.slow, out: T.reply, y: 470, size: 112 },
    { say: "A reply.", in: [591, 599], out: 634, y: 470, size: 112 },
    { say: "Remarkable.", in: 636, out: 662, y: 470, size: 112 },
    { say: "mailinfra.co", in: T.end, out: 840, y: 1060, size: 96 },
    { say: "Start free. Pay only when it works.", in: 750, out: 840, y: 1158, size: 56 },
  ],
  reads: [
    { word: "All", p: ALL, from: T.all + 13, to: T.plain }, { word: "spam", p: SPAM, from: T.spam + 20, to: T.dawn, intact: T.close },
    { word: "Mailinfra", p: NAME, from: T.dot + 14, to: 840 },
  ],
  bed: [
    { from: 0, to: T.all, chord: ["D2", "A2", "E3"], db: -36, fade: 24 }, { from: T.plain, to: T.shut + 4, chord: ["D2", "A2", "F3"], db: -36, fade: 20, fall: 10 },
    { from: T.dawn, to: T.home, chord: ["D2", "A2", "F#3"], db: -35, fade: 26 }, { from: T.home, to: 840, chord: ["G2", "D3", "F#3"], db: -35, fade: 26, fall: 34 },
  ],
  sounds: [
    { f: 2, s: "air", len: 40, db: -34 }, { f: T.young + 7, s: "pluck", note: "A4", db: -28 }, { f: T.hop + 15, s: "tap", note: "D5", db: -24 }, { f: T.hop2 + 12, s: "tap", note: "D5", db: -27 },
    { f: T.send + 2, s: "draw", note: "D4", to: "A4", len: 34, db: -29 }, { f: T.all + 7, s: "deep", note: "D2", db: -17 },
    { f: T.plain + 8, s: "air", len: 24, db: -31 },
    { f: 284, s: "tick", note: "D5", db: -28 }, { f: 310, s: "tick", note: "D5", db: -28 }, { f: 332, s: "tick", note: "D5", db: -28 }, { f: T.rush + 6, s: "tap", note: "D5", db: -23 },
    { f: T.shut + 5, s: "rim", db: -22 }, { f: T.spam + 13, s: "tom", note: "D3", db: -20 }, { f: T.close + 5, s: "thud", note: "D2", db: -17 },
    { f: T.dawn + 12, s: "air", len: 34, db: -28 }, { f: T.herd + 18, s: "tap", note: "D3", db: -28 },
    { f: T.apart + 20, s: "tap", note: "A3", db: -28 }, { f: T.apart + 25, s: "tap", note: "D4", db: -29 }, { f: T.apart + 30, s: "tap", note: "F#4", db: -30 },
    { f: T.reply + 24, s: "pluck", note: "A4", db: -26 }, { f: T.stir + 1, s: "glass", note: "D5", db: -29 },
    { f: T.home + 32, s: "tap", note: "D3", db: -24 }, { f: T.dot + 12, s: "pluck", note: "D5", db: -24 }, { f: T.wink + 16, s: "tap", note: "D5", db: -29 },
  ],
};
