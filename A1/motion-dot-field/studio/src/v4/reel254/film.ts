import { box, closed, counterOf, disc, Dot, Film, grid, hand, inside, join, keep, Layout, letterDot, lin, live, mix, settle, still, track, union, word, wordShape } from "../kits/dot-field/core";

const face = "redhat", GAP = 32, H = 1130;                    // H: the horizon
export const T = {
  young: 72, hop: 108, hop2: 126, send: 154, all: 206, plain: 240, rush: 352, shut: 378, spam: 386, close: 413, dawn: 425, day: 446,
  herd: 447, apart: 509, slow: 553, reply: 588, stir: 636, home: 649, name: 673, dot: 712, end: 738, wink: 806,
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
/** His mail runs out from him row by row; the row that has just been reached swells. */
const front = (d: Dot, f: number) => (lin(f, T.send, T.send + 44) ** 1.15) * 1250 - Math.hypot(d.x - 540, d.y - H + 40);
const dawn: Layout = live(land_(sunrise), (d, _, f) => { const q = front(d, f); return f <= T.send ? d : { ...d, r: d.r + (d.r > 0.3 ? 7 * smooth(1 - Math.abs(q - 40) / 90) : 0), c2: "accent", v: smooth(q / 60) }; });

const ALL = { font: face, wght: 800, width: 880, y: 810 };

// ---- the ring that looks for the one that rushes
const MEET: [number, number] = [560, 1010];
const ring = (f: number) => track(f, [
  { at: 0, v: [250, 1010, 165] }, { at: 264, v: [590, 1190, 165], len: 24, ease: "hand" }, { at: 302, v: [500, 850, 165], len: 24, ease: "hand" }, { at: 334, v: [...MEET, 165], len: 18, ease: "hand" }, { at: T.shut, v: [...MEET, 62], len: 12, ease: "soft" },
]) as [number, number, number];
const watched = land_((x, y, f) => {
  const [cx, cy, r] = ring(f), d = Math.abs(Math.hypot(x - cx, y - cy) - r);
  return Math.max(4.2 * smooth((y - 600) / 150), 15.5 * smooth(1.25 - d / 48));
});
const SPAM = { font: face, wght: 800, width: 880, y: 840 }, bowl = counterOf("spam", 1, SPAM);
const spam = word("spam", { ...SPAM, gap: 13.5 }), shut = inside(union(wordShape("spam", SPAM), disc(bowl.x, bowl.y, bowl.r + 14)), { gap: 13.5 });

// ---- day: the bowl that has closed grows until it is the ground
const flood = land_((x, y, f) => (f < T.dawn ? 0 : FULL * smooth((lin(f, T.dawn - 2, T.day) ** 1.3 * 1700 - Math.hypot(x - bowl.x, y - bowl.y)) / 420)));
/** One domain and its mail: a leader, and behind it an even band of three rows that goes exactly where the leader went. All stop when somebody answers. */
const STEP = 23, LONG = 44;
const LANES = [{ y: 690, x: 600 }, { y: 860, x: 700 }, { y: 1030, x: 640 }, { y: 1200, x: 880 }, { y: 1370, x: 500 }, { y: 1540, x: 760 }, { y: 1710, x: 430 }].map((l, k) => ({ ...l, at: k === 2 ? T.day - 4 : T.apart - 6 + [15, 0, 0, 5, 9, 7, 12][k]! }));
const gone = (f: number) => { const e = T.reply + 34, q = Math.min(f, e); return q > T.reply + 6 ? 2.7 * (q - ((q - T.reply - 6) ** 2) / 56) : 2.7 * q; };
const lead = (k: number, f: number) => { const l = LANES[k]!; return l.x + gone(f) - gone(900) - 1150 * (1 - settle(f, l.at, 38)); };
const path = (k: number, x: number) => LANES[k]!.y + 24 * Math.sin(x / 150 + k * 1.7);
const close_ = (f: number) => settle(f, T.home, 24);            // at the end all of them close ranks
const bands: Layout = { n: LANES.length * (1 + LONG * 3), gap: STEP, name: "bands", at: (i, f) => {
  const k = Math.floor(i / (1 + LONG * 3)), j = (i % (1 + LONG * 3)) - 1, t = close_(f), y0 = 800 + (k - 3) * 62;
  const head = mix(lead(k, f), 960, t), row = (j % 3) - 1, x = j < 0 ? head : head - mix(74, 58, t) - (Math.floor(j / 3) + (row ? 0.5 : 0)) * STEP * 1.05;
  return { x, y: mix(path(k, x), y0, t) + (j < 0 ? 0 : row * STEP * 0.9), r: j < 0 ? mix(40, 27, t) : 7.8 };
} };
const NAME = { font: face, wght: 800, width: 900, y: 800 }, tittle = letterDot("Mailinfra", 4, NAME), other = letterDot("Mailinfra", 2, NAME);
const name = join(keep(word("Mailinfra", { ...NAME, gap: 10.5, fill: 0.47 }), union(disc(tittle.x, tittle.y, tittle.r + 5), disc(other.x, other.y, other.r + 5)), true), still([other], 99));
/** The open inbox again, by day, under the name: the dots the name does not need. */
const shore = live(keep(field, box(540, 1660, 1300, 560)), (d, _, f) => ({ ...d, r: 3 + 3.6 * smooth((d.y - 1380) / 420) * (0.5 + 0.5 * Math.sin((d.y - 1380) / 52 - f / 15 + Math.sin(d.x / 210 + f / 40))) }));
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
    { at: T.dawn, to: flood, len: 8, spread: 10, under: true, order: "out", about: [bowl.x, bowl.y] },
    { at: T.day, to: bands, len: 0 },                                     // the day begins empty; the bands come in by themselves
    { at: T.name, to: join(name, shore), len: 24, spread: 3, order: "all" },
  ],
  star: [
    { near: [540, H + 10], twin: true, keys: [
      { at: T.young, x: 540, y: H - 40, r: 40, c: "accent", len: 14, curve: "land" },
      { at: T.hop, to: (f) => ({ y: H - 40 - hop(f, T.hop, 150) - hop(f, T.hop2, 90, 12) }), len: 0 },
      { at: T.all, home: true, len: 13 },
      { at: T.plain + 8, x: 930, y: 1330, r: 21, c: "accent", len: 16 },
      { at: 292, x: 900, y: 760, len: 12 }, { at: 326, x: 230, y: 1540, len: 14 },
      { at: T.rush, x: MEET[0], y: MEET[1], len: 12, curve: "soft" },
      { at: T.spam, x: bowl.x, y: bowl.y, r: bowl.r * 0.6, len: 15 },
      { at: T.close, r: 0, len: 6, curve: "hand" },
      { at: T.dawn, home: true, len: 0 },
    ] },
    { near: [1080, 860], twin: true, keys: [
      { at: T.reply, x: 1320, y: 860, r: 40, c: "accent", len: 0 },
      { at: T.reply + 1, to: (f) => { const x = lead(1, 900) + 98 + 300 * (1 - lin(f, T.reply + 4, T.reply + 34)); return { x, y: path(1, lead(1, 900)) - hop(f, T.reply + 4, 80, 15) - hop(f, T.reply + 19, 44, 13) }; }, len: 0 },
      { at: T.home - 2, x: 1000, y: 590, r: 26, len: 16, curve: "soft" },
      { at: T.dot, x: tittle.x, y: tittle.y, r: tittle.r, len: 14, bend: 0.45, curve: "hand" },
      { at: T.wink, to: (f) => ({ y: tittle.y - hop(f, T.wink, 46, 16) }), len: 0 },
    ] },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }, { at: T.young - 4, v: [540, 1050, 1.3], len: 44 }, { at: T.all, v: [540, 960, 1], len: 13 }, { at: T.day, v: [330, 1010, 2], len: 0 }, { at: T.day + 1, v: [390, 1010, 2], len: 62, curve: "hand" }, { at: T.apart - 4, v: [540, 960, 1], len: 34 }, { at: T.reply + 2, v: [770, 840, 1.6], len: 40 }, { at: T.home - 4, v: [540, 960, 1], len: 34 }],
  // one small nod, and it runs back through his own band
  last: (d, i, f) => (f > T.stir && f < T.home && Math.abs(d.y - 860) < 75 ? { ...d, y: d.y - 13 * smooth(1 - Math.abs(lead(1, f) - d.x - (f - T.stir - 6) * 34) / 170) } : d),
  says: [
    { say: "Dawn on", in: 0, out: 68, y: 470, size: 112, cut: true }, { say: "the open inbox.", in: 0, out: 68, y: 590, size: 112, cut: true },
    { say: "A young domain,", in: 72, out: 147, y: 470, size: 112 }, { say: "eager to be seen.", in: 109, out: 147, y: 590, size: 112 },
    { say: "He sends to", in: 148, out: T.all, y: 470, size: 112 }, { say: "the whole list.", in: 166, out: T.all, y: 590, size: 112 },
    { say: "at once.", in: [213, 220], out: T.plain, y: 1240, size: 112 },
    { say: "The spam filter", in: 271, out: T.shut, y: 410, size: 112 }, { say: "is always watching.", in: 298, out: T.shut, y: 530, size: 112 },
    { say: "The older ones", in: T.day + 4, out: 505, y: 440, size: 112 }, { say: "know better.", in: 459, out: 505, y: 560, size: 112 },
    { say: "Separate domains.", in: 511, out: 551, y: 470, size: 112 },
    { say: "Slowly.", in: T.slow, out: T.reply, y: 470, size: 112 },
    { say: "A reply.", in: 592, out: 630, y: 470, size: 112 },
    { say: "Remarkable.", in: 632, out: 657, y: 470, size: 112 },
    { say: "keeps the herd together.", in: 696, out: 736, y: 1040, size: 76 },
    { say: "Start free at mailinfra.co", in: T.end + 2, out: 840, y: 1040, size: 76 },
    { say: "Pay only when it works.", in: 758, out: 840, y: 1140, size: 60 },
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
    { f: 297, s: "tick", note: "D5", db: -28 }, { f: 332, s: "tick", note: "D5", db: -28 }, { f: T.rush + 6, s: "tap", note: "D5", db: -23 },
    { f: T.shut + 5, s: "rim", db: -22 }, { f: T.spam + 13, s: "tom", note: "D3", db: -20 }, { f: T.close + 5, s: "thud", note: "D2", db: -17 },
    { f: T.dawn + 12, s: "air", len: 34, db: -28 }, { f: T.herd + 14, s: "tap", note: "D3", db: -27 },
    { f: T.apart + 20, s: "tap", note: "A3", db: -28 }, { f: T.apart + 25, s: "tap", note: "D4", db: -29 }, { f: T.apart + 30, s: "tap", note: "F#4", db: -30 },
    { f: T.reply + 19, s: "tap", note: "D5", db: -27 }, { f: T.reply + 33, s: "pluck", note: "A4", db: -26 }, { f: T.stir + 1, s: "glass", note: "D5", db: -29 },
    { f: T.home + 12, s: "tap", note: "A3", db: -27 }, { f: T.name + 14, s: "tap", note: "D3", db: -24 }, { f: T.dot + 12, s: "pluck", note: "D5", db: -24 }, { f: T.wink + 16, s: "tap", note: "D5", db: -29 },
  ],
};
