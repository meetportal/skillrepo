import { box, closed, counterOf, disc, Dot, Film, grid, hand, inside, join, keep, Layout, letterDot, lin, live, mix, release, settle, still, union, word } from "../kits/dot-field/core";

const face = "redhat", GAP = 32, H = 1130;                    // H: the horizon
export const T = {
  young: 72, hop: 108, hop2: 126, send: 154, all: 206, plain: 240, rush: 345, shut: 376, spam: 384, close: 410, dawn: 426, day: 447,
  apart: 509, slow: 553, reply: 588, stir: 626, home: 653, dot: 688, herd: 708, end: 738, wink: 806,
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
const sunY = (f: number) => H + 262 - 180 * settle(f, -2, 34) - 8 * hand(f, 10, 74);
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
const MEET: [number, number] = [470, 1040];
const ring = (f: number): [number, number, number] => {
  const a = settle(f, 276, 13), b = settle(f, 308, 13), go = settle(f, T.rush + 1, 9);      // two sharp looks, each a little nearer; then once, and there
  return [mix(mix(mix(260, 720, a), 420, b), MEET[0], go), mix(mix(mix(980, 1290, a), 1420, b), MEET[1], go), mix(165, 62, settle(f, T.shut, 12))];
};
const watched = land_((x, y, f) => {
  const [cx, cy, r] = ring(f), d = Math.abs(Math.hypot(x - cx, y - cy) - r);
  return Math.max(4.2 * smooth((y - 600) / 150), 15.5 * smooth(1.25 - d / 48));
});
const SPAM = { font: face, wght: 800, width: 880, y: 840 }, bowl = counterOf("spam", 1, SPAM);
/** The word, and the dots that will fill the bowl of its p: they are there from the start, with no size. No other letter moves. */
const letters = word("spam", { ...SPAM, gap: 13.5 }), plug = inside(disc(bowl.x, bowl.y, bowl.r - 1), { gap: 13.5 });
const spam = join(letters, live(plug, (d, _, f) => { const q = Math.hypot(d.x - bowl.x, d.y - bowl.y) / bowl.r; return { ...d, r: d.r * settle(f, T.close + 5 * (1 - q), 7) }; }));

// ---- day: the second sunrise, and this one does not stop
const sun2 = (f: number) => lin(f, T.dawn - 1, T.day) ** 1.25 * 2250;
const flood = land_((x, y, f) => (f < T.dawn ? 0 : FULL * smooth((sun2(f) - Math.hypot(x - 540, y - 2010)) / 360)));
/** The same plain by day. x at T.slow, y and radius: the nearer, the larger. The first is the one that is answered. */
const OLD = [[255, 1335, 56], [590, 1205, 42], [840, 1490, 74], [330, 1600, 88]] as const;
const COME = [T.day + 2, 503, 508, 513], CLOSE = [518, 601, 698, 399], HERO = OLD[0];
const nudge = (f: number) => (f < T.stir || f > T.stir + 24 ? 0 : 14 * Math.sin(lin(f, T.stir, T.stir + 24) * Math.PI) * (1 - lin(f, T.stir, T.stir + 24)));
const away = (k: number, f: number) => (k ? hand(f, T.slow + 12, T.slow + 28) - hand(f, T.home + 24, T.home + 40) : 0);
const SENT = [T.day + 26, T.day + 56, T.slow - 1];
/** At the end one breath goes through them, from left to right, twice. */
const ROW = [1, 2, 3, 0], breath = (f: number, k: number) => [752, 792].reduce((q, at) => { const u = lin(f, at + ROW[k]! * 5, at + ROW[k]! * 5 + 18); return q + Math.sin(Math.PI * u); }, 0);
/** One of the older ones: comes in, walks, stands still for the answer, joins the others on the horizon. */
const old = (k: number, f: number): Dot => {
  const [x, y, r] = OLD[k]!, t = hand(f, T.home + 32, T.herd + 6 + k * 2), walk = Math.min(f, T.slow) - T.slow, end = r * 0.76;
  const px = x + walk * 0.55 - (k === 0 ? 420 : 1050) * (1 - settle(f, COME[k]!, 34)) - (k ? 0 : nudge(f) + 9 * SENT.reduce((q, at) => q + Math.sin(Math.PI * lin(f, at, at + 9)), 0));
  return { x: mix(px, CLOSE[k]!, t), y: mix(y, H - end + 4, t) - 12 * breath(f, k), r: mix(r, end, t) * (1 - away(k, f)) };
};
/** Room for them in the plain. */
const room = (x: number, y: number, f: number) => OLD.reduce((q, _, k) => { const o = old(k, f); return o.r < 1 ? q : Math.min(q, smooth((Math.hypot(x - o.x, y - o.y) - o.r - 8) / 16)); }, 1);
/** And a clear way in front of the first one, so that what he sends can be seen. */
const lane = (x: number, y: number, f: number) => (x < old(0, f).x ? 1 : mix(1, smooth((Math.abs(y - HERO[1]) - 26) / 30), hand(f, T.day + 14, T.day + 28) - hand(f, T.home + 4, T.home + 24)));
const seaAt = (x: number, y: number, f: number) => lin(f - (1990 - y) / 60, T.day - 2, T.day + 12) * room(x, y, f) * lane(x, y, f) * (2.9 + 3.4 * ((y - H) / 790)) * (0.84 + 0.16 * Math.sin((y - H) / 52 - f / 15 + Math.sin(x / 210 + f / 40)));
const sea = live(keep(field, box(540, H + 600, 2000, 1200)), (d, _, f) => ({ ...d, r: seaAt(d.x, d.y, f) }));
/** What they send: one, a gap, one. While the word is "Slowly." a single one is on its way: it is the one that comes back. */
const walkOf = (k: number, at: number, until: number, beat: number) => release({ head: (f) => old(k, f).x + OLD[k]![2] * 0.6, y: OLD[k]![1], at, until, beat, pace: 8, dot: 21, run: 1200 });
const day = join(sea, walkOf(0, T.day + 26, T.day + 60, 30));

// ---- the name: made of the plain, which stays where it is
const NAME = { font: face, wght: 800, width: 880, y: 535 }, tittle = letterDot("Mailinfra", 4, NAME), other = letterDot("Mailinfra", 2, NAME);
const name = join(keep(word("Mailinfra", { ...NAME, strokes: 4, fill: 0.46 }), union(disc(tittle.x, tittle.y, tittle.r + 5), disc(other.x, other.y, other.r + 5)), true), still([other], 99));

const hop = (f: number, at: number, up: number, len = 15) => (f > at && f < at + len ? 4 * up * lin(f, at, at + len) * (1 - lin(f, at, at + len)) : 0);

export const film: Film = {
  id: "254-english-dot-field", frames: 840, rest_from: 764, face, dots: 2592,
  look: { ground: "#12353D", dot: "#F3D3C1", accent: "#EA4A26" },
  looks: [{ at: T.day, look: { ground: "#F3D3C1", dot: "#12353D", accent: "#E34520" } }],
  start: dawn,
  turns: [
    { at: T.all, to: word("All", { ...ALL, dots: 1500, c: "accent", fill: 0.46 }), len: 13, spread: 0, order: "all" },          // every dot on the same frame: that is the line
    { at: T.plain, to: watched, len: 18, spread: 13, order: "chance" },
    { at: T.spam, to: spam, len: 15, spread: 5, order: "out", about: MEET },
    { at: T.dawn, to: flood, len: 8, spread: 13, order: "out", about: [540, 2010], under: true },
    { at: T.day, to: day, len: 0 },                                       // the day begins empty; the plain comes up again
    { at: T.home, to: join(name, sea), len: 22, spread: 14, order: "chance" },
  ],
  star: [
    { near: [540, H + 10], twin: true, keys: [
      { at: T.young, x: 540, y: H - 40, r: 40, c: "accent", len: 14, curve: "land" },
      { at: T.hop, to: (f) => ({ y: H - 40 - hop(f, T.hop, 282, 17) - hop(f, T.hop2, 70, 11) }), len: 0 },
      { at: T.all, home: true, len: 13 },
      { at: T.plain + 6, x: 900, y: 790, r: 21, c: "accent", len: 16 },
      { at: 290, to: (f) => ({ y: 790 - hop(f, 290, 84, 13) - hop(f, 321, 84, 13) }), len: 0 },
      { at: T.rush, x: MEET[0], y: MEET[1], len: 7, curve: "soft" },
      { at: T.spam, x: bowl.x, y: bowl.y, r: bowl.r * 0.6, len: 15 },
      { at: T.close, r: 0, len: 7, curve: "hand" },
      { at: T.dawn, home: true, len: 0 },
    ] },
    ...OLD.map((_, k) => ({ i: 1200 + k, twin: true, keys: [{ at: T.day, len: 0, to: (f: number) => old(k, f) }] })),
    { i: 1300, twin: true, keys: [                                         // the last one goes out slowly, somebody answers, it comes back
      { at: T.slow - 1, to: (f) => { const from = old(0, f).x + nudge(f) + HERO[2] + 21, back = f > T.reply + 12; return { x: from + (back ? 460 * (1 - lin(f, T.reply + 12, T.stir + 1)) ** 1.35 : 8.4 * (f - T.slow + 1)), y: HERO[1], r: 21 * lin(f, T.slow - 1, T.slow + 5), c: back ? "accent" : "dot" }; }, len: 0 },
      { at: T.home + 6, x: tittle.x, y: tittle.y - 120, r: tittle.r, len: 20, bend: 0.12, curve: "glide" },          // with the flock, above the name
      { at: T.dot, y: tittle.y, len: 10, curve: "land" },                                                       // and down onto its stem
      { at: T.wink, to: (f) => ({ y: tittle.y - hop(f, T.wink, 52, 16) }), len: 0 },
    ] },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }, { at: T.young - 4, v: [540, 1005, 1.24], len: 44 }, { at: T.all, v: [540, 960, 1], len: 13 }, { at: T.day, v: [540, 1195, 1.25], len: 0 }, { at: T.slow + 10, v: [430, 1250, 1.9], len: 30 }, { at: T.home - 2, v: [540, 960, 1], len: 32 }],
  says: [
    { say: "Dawn on", in: 0, out: 68, y: 470, size: 112, cut: true }, { say: "the open inbox.", in: 0, out: 68, y: 590, size: 112, cut: true },
    { say: "A young domain,", in: 72, out: 147, y: 470, size: 112 }, { say: "eager to be seen.", in: 109, out: 147, y: 590, size: 112 },
    { say: "He sends to", in: 148, out: T.all, y: 470, size: 112 }, { say: "the whole list.", in: 166, out: T.all, y: 590, size: 112 },
    { say: "at once.", in: [213, 220], out: T.plain, y: 1240, size: 112 },
    { say: "The spam filter", in: 271, out: 336, y: 410, size: 112 }, { say: "is always watching.", in: 297, out: 336, y: 530, size: 112 },
    { say: "for the one", in: 337, out: T.shut, y: 410, size: 112 }, { say: "that rushes.", in: 343, out: T.shut, y: 530, size: 112 },
    { say: "The older ones", in: T.day + 4, out: 505, y: 440, size: 112 }, { say: "know better.", in: 459, out: 505, y: 560, size: 112 },
    { say: "Separate domains.", in: 508, out: 551, y: 470, size: 112 },
    { say: "Slowly.", in: T.slow, out: T.reply, y: 470, size: 112, cut: true },
    { say: "A reply.", in: 592, out: 634, y: 470, size: 112 },
    { say: "Remarkable.", in: 636, out: 657, y: 470, size: 112, cut: true },
    { say: "keeps the herd together.", in: 693, out: 736, y: 745, size: 80 },
    { say: "Start free at mailinfra.co", in: T.end + 2, out: 840, y: 745, size: 80 },
    { say: "Pay only when it works", in: 758, out: 840, y: 845, size: 70 },
  ],
  reads: [
    { word: "All", p: ALL, from: T.all + 13, to: T.plain }, { word: "spam", p: SPAM, from: T.spam + 20, to: T.dawn, intact: T.close + 1 },
    { word: "Mailinfra", p: NAME, from: T.dot + 11, to: 840 },
  ],
  bed: [
    { from: 0, to: T.all, chord: ["D2", "A2", "E3"], db: -36, fade: 24 }, { from: T.plain, to: T.shut + 4, chord: ["D2", "A2", "F3"], db: -36, fade: 20, fall: 10 },
    { from: T.dawn, to: T.home, chord: ["D2", "A2", "F#3"], db: -35, fade: 26 }, { from: T.home, to: 840, chord: ["G2", "D3", "F#3"], db: -35, fade: 26, fall: 34 },
  ],
  sounds: [
    { f: 2, s: "air", len: 40, db: -34 }, { f: T.young + 7, s: "pluck", note: "A4", db: -28 }, { f: T.hop + 17, s: "tap", note: "D5", db: -24 }, { f: T.hop2 + 11, s: "tap", note: "D5", db: -27 },
    { f: T.send + 2, s: "draw", note: "D4", to: "A4", len: 34, db: -29 }, { f: T.all + 7, s: "deep", note: "D2", db: -17 },
    { f: T.plain + 8, s: "air", len: 24, db: -31 },
    { f: 279, s: "tick", note: "A3", db: -28 }, { f: 311, s: "tick", note: "A3", db: -28 }, { f: 302, s: "tap", note: "D5", db: -30 }, { f: 334, s: "tap", note: "D5", db: -30 }, { f: T.rush + 5, s: "tap", note: "D5", db: -21 },
    { f: T.shut + 5, s: "rim", db: -22 }, { f: T.spam + 13, s: "tom", note: "D3", db: -20 }, { f: T.close + 5, s: "thud", note: "D2", db: -17 },
    { f: T.dawn + 12, s: "air", len: 34, db: -28 },
    { f: T.day + 14, s: "tap", note: "D2", db: -24 },
    { f: T.day + 26, s: "tick", note: "A3", db: -26 }, { f: T.day + 56, s: "tick", note: "A3", db: -27 },            // one, a gap, one
    { f: 517, s: "tap", note: "F#3", db: -30 }, { f: 523, s: "tap", note: "A2", db: -29 }, { f: 529, s: "tap", note: "D3", db: -30 },
    { f: T.slow - 1, s: "tick", note: "A3", db: -25 },
    { f: T.stir + 1, s: "pluck", note: "D5", db: -23 },
    { f: T.home + 20, s: "tap", note: "D3", db: -23 }, { f: T.dot + 7, s: "pluck", note: "A4", db: -24 }, { f: T.herd + 4, s: "tom", note: "D3", db: -24 }, { f: T.wink + 16, s: "tap", note: "D5", db: -29 },
  ],
};
