import words from "../../../public/vo/243-english-dot-and-line/words.json";
import { arc, circle, clamp, cues, dot, ease, film, letterOf, line, lockup, mix, Path, pluck, ride, say, spell, steps, wire } from "../kits/dot-and-line/core";

/** The road between two people. One line for the whole film: it is the inbox, the filter, the road, and at the end the l between the two dots of the name. */
const FRAMES = 840;
const type = { font: "figtree", size: 68, wght: 500, track: -0.018 };
const w = cues(words);
const at = (n: number, k = 0) => w(n)[k]!;
const LEFT = 84;
const R = 58, r = 28, X = 664, YOU = LEFT + R, THEM = 1010 - R, ROAD = 980, AXIS = ROAD - 4 - R;

const F = {
  filter: at(3, 1), send: at(4), hit: at(4) + 17, again: at(4, 4) + 3, go: at(5) - 2, shrink: at(5, 2), drop: at(5) + 9,
  push: at(6) + 1, email: at(7, 3), fall: at(8, 1) - 2, land: at(8, 1) + 12, roll: at(8, 4), arrive: at(8, 6) + 22, name: at(9), nod: at(11, 6) - 2,
};
const CHECK = 246, BIG = 268, SMALL = 13;
const RING = [540, AXIS, 236] as const;

// the line as a stiff rod: where its middle is and how it leans. -90 stands, 0 lies.
const rodX = steps(X, [[F.go, 24, CHECK, "hand"], [F.push, 14, X, "land"]]);
const lean = (f: number) => {
  const t = ease("fall", f, F.fall, F.land - F.fall), b = clamp((f - F.land) / 9);
  const loom = steps(0, [[F.go + 14, 26, -5, "hand"], [F.push - 2, 10, 0, "soft"]])(f);
  return -90 + loom + 90 * t - (f > F.land ? 3.2 * Math.sin(Math.PI * b) : 0);
};
const rod = (f: number): Path => {
  const a = (lean(f) * Math.PI) / 180, l = 1300, x = rodX(f);
  let p = line([x - l * Math.cos(a), ROAD - l * Math.sin(a)], [x + l * Math.cos(a), ROAD + l * Math.sin(a)]);
  if (f >= F.hit && f < F.again) p = pluck(p, f, F.hit, 32, 0.52);
  if (f >= F.again && f < F.go) p = pluck(p, f, F.again, 18, 0.52, 6);
  if (f >= F.push && f < F.fall) p = pluck(p, f, F.push + 12, 9, 0.5, 6);
  return p;
};

const end = lockup({
  at: F.name, end: FRAMES, x: LEFT, align: "l", y: 850, size: 256, small: 68, hide: [3], bare: [2, 4], letters: spell(F.name + 14, 3, 2),
  addressAt: w(10), offer: "You don't pay until it works.", offerAt: [0, 2, 4, 6, 8, 10].map((k) => at(11, 1) - 4 + k),
});
const name = end[0]!, i1 = letterOf(name, type, 2).tip, i2 = letterOf(name, type, 4).tip, l = letterOf(name, type, 3);
const lx = (l.x0 + l.x1) / 2;

const nod = (f: number, y: number) => [{ at: f, len: 6, y: y - 26 }, { at: f + 6, len: 6, y, ease: "fall" as const }];

const you = dot({ x: YOU, y: AXIS, r: 0 }, [
  { at: at(2, 1), len: 12, r: R, ease: "land" },
  { at: F.shrink, len: 22, ease: "hand", r: SMALL, x: LEFT + SMALL },
  { at: F.push, len: 14, ease: "land", r: BIG, x: LEFT + BIG },
  { at: at(7) - 14, len: 24, ease: "hand", r: R, x: YOU },
  { at: F.land, len: 4, y: AXIS - 18 }, { at: F.land + 4, len: 5, y: AXIS, ease: "fall" },
  { at: F.name - 4, len: 22, ease: "hand", arc: 120, x: i1.x, y: i1.y }, { at: F.name + 2, len: 20, ease: "hand", r: i1.r },
  ...nod(F.nod + 15, i1.y),
]);
const them = dot({ x: THEM, y: AXIS, r: 0 }, [
  { at: at(1, 7), len: 12, r: R, ease: "land" },
  { at: at(1, 9), len: 6, y: AXIS - 46 }, { at: at(1, 9) + 6, len: 6, y: AXIS, ease: "fall" },
  { at: at(2, 3), len: 5, r: R * 1.16 }, { at: at(2, 3) + 5, len: 9, r: R },
  { at: F.land + 1, len: 5, y: AXIS - 26 }, { at: F.land + 6, len: 6, y: AXIS, ease: "fall" },
  { at: F.arrive + 8, len: 0, accent: 1 }, { at: F.arrive, len: 5, y: AXIS - 34 }, { at: F.arrive + 5, len: 7, y: AXIS, ease: "fall" },
  { at: F.name - 4, len: 22, ease: "hand", arc: -120, x: i2.x, y: i2.y }, { at: F.name + 2, len: 20, ease: "hand", r: i2.r },
  ...nod(F.nod, i2.y),
]);
const first = dot({ x: YOU, y: AXIS, r: 0, accent: 1 }, [
  { at: F.send, len: 6, r },
  { at: F.send, len: F.hit - F.send, x: X - r - 5, ease: "hand" },
  { at: F.hit, len: 14, x: X - r - 130 },
  { at: F.again - 7, len: 7, x: X - r - 5, ease: "fall" },
  { at: F.again, len: 14, x: X - r - 74 },
  { at: F.drop, len: 17, y: 2010, ease: "fall" },
  { at: F.drop + 18, len: 0, r: 0 },
]);
const SEAT = YOU + R + r + 10, SIT = ROAD - 4 - r;
const mail = dot({ x: YOU, y: AXIS, r: 0, accent: 1 }, [
  { at: F.email, len: 8, r },
  { at: F.email, len: 16, ease: "glide", x: SEAT, y: SIT, arc: 40 },
  { at: F.land, len: 5, y: SIT - 30 }, { at: F.land + 5, len: 6, y: SIT, ease: "fall" },
  { at: F.roll, len: F.arrive - F.roll, ease: "pen", x: THEM - R - r + 4 },
  { at: F.arrive, len: 0, r: 0 },
]);
// the email fills the one it was written to, from the side it came in
const read = dot({ x: THEM - R - r + 4, y: SIT, r: 0, accent: 1 }, [
  { at: F.arrive, len: 0, r },
  { at: F.arrive, len: 8, ease: "soft", on: (f) => ({ x: THEM, y: them(f).y }), r: R },
  { at: F.arrive + 8, len: 0, r: 0 },
]);

// what lies in the inbox: three small dots that fall into the bowl before it closes, and out of it when it springs open
const SWAP = at(2) - 20;
const road = wire(line([-120, 900], [1200, 900]), [
  { at: -14, len: 32, ease: "hand", how: "curl", to: arc(540, 930, 330, -90, -450) },
  { at: at(1) - 2, len: 26, ease: "hand", to: arc(...RING, -90, -450) },
  { at: SWAP, len: 0, to: circle(...RING, 0) },
  { at: F.filter - 2, len: 15, ease: "soft", how: "curl", to: rod },
  { at: F.name - 2, len: 22, ease: "hand", how: "curl", to: line([lx, l.y1], [lx, l.y0]), w: l.x1 - l.x0 },
], { w: 8, cap: "butt" });
const seat = (k: number) => (f: number) => { const q = road(f), d = k * 0.0355 * (330 / Math.min(330, f < 40 ? 330 : (road(f).path[0]![1] < AXIS ? AXIS - road(f).path[0]![1] : RING[2]))); return f < SWAP ? ride(q.path, 0.5 + d, 22) : ride(q.path, 0.25 - d, 22, 8, -1); };
const letter = (k: number, n: number) => dot({ x: 540 + k * 90, y: 150 - n * 190, r: 22 }, [
  { at: -9 + n * 3, len: 20, ease: "fall", on: seat(k) },
  { at: F.filter - 3, len: 19 + n, ease: "fall", x: 540 + k * 60, y: 2000 },
  { at: F.filter + 18 + n, len: 0, r: 0 },
]);

export const score = film({
  frames: FRAMES, rest_from: at(11, 1) + 12,
  light: { ground: "#F2EEE5", ink: "#15233D" }, dark: { ground: "#15233D", ink: "#F2EEE5" }, accent: "#FF6B4A", start: "light",
  type,
  floods: [{
    at: F.filter + 2, how: "half", rim: "road", to: "dark", then: "light", until: F.name + 14,
    edge: (f) => ({
      x: f < F.go ? mix(1100, X, ease("fall", f, F.filter + 2, 12)) : rodX(f),
      y: ROAD + 1000 * ease("fall", f, F.name - 6, 20), a: lean(f),
    }),
  }],
  says: [
    say("This is an inbox.", { at: w(0), out: at(1) - 3, x: LEFT, align: "l", y: 500 }),
    say("On the other side of it is", { at: [...w(1, 0, 6), at(1, 6) - 3], out: at(1, 7) + 1, exit: 4, x: LEFT, align: "l", y: 500 }),
    say("someone you'd love\nto work with.", { at: w(1, 7).map((q) => q + 1), out: at(2) - 3, x: LEFT, align: "l", y: 500 }),
    say("Between you\nand them,", { at: w(2), out: F.send - 3, x: LEFT, y: 500, align: "l" }),
    say("a filter.", { at: [F.filter + 4, F.filter + 5], out: F.send - 3, x: X + 60, y: 500, align: "l" }),
    say("Before anyone\nreads your pitch,", { at: w(4), out: F.go + 3, x: LEFT, y: 500, align: "l" }),
    say("it checks\nwho sent it.", { at: w(5).map((q) => Math.max(q, F.go + 14)), out: at(6) - 4, x: 420, y: 500, align: "l" }),
    say("So we built\nthe part it checks.", { at: w(6), out: at(7) - 4, x: LEFT, y: 500, align: "l" }),
    say("You write\nthe email.", { at: w(7), out: at(8) - 2, x: LEFT, y: 500, align: "l" }),
    say("We look after\nthe road it takes.", { at: w(8), out: F.name - 3, x: LEFT, y: 500, align: "l" }),
    ...end,
  ],
  dots: { you, them, a: letter(0, 0), b: letter(-1, 1), c: letter(1, 2), first, mail, read },
  skins: [["you", "mail", 1.08]],
  front: ["you", "them", "read"],
  wires: {
    road,
  },
  allow: [[F.filter - 3, F.filter + 1, "the ring springs open"], [F.push - 1, F.push + 8, "the wall is pushed off the first word"]],
  sounds: [
    { f: 0, s: "draw", note: "A3", to: "D4", len: 17, db: -27 },
    ...[11, 14, 17].map((f, i) => ({ f, s: "tap", note: ["D4", "F#4", "A4"][i], db: -24 })),
    { f: 18, s: "glass", note: "D4", db: -28 },
    { f: at(1) - 2, s: "draw", note: "D4", to: "A3", len: 24, db: -33 },
    { f: at(1, 7) + 2, s: "tap", note: "A3", db: -20 },
    { f: at(1, 9) + 12, s: "tap", note: "D4", db: -24 },
    { f: at(2, 1) + 2, s: "tap", note: "D3", db: -20 },
    { f: at(2, 3) + 1, s: "tap", note: "A3", db: -25 },
    { f: F.filter - 2, s: "stretch", note: "D3", to: "A4", len: 13, db: -27 },
    { f: F.filter + 14, s: "deep", note: "B1", db: -15 },
    { f: F.filter + 14, s: "pluck", note: "B2", db: -24 },
    { f: F.filter + 1, s: "tap", note: "A4", db: -29 }, { f: F.filter + 3, s: "tap", note: "F#4", db: -30 },
    { f: F.send, s: "pop", note: "D5", db: -26 },
    { f: F.hit, s: "pluck", note: "F#3", db: -18 },
    { f: F.again, s: "pluck", note: "D3", db: -22 },
    { f: F.go + 10, s: "air", len: 24, db: -36 },
    { f: F.drop, s: "stretch", note: "B4", to: "B3", len: 17, db: -31 },
    { f: F.drop + 26, s: "tick", note: "B3", db: -31 },
    { f: F.shrink, s: "stretch", note: "F#4", to: "B2", len: 20, db: -28 },
    { f: F.push, s: "stretch", note: "G2", to: "G3", len: 10, db: -26 },
    { f: F.push + 9, s: "deep", note: "G2", db: -14 },
    { f: F.push + 12, s: "pluck", note: "D3", db: -20 },
    { f: F.email, s: "pop", note: "D5", db: -24 },
    { f: F.fall + 5, s: "air", len: 14, db: -33 },
    { f: F.land, s: "deep", note: "D2", db: -11 },
    { f: F.land, s: "pluck", note: "D3", db: -21 },
    { f: F.land + 11, s: "tap", note: "A3", db: -25 },
    { f: F.land + 12, s: "tap", note: "D3", db: -25 },
    { f: F.roll, s: "draw", note: "D4", to: "A4", len: F.arrive - F.roll, db: -31 },
    { f: F.arrive, s: "glass", note: "D5", db: -18 },
    { f: F.name - 2, s: "stretch", note: "D3", to: "D4", len: 20, db: -30 },
    { f: F.name + 17, s: "tap", note: "D4", db: -22 },
    { f: F.name + 19, s: "tap", note: "A4", db: -23 },
    { f: F.nod + 12, s: "tap", note: "A4", db: -23 },
    { f: F.nod + 27, s: "tap", note: "D4", db: -22 },
  ],
  bed: [
    { from: 0, to: F.filter + 14, chord: ["D2", "A2", "F#3"], db: -36, fall: 8 },
    { from: F.filter + 10, to: F.push, chord: ["B1", "F#2", "D3"], db: -37, bright: 0.2 },
    { from: F.push - 10, to: F.land, chord: ["G2", "D3", "B3"], db: -36 },
    { from: F.land - 4, to: F.name + 10, chord: ["D2", "A2", "E3", "F#3"], db: -34 },
    { from: F.name - 10, to: FRAMES, chord: ["D2", "A2", "D3", "F#3"], db: -35, fall: 40 },
  ],
});
