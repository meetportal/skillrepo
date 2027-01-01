// The starter: two circles, one bite, and a sign for a late bar. Every part of the kit once.
import { bridges, Circle, contact, cut, disc, Film, Line, meet, P, rails, scaffold, solids, word } from "../kits/guide-lines";

const X = 540, Y = 800, R = 300;
const moon = (d: number) => cut(disc(X, Y, R), disc(X + d, Y - d * 0.3, R * 0.86));
// the word, and the place where the crescent sits down as an o
const W = word("moon", { x: 540, y: 980, height: 180, align: "c" });
const o3 = W.parts.find((p) => p.id === "3.bowl")!, k = 90 / R;
const o2 = W.parts.find((p) => p.id === "2.bowl")!;
const ROD: Line = [[120, 1180], [960, 1180]], BALL = 26, STOP: Circle = [860, 1180 - BALL, BALL], hit = contact([-60, 1180 - BALL], 0, BALL, STOP)!;
const handle = (d: number): P => [X + d, Y - d * 0.3];
const belt = bridges([o2.shape.mid[0], o2.shape.mid[1], 90], [o3.shape.mid[0], o3.shape.mid[1], 90]);

export const film: Film = {
  id: "starter-guide-lines", frames: 540,
  look: { ground: "#DCE5E8", line: "#73858F", ink: "#1F2C35", solid: "#D9481F", accent: "#1F2C35", font: "urbanist" },
  vars: { d: [{ at: 0, v: 62 }, { at: 172, v: 150, len: 26, curve: "hand" }] },
  items: [
    // one: two circles, drawn by a compass, with their axis and a measure
    { id: "axis", line: [handle(-420), handle(470)], over: 200, grow: "mid", at: -6, len: 16, out: { at: 250, len: 8 } },
    { id: "one", circle: [X, Y, R], compass: true, at: -12, len: 26, out: { at: 268, len: 9 } },
    { id: "two", circle: (v) => [X + v.d!, Y - v.d! * 0.3, R * 0.86], start: 90, turn: "left", compass: true, at: 24, len: 22, out: { at: 262, len: 9 } },
    { id: "s1", say: "Two circles.", x: 84, y: 420, size: 150, how: "rise", rule: true, at: 6, out: { at: 74 } },
    { id: "p1", point: meet([X, Y, R], [X + 62, Y - 62 * 0.3, R * 0.86])[0]!, at: 48, out: { at: 168 } },
    { id: "p2", point: meet([X, Y, R], [X + 62, Y - 62 * 0.3, R * 0.86]).at(-1)!, at: 51, out: { at: 168 } },
    // two: the bite. A region that both circles bound
    { id: "moon", solid: (v) => moon(v.d!), fill: "flood", from: [X - R, Y + 20], at: 84, len: 14, pivot: [X, Y], move: [{ at: 262, len: 24, x: o3.shape.mid[0] - X, y: o3.shape.mid[1] - Y, s: k, rot: 12 }] },
    { id: "s2", say: "One bite.", x: 996, y: 420, size: 150, align: "r", how: "wipe", at: 82, out: { at: 136 } },
    // three: the handle is pulled and the curve changes
    { id: "s3", say: "Too thin.", x: 104, y: 420, size: 150, how: "cut", at: 142, out: { at: 178, how: "cut" } },
    { id: "gap", measure: [[X, Y], [X + 150, Y - 45]], label: "better", off: 46, size: 64, at: 196, out: { at: 246 } },
    { id: "pull", point: (v) => handle(v.d!), size: 14, tone: "ink", at: 150, out: { at: 250 } },
    // four: the word is built round it
    ...rails(W, { id: "r", at: 268, from: 0, to: 1080, only: ["base", "x"], out: { at: 356, len: 10 } }),
    ...scaffold(W, { id: "g", at: 272, step: 3, len: 12, over: 70, out: { at: 352, len: 8 } }),
    ...belt.map((l, n) => ({ id: `belt${n}`, line: l, over: 120, grow: "mid" as const, at: 300, len: 12, out: { at: 340 } })),
    ...solids(W, { id: "w", at: 296, step: 5, len: 14, only: [1, 2, 4] }),
    // five: the sign hangs on its base line, a ball comes along and knocks the full stop into place
    { id: "rod", line: ROD, over: 200, grow: "start", at: 350, len: 16, trim: { at: 440, len: 14, over: 0 }, tone: "ink" },
    { id: "ball", solid: disc(-60, 1180 - BALL, BALL), fill: "cut", set: true, at: 372, along: { at: 372, len: 30, curve: "even", path: [[-60, 0], [hit[0], 0]] }, out: { at: 452, how: "grow" } },
    { id: "stop", solid: disc(...STOP), fill: "grow", at: 362, len: 8, set: true, move: [{ at: 402, len: 26, x: 74, curve: "roll" }] },
    { id: "late", say: "Open late.", x: 540, y: 1120, size: 92, align: "c", how: "trace", at: 400, len: 16 },
    // the last guide to leave shows what the third o was made of
    { id: "ghost", circle: [o3.shape.mid[0], o3.shape.mid[1], 90], start: 40, compass: true, at: 498, len: 30 },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 84, v: [540, 930, 1.06], len: 40 }, { at: 262, v: [540, 960, 1], len: 24 }],
  reads: [{ say: "moon", ids: "w.", from: 330, to: 540 }],
  rest_from: 440,
  bed: [{ from: 0, to: 250, chord: ["D3", "A3", "E4"], db: -38, fade: 30 }, { from: 262, to: 540, chord: ["G2", "D3", "B3", "F#4"], db: -37, fade: 24 }],
  sounds: [
    { f: 25, s: "tick", note: "D4", db: -26 }, { f: 46, s: "tick", note: "A4", db: -26 }, { f: 92, s: "pluck", note: "D4", db: -22 }, { f: 142, s: "key", db: -28 },
    { f: 172, s: "stretch", note: "D4", to: "A4", len: 26, db: -28 }, { f: 286, s: "tap", note: "G3", db: -22 }, { f: 296, s: "tick", note: "B3", db: -28 }, { f: 301, s: "tick", note: "D4", db: -28 }, { f: 311, s: "tick", note: "G4", db: -28 },
    { f: 402, s: "click", db: -20 }, { f: 400, s: "glass", note: "B4", db: -28 }, { f: 527, s: "glass", note: "G4", db: -24 },
  ],
};
