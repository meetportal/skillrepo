import { band, box, closed, counterOf, disc, Dot, Film, grid, hand, inside, join, keep, Layout, letterDot, lin, live, mix, release, settle, still, union, word } from "../kits/dot-field/core";

const face = "redhat", GAP = 32, H = 1130;                    // H: the horizon
export const T = {
  young: 72, hop: 108, hop2: 126, send: 154, all: 206, plain: 240, rush: 345, shut: 376, spam: 384, close: 410, dawn: 426, day: 447,
  herd: 447, apart: 509, slow: 553, reply: 588, stir: 628, home: 646, name: 672, dot: 710, end: 738, wink: 806,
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
const MEET: [number, number] = [470, 1040];
/** It goes its round slowly and evenly, stops dead when something fidgets, and is there first. */
const ring = (f: number): [number, number, number] => {
  const w = lin(f, T.plain, 312), stop = w - 0.1 * w ** 8, go = settle(f, T.rush, 16), a = 2.75 - 2.9 * stop;
  return [mix(500 + 270 * Math.cos(a), MEET[0], go), mix(1140 + 190 * Math.sin(a), MEET[1], go), mix(165, 62, settle(f, T.shut, 12))];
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
/** Seven of them. Behind each what it still has to send, three rows, waiting; in front what it sends: one, a gap, one. */
const PACE = 5.2, BEAT = 25;
const LANES = [[690, 400], [865, 330], [1040, 460], [1215, 270], [1390, 420], [1565, 340], [1740, 450]].map(([y, x]) => ({ y: y!, x: x! }));
const HERO = 1;
const came = (k: number) => (k === HERO ? T.day - 3 : T.apart - 6 + [32, 0, 8, 24, 16, 40, 48][k]!);
const lead = (k: number, f: number) => LANES[k]!.x - 60 + (f - T.day) * 0.45 - 1000 * (1 - settle(f, came(k), 34)) - (k === HERO ? 20 * nudge(f) : 0);
const nudge = (f: number) => (f < T.stir ? 0 : Math.exp(-(f - T.stir) / 7) * Math.sin(Math.min(Math.PI, (f - T.stir) / 4)));
const hush = (k: number, f: number) => (k === HERO ? 1 : 1 - 0.62 * hand(f, T.reply + 2, T.reply + 26));      // the others step back for the answer
const LAST = T.reply - 8;                                                                                      // the hero waits after this one
const sent = (k: number) => release({ head: (f) => lead(k, f) + 14, y: LANES[k]!.y, at: came(k) + 20 + ((k * 7) % 5) * 5, until: k === HERO ? LAST : 1e9, beat: BEAT, pace: PACE, dot: (f) => 13 * hush(k, f) });
const lanes = join(...LANES.flatMap((l, k) => [sent(k), band({ n: 26, gap: 24, dot: 7.4, lead: (f) => 40 * hush(k, f), head: (f) => lead(k, f), path: () => l.y })]));
const bands = live(lanes, (d, _, f) => { const k = LANES.findIndex((l) => Math.abs(l.y - d.y) < 60); return d.r < 10 && d.r > 0 && d.x < lead(k, f) ? { ...d, r: 7.4 * hush(k, f) } : d; });
// ---- together: the lines close up into one block, and the name is what stays of it
const NAME = { font: face, wght: 800, width: 850, y: 800 }, tittle = letterDot("Mailinfra", 4, NAME), other = letterDot("Mailinfra", 2, NAME), GN = 10.4;
const solid = join(keep(word("Mailinfra", { ...NAME, gap: GN, fill: 0.45 }), union(disc(tittle.x, tittle.y, tittle.r + 5), disc(other.x, other.y, other.r + 5)), true), still([other], 99));
const name = live(solid, (d, _, f) => ({ ...d, r: d.r * (d.r < 9 ? 1 + 0.16 * hand(f, T.name + 14, T.name + 30) : 1) }));        // the dots close up once they stand
const block = grid({ cols: 84, rows: 18, gap: GN * 0.98, kind: "offset", y: 812, dot: 4.3 });
/** The open inbox again, by day, under the name; it comes up when the name stands. */
const shore = live(keep(field, box(540, 1660, 1300, 560)), (d, _, f) => ({ ...d, r: lin(f - (1920 - d.y) / 24, T.name + 14, T.name + 34) * (3 + 2.8 * smooth((d.y - 1380) / 420) * (0.5 + 0.5 * Math.sin((d.y - 1380) / 52 - f / 15 + Math.sin(d.x / 210 + f / 40)))) }));
const low = (d: Dot) => d.y > 1350;

const hop = (f: number, at: number, up: number, len = 15) => (f > at && f < at + len ? 4 * up * lin(f, at, at + len) * (1 - lin(f, at, at + len)) : 0);

export const film: Film = {
  id: "254-english-dot-field", frames: 840, rest_from: 764, face, dots: 2592,
  look: { ground: "#12353D", dot: "#F3D3C1", accent: "#F0532D" },
  looks: [{ at: T.day, look: { ground: "#F3D3C1", dot: "#12353D", accent: "#DE431D" } }],
  start: dawn,
  turns: [
    { at: T.all, to: word("All", { ...ALL, dots: 2560, c: "accent", fill: 0.47 }), len: 13, spread: 0, order: "all" },          // every dot on the same frame: that is the line
    { at: T.plain, to: watched, len: 14, spread: 14, order: "out", about: [330, 830], under: true },
    { at: T.spam, to: spam, len: 15, spread: 5, order: "out", about: MEET },
    { at: T.dawn, to: flood, len: 8, spread: 13, order: "out", about: [540, 2010], under: true },
    { at: T.day, to: bands, len: 0 },                                     // the day begins empty; they come in by themselves
    { at: T.home, to: join(block, shore), len: 22, spread: 4, order: "all", under: low },
    { at: T.name, to: join(name, shore), len: 16, spread: 0, order: "all", under: low },
  ],
  star: [
    { near: [540, H + 10], twin: true, keys: [
      { at: T.young, x: 540, y: H - 40, r: 40, c: "accent", len: 14, curve: "land" },
      { at: T.hop, to: (f) => ({ y: H - 40 - hop(f, T.hop, 150) - hop(f, T.hop2, 90, 12) }), len: 0 },
      { at: T.all, home: true, len: 13 },
      { at: T.plain + 6, x: 850, y: 800, r: 21, c: "accent", len: 16 },
      { at: 284, to: (f) => ({ y: 800 - hop(f, 284, 54, 12) - hop(f, 298, 40, 11) - hop(f, 326, 30, 10) }), len: 0 },
      { at: T.rush, x: MEET[0], y: MEET[1], len: 13, curve: "soft" },
      { at: T.spam, x: bowl.x, y: bowl.y, r: bowl.r * 0.6, len: 15 },
      { at: T.close, r: 0, len: 7, curve: "hand" },
      { at: T.dawn, home: true, len: 0 },
    ] },
    { near: [540, 865], twin: true, keys: [                                // one of his own comes back, on the way it went
      { at: T.reply - 2, to: (f) => ({ x: mix(1130, lead(HERO, f) + 20 * nudge(f) + 62, lin(f, T.reply - 2, T.stir)), y: 865 - 50 * (1 - hand(f, T.stir - 11, T.stir)), r: 21, c: "accent" }), len: 0 },
      { at: T.home, x: tittle.x, y: 640, r: tittle.r, len: 22, curve: "glide" },
      { at: T.dot, y: tittle.y, len: 10, curve: "land" },
      { at: T.wink, to: (f) => ({ y: tittle.y - hop(f, T.wink, 60, 16) }), len: 0 },
    ] },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }, { at: T.young - 4, v: [540, 1005, 1.24], len: 44 }, { at: T.all, v: [540, 960, 1], len: 13 }, { at: T.day, v: [400, 865, 2], len: 0 }, { at: T.apart - 6, v: [540, 960, 1], len: 34 }, { at: T.reply - 4, v: [590, 840, 1.75], len: 32 }, { at: T.home - 6, v: [540, 960, 1], len: 28 }],
  says: [
    { say: "Dawn on", in: 0, out: 68, y: 470, size: 112, cut: true }, { say: "the open inbox.", in: 0, out: 68, y: 590, size: 112, cut: true },
    { say: "A young domain,", in: 72, out: 147, y: 470, size: 112 }, { say: "eager to be seen.", in: 109, out: 147, y: 590, size: 112 },
    { say: "He sends to", in: 148, out: T.all, y: 470, size: 112 }, { say: "the whole list.", in: 166, out: T.all, y: 590, size: 112 },
    { say: "at once.", in: [213, 220], out: T.plain, y: 1240, size: 112 },
    { say: "The spam filter", in: 271, out: 336, y: 410, size: 112 }, { say: "is always watching.", in: 298, out: 336, y: 530, size: 112 },
    { say: "for the one", in: 337, out: T.shut, y: 410, size: 112 }, { say: "that rushes.", in: 337, out: T.shut, y: 530, size: 112 },
    { say: "The older ones", in: T.day + 4, out: 505, y: 440, size: 112 }, { say: "know better.", in: 459, out: 505, y: 560, size: 112 },
    { say: "Separate domains.", in: 511, out: 551, y: 470, size: 112 },
    { say: "Slowly.", in: T.slow, out: T.reply, y: 470, size: 112, cut: true },
    { say: "A reply.", in: 592, out: 634, y: 470, size: 112 },
    { say: "Remarkable.", in: 636, out: 662, y: 470, size: 112, cut: true },
    { say: "keeps the herd together.", in: 690, out: 736, y: 1040, size: 76 },
    { say: "Start free at mailinfra.co", in: T.end + 2, out: 840, y: 1040, size: 76 },
    { say: "Pay only when it works.", in: 758, out: 840, y: 1140, size: 76 },
  ],
  reads: [
    { word: "All", p: ALL, from: T.all + 13, to: T.plain }, { word: "spam", p: SPAM, from: T.spam + 20, to: T.dawn, intact: T.close + 1 },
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
    { f: 296, s: "tap", note: "D5", db: -29 }, { f: 309, s: "tap", note: "D5", db: -30 }, { f: 336, s: "tap", note: "D5", db: -31 }, { f: T.rush + 8, s: "tap", note: "D5", db: -23 },
    { f: T.shut + 5, s: "rim", db: -22 }, { f: T.spam + 13, s: "tom", note: "D3", db: -20 }, { f: T.close + 5, s: "thud", note: "D2", db: -17 },
    { f: T.dawn + 12, s: "air", len: 34, db: -28 },
    ...[0, 1, 2, 3, 4].map((n) => ({ f: T.day + 17 + n * BEAT, s: "tick", note: "A3", db: -27 - n * 0.8 })),       // one, a gap, one
    { f: T.apart + 12, s: "tap", note: "D3", db: -29 }, { f: T.apart + 28, s: "tap", note: "A3", db: -30 },
    { f: T.stir, s: "pluck", note: "D5", db: -23 },
    { f: T.home + 18, s: "tap", note: "A2", db: -24 }, { f: T.name + 9, s: "tap", note: "D3", db: -22 }, { f: T.dot + 6, s: "pluck", note: "A4", db: -24 }, { f: T.wink + 16, s: "tap", note: "D5", db: -29 },
  ],
};
