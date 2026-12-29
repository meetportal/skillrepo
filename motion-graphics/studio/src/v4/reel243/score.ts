import words from "../../../public/vo/243-english-dot-and-line/words.json";
import { circle, clamp, cues, dot, ease, film, letterOf, line, lockup, mix, Path, pluck, say, spell, steps, wire } from "../kits/dot-and-line/core";

/** The road between two people. One line for the whole film: it is the inbox, the filter, the road, and at the end the l between the two dots of the name. */
const FRAMES = 840;
const type = { font: "figtree", size: 68, wght: 500, track: -0.018 };
const w = cues(words);
const at = (n: number, k = 0) => w(n)[k]!;
const LEFT = 84;
const X = 600, YOU = 164, THEM = 916, ROAD = 980, R = 58, r = 28, AXIS = ROAD - 4 - R;

const F = {
  filter: at(3, 1), send: at(4), hit: at(4) + 19, go: at(5) - 2, drain: at(5, 2), drop: at(5) + 9,
  built: at(6, 2), touch: at(6, 6) + 2, back: at(6, 6) + 18, email: at(7, 3), fall: at(8, 1) - 2, land: at(8, 1) + 12, roll: at(8, 4), arrive: at(8, 6) + 22, name: at(9),
};
const CHECK = YOU + R + 26, TOUCH = YOU + R + 2;
const RING = [540, AXIS, 236] as const;

// the line as a stiff rod: where its middle is and how it leans. -90 stands, 0 lies.
const rodX = steps(X, [[F.go, 24, CHECK, "hand"], [F.touch - 7, 7, TOUCH, "fall"], [F.touch, 10, CHECK - 4, "soft"], [F.back, 24, X, "hand"]]);
const lean = (f: number) => {
  const t = ease("fall", f, F.fall, F.land - F.fall), b = clamp((f - F.land) / 9);
  return -90 + 90 * t - (f > F.land ? 3.2 * Math.sin(Math.PI * b) : 0);
};
const rod = (f: number): Path => {
  const a = (lean(f) * Math.PI) / 180, l = 1300, x = rodX(f);
  let p = line([x - l * Math.cos(a), ROAD - l * Math.sin(a)], [x + l * Math.cos(a), ROAD + l * Math.sin(a)]);
  if (f >= F.filter && f < F.hit) p = pluck(p, f, F.filter + 14, 16, 0.5, 6);
  if (f >= F.hit && f < F.go) p = pluck(p, f, F.hit, 30, 0.52);
  if (f >= F.touch) p = pluck(p, f, F.touch, -6, 0.52, 6);
  return p;
};

const end = lockup({
  at: F.name, end: FRAMES, y: 850, size: 196, small: 68, hide: [3], bare: [2, 4], letters: spell(F.name + 14, 3, 2),
  addressAt: w(10), offer: "You don't pay until it works.", offerAt: [0, 2, 4, 6, 8, 10].map((k) => at(11, 1) - 4 + k),
});
const name = end[0]!, i1 = letterOf(name, type, 2).tip, i2 = letterOf(name, type, 4).tip, l = letterOf(name, type, 3);
const lx = (l.x0 + l.x1) / 2;

const you = dot({ x: YOU, y: AXIS, r: 0 }, [
  { at: at(2, 1), len: 12, r: R, ease: "land" },
  { at: F.drain, len: 18, ring: 8, ease: "glide" },
  { at: F.built, len: 12, ring: R * 2.6, ease: "soft" },
  { at: F.land, len: 4, y: AXIS - 18 }, { at: F.land + 4, len: 5, y: AXIS, ease: "fall" },
  { at: F.name - 4, len: 22, ease: "hand", arc: 120, x: i1.x, y: i1.y, r: i1.r },
  { at: FRAMES - 34, len: 6, y: i1.y - 26 }, { at: FRAMES - 28, len: 6, y: i1.y, ease: "fall" },
]);
const them = dot({ x: THEM, y: AXIS, r: 0 }, [
  { at: at(1, 7), len: 12, r: R, ease: "land" },
  { at: at(1, 9), len: 6, y: AXIS - 46 }, { at: at(1, 9) + 6, len: 6, y: AXIS, ease: "fall" },
  { at: at(2, 3), len: 5, r: R * 1.16 }, { at: at(2, 3) + 5, len: 9, r: R },
  { at: F.land + 1, len: 5, y: AXIS - 26 }, { at: F.land + 6, len: 6, y: AXIS, ease: "fall" },
  { at: F.arrive + 2, len: 5, r: R * 1.2, accent: 1 }, { at: F.arrive + 7, len: 10, r: R },
  { at: F.name - 4, len: 22, ease: "hand", arc: -120, x: i2.x, y: i2.y, r: i2.r },
  { at: FRAMES - 54, len: 6, y: i2.y - 26 }, { at: FRAMES - 48, len: 6, y: i2.y, ease: "fall" },
]);
const first = dot({ x: YOU, y: AXIS, r: 0, accent: 1 }, [
  { at: F.send, len: 6, r },
  { at: F.send, len: F.hit - F.send, x: X - r - 5, ease: "hand" },
  { at: F.hit, len: 14, x: X - r - 84 },
  { at: F.drop, len: 17, y: 2010, ease: "fall" },
  { at: F.drop + 18, len: 0, r: 0 },
]);
const SEAT = YOU + R + r + 10, SIT = ROAD - 4 - r;
const mail = dot({ x: YOU, y: AXIS, r: 0, accent: 1 }, [
  { at: F.email, len: 8, r },
  { at: F.email, len: 16, ease: "glide", x: SEAT, y: SIT, arc: 40 },
  { at: F.land, len: 5, y: SIT - 30 }, { at: F.land + 5, len: 6, y: SIT, ease: "fall" },
  { at: F.roll, len: F.arrive - F.roll, ease: "hand", x: THEM - R - r + 4 },
  { at: F.arrive, len: 3, x: THEM, y: AXIS, r: 0, ease: "even" },
]);

export const score = film({
  frames: FRAMES, rest_from: at(11, 1) + 12,
  light: { ground: "#F2EEE5", ink: "#15233D" }, dark: { ground: "#15233D", ink: "#F2EEE5" }, accent: "#FF6B4A", start: "light",
  type,
  floods: [{
    at: F.filter + 2, how: "half", to: "dark", then: "light", until: F.name + 14,
    edge: (f) => ({
      x: f < F.go ? mix(1100, X, ease("fall", f, F.filter + 2, 12)) : rodX(f),
      y: ROAD + 1000 * ease("fall", f, F.name - 6, 20), a: lean(f),
    }),
  }],
  says: [
    say("This is an inbox.", { at: w(0), out: at(1) - 3, y: 500 }),
    say("On the other side of it is", { at: [...w(1, 0, 6), at(1, 6) - 3], out: at(1, 7) + 1, exit: 4, y: 500 }),
    say("someone you'd love\nto work with.", { at: w(1, 7).map((q) => q + 1), out: at(2) - 3, y: 460 }),
    say("Between you\nand them,", { at: w(2), out: F.send - 3, x: LEFT, y: 500, align: "l" }),
    say("a filter.", { at: [F.filter + 4, F.filter + 5], out: F.send - 3, x: X + 60, y: 500, align: "l" }),
    say("Before anyone\nreads your pitch,", { at: w(4), out: F.go + 3, x: LEFT, y: 500, align: "l" }),
    say("it checks\nwho sent it.", { at: w(5).map((q) => Math.max(q, F.go + 14)), out: at(6) - 4, x: 430, y: 500, align: "l" }),
    say("So we built\nthe part it checks.", { at: w(6), out: F.back + 3, x: 430, y: 500, align: "l" }),
    say("You write\nthe email.", { at: w(7), out: at(8) - 2, x: LEFT, y: 500, align: "l" }),
    say("We look after\nthe road it takes.", { at: w(8), out: F.name - 3, x: LEFT, y: 500, align: "l" }),
    ...end,
  ],
  dots: { you, them, first, mail },
  skins: [["you", "mail", 1.08]],
  front: ["you", "them"],
  wires: {
    road: wire(line([-120, ROAD], [1200, ROAD]), [
      { at: -5, len: 26, ease: "hand", how: "curl", to: circle(540, 1010, 372, 90) },
      { at: at(1) - 2, len: 26, ease: "hand", to: circle(...RING, 90) },
      { at: at(2) - 20, len: 0, to: circle(...RING, 0) },
      { at: F.filter - 2, len: 15, ease: "soft", how: "curl", to: rod },
      { at: F.name - 2, len: 22, ease: "hand", how: "curl", to: line([lx, l.y1], [lx, l.y0]), w: l.x1 - l.x0 },
    ], { w: 8, cap: "butt" }),
  },
  camera: (f) => {
    const s = steps(1, [[F.go + 12, 30, 2.5, "hand"], [F.back - 2, 28, 1, "hand"]])(f), k = (s - 1) / 1.5;
    return { x: 540 + k * (YOU + (540 - 176) / 2.5 - 540), y: 960 + k * (AXIS - 30 - 960), s };
  },
  sounds: [], bed: [],
});
