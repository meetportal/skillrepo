import { clamp, dot, DotKey, ease, film, Film, inkOf, letterOf, line, lockup, mix, P, pluck, say, spell, steps, wire } from "../kits/dot-and-line/core";

/** No answer. Everything that is sent leaves at the top and stays gone, until the camera goes to look. The first dot with a colour is the first that comes back. */
const FRAMES = 840;
const type = { font: "outfit", size: 72, wght: 400, track: -0.012 };
const X = 540, HOME = 850, CAP = 1197, LID = -1370;

const F = {
  hello: 0, peek: 48, nothing: 78,
  follow: 110, send2: 120, more: 150,
  bump: 194, hits: [218, 234, 250],
  no: 272, flat: 277, answer: 310, round: 325,
  where: 364, rise: 396, lid: 430, never: 436,
  set: 484, open: 499, inRing: 523, second: 532, light: 545, down: 558,
  peek2: 644, reply: 624, touch: 658, re: 674, there: 684, name: 724,
};
const TOP = [216, 156, 112]; // what you have left after each hello

// ---------------------------------------------------------------- you
/** On tiptoe: the dot gets taller, its foot stays where it is. */
const peek = (at: number, r: number, len = 16, y = HOME): DotKey[] => [
  { at, len: 10, ease: "hand", sy: 1.13, sx: 0.95, y: y - r * 0.13 },
  { at: at + len, len: 8, ease: "hand", sy: 1, sx: 1, y },
];
const push = (at: number, r: number): DotKey[] => [
  { at: at - 6, len: 6, ease: "hand", sy: 0.88, sx: 1.06, y: HOME + 11 },
  { at, len: 5, sy: 1, sx: 1, y: HOME, r },
];
const SMALL = 66;
const re = say("Re:", { at: F.re, out: F.name + 4, exit: 8, x: X + 10, y: 900, size: 470, wght: 500, track: -0.04, hide: [2], letters: spell(F.re, 2, 3), touch: true, set: true });
const end = lockup({ at: F.name + 4, end: FRAMES, name: "Mailinfra:", y: 850, size: 200, small: 68, steps: [16, 28], hide: [9], letters: spell(F.name + 2, 9, 1.3), offer: "Pay only when it works." });
end[0]!.wght = 500; end[1]!.wght = 600;
/** The two dots of a colon. */
const colon = (s: typeof re, index: number) => { const b = letterOf(s, type, index), r = (b.x1 - b.x0) / 2, x = (b.x0 + b.x1) / 2; return { r, up: { x, y: b.y0 + r }, low: { x, y: b.y1 - r } }; };
const c1 = colon(re, 2), c2 = colon(end[0]!, 9);
const BIG = 100, REPLY = 60, NOD = 800;

const you = dot({ x: X, y: HOME, r: 224 }, [
  { at: 0, len: 14, ease: "soft", r: TOP[0] },
  ...peek(F.peek, TOP[0]!),
  ...push(F.send2, TOP[1]!),
  // three jumps, each higher, the head against the sentence
  ...F.hits.flatMap((h, i): DotKey[] => [
    { at: h - 8, len: 8, ease: "soft", y: [650, 520, 390][i]! + TOP[1]! },
    { at: h, len: 8, ease: "fall", y: i < 2 ? [720, 620][i]! + TOP[1]! : HOME, ...(i === 2 ? { len: 13, r: SMALL } : {}) },
  ]),
  { at: F.flat, len: 0, r: 0 }, { at: F.round + 10, len: 0, r: SMALL },
  ...peek(F.where + 6, SMALL, 12),
  // back in the light
  { at: F.light + 18, len: 0, r: BIG },
  ...peek(F.peek2 - 8, BIG, 14),
  { at: F.touch, len: 4, ease: "soft", sy: 0.93, sx: 1.03, y: HOME + 8 }, { at: F.touch + 4, len: 9, sy: 1, sx: 1, y: HOME },
  { at: F.re - 6, len: 18, ease: "glide", x: c1.low.x, y: c1.low.y, r: c1.r },
  { at: F.name, len: 22, ease: "glide", x: c2.low.x, y: c2.low.y, r: c2.r },
]);
const reply = dot({ x: X, y: -60, r: 0, accent: 1 }, [
  { at: F.reply, len: 0, r: REPLY },
  { at: F.reply, len: F.touch - F.reply, ease: "pen", y: HOME - BIG - REPLY + 2 },
  { at: F.touch, len: 12, ease: "soft", y: HOME - BIG - REPLY - 26 },
  { at: F.re - 6, len: 18, ease: "glide", x: c1.up.x, y: c1.up.y, r: c1.r },
  { at: F.name, len: 22, ease: "glide", x: c2.up.x, y: c2.up.y, r: c2.r },
  { at: NOD, len: 7, ease: "soft", y: c2.up.y - 26 }, { at: NOD + 7, len: 7, ease: "fall", y: c2.up.y },
]);

// ---------------------------------------------------------------- what was sent
const WHO = 84;
const THEM = { x: X, y: LID - 190 }, r = 40, BAR = 48, UNDER = LID + BAR / 2 + r;
const sent = (from: number, top: number, x: number, then: DotKey[]) => dot({ x: X, y: HOME - top, r: 0 }, [
  { at: from, len: 0, r },
  { at: from, len: 30, ease: "fall", y: -90 },
  { at: from + 30, len: 20, ease: "even", y: UNDER },
  { at: from + 56, len: 14, x },
  ...then,
]);
const one = sent(F.hello, 232, 116, [
  { at: F.open + 6, len: F.inRing - F.open - 6, ease: "hand", x: THEM.x, y: THEM.y, arc: 90 }, { at: F.inRing, len: 0, r: 0 },
]);
const two = sent(F.send2, 140, 226, [{ at: F.open + 9, len: F.second - F.open - 9, ease: "hand", x: THEM.x, y: THEM.y, arc: 90 }, { at: F.second, len: 0, r: 0 }]);
const them = dot({ ...THEM, r: 0 }, [
  { at: F.open + 14, len: 0, r: WHO }, { at: F.inRing - 4, len: 10, ease: "land", r: 124 }, { at: F.second - 4, len: 11, ease: "land", r: 172 },
]);

/** The third hello is the sentence itself. It gets bumped, leaves, and is found again. */
const bumped = say("Just bumping this up.", { at: [F.bump, F.bump + 4, F.bump + 8, F.bump + 12], out: F.light + 40, exit: 0, x: X, y: 700, world: true, touch: true, set: true });
const ink = inkOf(bumped, type), AIR = 14;
const levels = [0, 520 - 650, 390 - 650].map((v) => v + 650 - AIR - ink.y1), LAST = LID + BAR / 2 + 38 - ink.y0;
const bump = (f: number): P & { rot: number } => {
  const [a, b, c] = F.hits as [number, number, number];
  let y = levels[0]!;
  if (f >= a) y = mix(levels[0]!, levels[1]!, ease("soft", f, a, 12));
  if (f >= b) y = mix(levels[1]!, levels[2]!, ease("soft", f, b, 12));
  if (f >= c) y = levels[2]! - 62 * (f - c);
  if (f >= F.lid - 24) y = mix(LAST + 900, LAST, clamp((f - F.lid + 24) / 24));
  if (f >= F.lid) y = LAST + 16 * Math.sin(Math.PI * clamp((f - F.lid) / 12));
  if (f > F.light) y = LAST - 1000 * ease("fall", f, F.light, 34);
  // the front corner hits first, the rest comes round and stays hanging
  const rot = f < F.lid ? 0 : (3.6 + 2.4 * Math.exp(-(f - F.lid) / 7) * -Math.cos((f - F.lid) / 2.6)) * clamp((f - F.lid) / 4) * (1 - ease("hand", f, F.open + 10, 28));
  return { x: f > F.lid - 24 ? (306 - ink.x0) * (1 - ease("hand", f, F.open + 10, 28)) : 0, y, rot };
};
bumped.move = bump;

// ---------------------------------------------------------------- lines
const dash = steps(0.5, [[F.flat, 12, 300, "soft"], [F.round, 10, 0.5, "hand"]]);
const half = steps(700, [[F.open, 14, 0.5, "hand"]]);
const lidY = (f: number) => mix(LID, THEM.y, ease("hand", f, F.open, 14));

const DOWN = 34;
export const score: Film = film({
  frames: FRAMES, rest_from: F.name + 41,
  dark: { ground: "#3A0E1D", ink: "#E2EADC" }, light: { ground: "#DCE5D8", ink: "#3A0E1D" }, accent: "#F0387A", start: "dark",
  type,
  floods: [{ at: F.light, to: "light", from: "them", len: 20 }],
  says: [
    say("You said hello.", { at: [-9, -9, -9], out: 44, y: CAP }),
    say("Nothing.", { at: F.nothing, out: F.follow - 4, y: CAP }),
    say("You followed up.", { at: F.follow, out: F.more - 4, y: CAP }),
    say("More nothing.", { at: F.more, out: F.bump - 6, y: CAP }),
    bumped,
    say("So that’s a no.", { at: F.no, out: F.answer - 4, y: CAP }),
    say("A no would be\nan answer.", { at: F.answer, out: F.where - 4, y: CAP }),
    say("Where did it go?", { at: F.where, out: F.rise + 4, y: CAP }),
    say("They never got it.", { at: F.never, out: F.set - 4, y: CAP }),
    say("We make sure\nthey get it.", { at: F.set, out: F.light + 3, y: CAP }),
    re,
    say("There it is.", { at: F.there, out: F.name - 2, y: CAP }),
    ...end,
  ],
  dots: { one, two, them, you, reply },
  skins: [["one", "you", 1.22], ["two", "you", 1.22]],
  wires: {
    flat: wire((f) => line([X - dash(f), HOME], [X + dash(f), HOME]), [{ at: F.flat, len: 0, o: 1, w: 2 * SMALL }, { at: F.flat, len: 12, ease: "soft", w: 28 }, { at: F.round, len: 10, ease: "hand", w: 2 * SMALL }, { at: F.round + 10, len: 0, o: 0 }], { o: 0, w: 2 * TOP[2]! }),
    // the barrier is a no from edge to edge. It does what the no did: it pulls itself together, and is somebody
    lid: wire((f) => pluck(line([X - half(f), lidY(f)], [X + half(f), lidY(f)]), f, F.lid, -20, 0.5, 9), [{ at: F.open, len: 14, ease: "hand", w: 2 * WHO }, { at: F.open + 14, len: 0, o: 0 }], { w: BAR }),
  },
  camera: (f) => {
    // more nothing: more of it
    const s = 1 - 0.26 * ease("glide", f, F.follow - 12, 22) - 0.3 * ease("glide", f, F.more - 4, 26) + 0.56 * ease("glide", f, F.bump - 14, 22);
    const home = HOME + (960 - HOME) / s;
    const up = ease("hand", f, F.rise, 34) - ease("hand", f, F.down, DOWN);
    const look = LID + 960 - 500, more = LID + 960 - 640;
    return { x: X, y: mix(home, mix(look, more, ease("hand", f, F.open - 4, 34)), up), s };
  },
  sounds: [
    // the call: a fifth that goes up and hangs there. Twice, then the sentence knocks at the door
    { f: 1, s: "pop", note: "D4", db: -17 }, { f: 12, s: "pluck", note: "A4", db: -19 },
    { f: F.peek, s: "stretch", note: "D3", to: "E3", len: 12, db: -34 },
    { f: F.nothing, s: "tick", note: "D3", db: -33 },
    { f: F.send2, s: "pop", note: "D4", db: -19 }, { f: F.send2 + 12, s: "pluck", note: "A4", db: -22 },
    { f: F.more, s: "stretch", note: "D3", to: "A2", len: 22, db: -29 },
    ...F.hits.map((f, i) => ({ f, s: "thud", note: ["D3", "F3", "A3"][i], db: -13 - i })),
    ...F.hits.map((f, i) => ({ f, s: "tap", note: ["D4", "F4", "A4"][i], db: -18 })),
    { f: F.hits[2]! + 2, s: "air", len: 12, db: -31 },
    { f: F.hits[2]! + 13, s: "thud", note: "D2", db: -19 },
    { f: F.flat, s: "stretch", note: "A3", to: "D3", len: 12, db: -24 }, { f: F.flat + 9, s: "thud", note: "D3", db: -16 },
    { f: F.round, s: "stretch", note: "D3", to: "A3", len: 10, db: -30 },
    { f: F.where + 6, s: "stretch", note: "D3", to: "E3", len: 12, db: -32 },
    { f: F.rise + 18, s: "air", len: 34, db: -31 },
    { f: F.lid, s: "thud", note: "D3", db: -14 }, { f: F.lid, s: "pluck", note: "Bb3", db: -21 },
    { f: F.open, s: "stretch", note: "D3", to: "A3", len: 14, db: -22 }, { f: F.open + 14, s: "tap", note: "D3", db: -20 },
    { f: F.open + 6, s: "pop", note: "D4", db: -24 },
    { f: F.inRing, s: "pluck", note: "D4", db: -19 }, { f: F.inRing, s: "tap", note: "D4", db: -20 },
    { f: F.open + 10, s: "pop", note: "F#4", db: -26 }, { f: F.second, s: "pluck", note: "A4", db: -16 }, { f: F.second, s: "tap", note: "A4", db: -19 },
    { f: F.light, s: "deep", note: "D2", db: -14 },
    { f: F.down + 16, s: "air", len: 30, db: -33 },
    // the answer: the note that was missing
    { f: F.touch, s: "glass", note: "D5", db: -14 }, { f: F.touch, s: "tap", note: "D4", db: -18 },
    { f: F.re, s: "glass", note: "A4", db: -20 }, { f: F.re + 6, s: "glass", note: "F#4", db: -22 },
    { f: F.name + 6, s: "stretch", note: "A3", to: "D4", len: 18, db: -31 },
    ...[0, 6, 12].map((k, i) => ({ f: F.name + 5 + k, s: "tap", note: ["D4", "F#4", "A4"][i], db: -25 })),
    { f: NOD, s: "pop", note: "A4", db: -22 }, { f: NOD + 14, s: "glass", note: "D5", db: -18 }, { f: NOD + 14, s: "tap", note: "D4", db: -23 },
  ],
  bed: [
    { from: 0, to: F.hits[2]! + 14, chord: ["D2", "A2", "E3"], db: -38, bright: 0.2, fall: 12 },
    { from: F.answer, to: F.lid + 6, chord: ["Bb1", "F2", "D3"], db: -38, bright: 0.2 },
    { from: F.lid, to: F.light + 2, chord: ["G1", "D2", "Bb2"], db: -36, bright: 0.25, fall: 10 },
    { from: F.light, to: F.down + 34, chord: ["D2", "A2", "F#3"], db: -36, fall: 26 },
    // then nothing at all, until somebody answers
    { from: F.touch, to: FRAMES, chord: ["D2", "A2", "F#3", "A3"], db: -34, fade: 24, fall: 40 },
  ],
});
