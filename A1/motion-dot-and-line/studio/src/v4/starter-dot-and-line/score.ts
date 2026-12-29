import { along, arc, between, circle, dent, dot, DotFn, drop, film, follow, gather, hop, letterOf, line, lockup, orbit, pluck, row, sag, say, spline, split, steps, swing, toWorld, wave, wire } from "../kits/dot-and-line/core";

/** Every part of the kit once, thirty seconds in one unbroken chain. Not a film to imitate: a film uses four or five of these. Change grounds, accent and typeface first. */
const type = { font: "figtree", size: 68, wght: 500, track: -0.018 };
const FLOOR = 900;

// 0 to 90: a dot falls on a line, the line answers. drop, pluck, wire with draw.
const fall = drop({ at: 8, from: { x: 540, y: 60 }, y: FLOOR - 32, len: 16 });
// 90 to 180: it rolls along a line that becomes a hill. along, steps, spline.
const HILL = spline([[-60, FLOOR], [260, FLOOR], [540, FLOOR - 230], [820, FLOOR], [1140, FLOOR]]);
const place = steps(0.5, [[104, 40, 0.86, "hand"]]);
const road = wire(line([-60, FLOOR], [1140, FLOOR]), [
  { at: 24, len: 0, to: (f) => pluck(line([-60, FLOOR], [1140, FLOOR]), f, 24, 34) },
  { at: 84, to: HILL, len: 24 },
  { at: 160, to: circle(540, 1000, 230, 90), how: "curl", len: 30 },
  { at: 300, to: sag([-60, 560], [1140, 560], 0), how: "curl", len: 30 },
  { at: 338, len: 16, to: sag([-60, 560], [1140, 560], 150), ease: "land" },
  { at: 372, len: 20, to: line([-60, 1000], [1140, 1000]) },
], { draw: [[0, 20, 0, 1], [560, 580, 1, 1]] });
// 190 to 300: inside the ring, one round the other. orbit, ring, between.
const turning = orbit({ x: 540, y: 1000, r: 230, period: 80, at: 190, phase: -30, stop: 262, end: -90, ramp: 24 });
// 390 to 480: many. split, hop, gather.
const lead: DotFn = dot({ x: 540, y: 60, r: 32 }, [
  { at: 8, len: 0, on: fall },
  { at: 84, len: 6, on: along(road, place, 32) },
  { at: 164, len: 24, ease: "hand", on: turning, r: 22 },
  { at: 300, len: 20, ease: "hand", x: 540, y: 420, accent: 1, r: 30 },
  { at: 330, len: 14, ease: "fall", on: (f) => ({ x: 540, y: road(f).path[120]![1] - 34 }) },
  { at: 372, len: 18, x: 540, y: 1000 - 34, accent: 0 },
  { at: 496, len: 30, ease: "hand", r: 40, y: 900 },
]);
const spots = row(5, 540, 1000 - 24, 190);
const kids = split("kid", spots, { at: 396, from: lead, r: 20, arc: -160, step: 3, then: (i) => gather(i, { at: 480, into: lead, step: 2 }) });
// 600 to 700: a camera follows a hop into the dark. follow, hop, floods, dent.
const jumps = hop([{ x: 540, y: 900 }, { x: 760, y: 820 }, { x: 980, y: 740 }, { x: 1200, y: 660 }], { at: 604, len: 14, rest: 4, h: 150 });
// 700 to 780: a weight on a thread. swing, between.
const weight = swing({ x: 1200, y: 420, length: 400, angle: 32, at: 712 });
// 780 to 900: the ground closes into the dot, the dot becomes the point on the i. lockup, letterOf, toWorld.
const end = lockup({ at: 822, end: 960, bare: [2] });
const VIEW = { x: 1200, y: 960, s: 1 };
const tip = letterOf(end[0]!, type, 2).tip, seat = toWorld(VIEW, tip);
const actor = dot({ x: 540, y: 900, r: 0 }, [
  { at: 560, len: 12, r: 26, accent: 1 },
  { at: 604, len: 0, on: jumps },
  { at: 684, len: 28, ease: "hand", on: (f) => weight(Math.max(712, f)), r: 60, accent: 0 },
  { at: 806, len: 24, ease: "hand", arc: 90, x: seat.x, y: seat.y, r: tip.r, accent: 1 },
]);
const pin = dot({ x: 1200, y: 420, r: 0 }, [{ at: 690, len: 10, r: 12 }, { at: 770, len: 8, r: 0 }]);
const trail = follow((f) => ({ x: actor(f).x, y: 960 }), { lag: 7 });

export const score = film({
  frames: 960, rest_from: 872,
  light: { ground: "#EFEDE6", ink: "#20262B" }, dark: { ground: "#1B2126", ink: "#ECEAE2" }, accent: "#E2A21C", start: "light",
  type,
  floods: [
    { at: 540, to: "dark", from: "lead", len: 18 },
    { at: 782, to: "light", how: "close", into: "actor", len: 20 },
  ],
  says: [
    say("Something lands.", { at: [24, 30], out: 84, y: 560 }),
    say("It goes up and down.", { at: [100, 104, 108, 112, 116], out: 160, y: 500 }),
    say("It comes round\nagain.", { at: [196, 200, 204, 214], out: 296, y: 560 }),
    say("It gives way.", { at: [340, 344, 348], out: 376, y: 960 }),
    say("One becomes a few.", { at: [398, 402, 406, 410], out: 478, y: 620 }),
    say("Then we follow.", { at: [600, 604, 608], out: 676, y: 500 }),
    say("And wait.", { at: [716, 722], out: 772, y: 1240 }),
    ...end,
  ],
  dots: { hub: dot({ x: 540, y: 1000, r: 0, ring: 8 }, [{ at: 190, len: 12, r: 46 }, { at: 292, len: 10, r: 0 }]), lead, ...kids, actor, pin },
  wires: {
    road,
    arm: wire(between(dot({ x: 540, y: 1000, r: 46 }), lead, 14), [], { w: 5, draw: [[200, 216, 0, 1], [286, 298, 1, 1]] }),
    steps: wire(wave([420, 960], [1400, 640], 0, 1), [{ at: 640, to: (f) => dent(arc(1200, 1100, 300, 180, 360), 0.5, -30 * Math.min(1, Math.max(0, (f - 650) / 20))) }], { w: 5, draw: [[590, 640, 0, 1], [676, 694, 1, 1]] }),
    thread: wire(between(pin, actor, 0), [], { w: 5, draw: [[694, 710, 0, 1], [770, 782, 1, 1]] }),
  },
  skins: [["kid2", "lead", 1.6]],
  camera: (f) => (f < 598 ? trail(0) : f < 700 ? trail(f) : VIEW),
  sounds: [
    ...fall.hits.map((f, i) => ({ f, s: "tap", note: "D4", db: -20 - 5 * i })),
    { f: 160, s: "draw", note: "D4", to: "A4", len: 28, db: -30 },
    { f: 344, s: "stretch", note: "A3", to: "D3", len: 14, db: -28 },
    { f: 540, s: "deep", note: "D2", db: -18 },
    ...jumps.hits.map((f, i) => ({ f, s: "tap", note: ["D4", "F#4", "A4"][i], db: -21 })),
    { f: 830, s: "glass", note: "D5", db: -22 },
  ],
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -36 }, { from: 530, to: 790, chord: ["B1", "F#2", "D3"], db: -36 }, { from: 780, to: 960, chord: ["D2", "A2", "F#3", "A3"], db: -35 }],
});
