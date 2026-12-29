import words from "../../../public/vo/245-hinglish-dot-and-line/words.json";
import { cues, dot, DotFn, film, letterOf, many, P, row, Say, say, steps, wire } from "../kits/dot-and-line/core";
import { aim, bows, rod, seesaw, toss } from "../kits/dot-and-line/rod";

/** The filter speaks. One line for the whole film: it bows, lies down as the barrier, pretends to read, looks at the sender, tips the spam out, pulls itself away for the good ones and bows again. */
const FRAMES = 840;
const type = { font: "onest", size: 84, wght: 500, track: -0.022 };
const W = 14, L = 880, MID = 540, LOW = 1000;
const w = cues(words);
const at = (n: number, k = 0) => w(n)[k]!;

const F = {
  lie: at(1, 2) - 4, first: at(1, 3) + 2, read: at(2), up: at(3) - 6, look: at(4, 1) + 2, touch: at(4, 5) + 1,
  fall: at(5) - 2, turn: at(5) + 20, pour: at(5, 2) - 2, spam: at(6), sorry: at(7), tip: at(7, 1) + 13, swell: at(8) - 6, part: at(8) + 5, warm: at(9),
  jao: at(10), inbox: at(11), mein: at(11, 1), down: at(12) - 16, name: at(12, 2), free: at(12, 5) + 7, offer: at(13), works: at(13, 4) + 3,
};

// ---- the reading: the line lies under each word while it is spoken
const ROW = [700, 846], UNDER = 46;
const COL = 84;
const read = [say("Log sochte hain main", { at: w(2, 0, 4), out: F.up + 1, exit: 5, x: COL, align: "l", y: ROW[0] }), say("unka email padhta hoon.", { at: w(2, 4), out: F.up + 1, exit: 5, x: COL, align: "l", y: ROW[1] })];
const spans = read.flatMap((s, q) => {
  let i = 0;
  return s.text.split(" ").map((o) => { const a = letterOf(s, type, i), b = letterOf(s, type, i + o.length - 1); i += o.length + 1; return { x: a.x0, len: b.x1 - a.x0, y: ROW[q]! + UNDER }; });
}).slice(0, -1);
const eye = <K extends "x" | "y" | "len">(k: K) => spans.map((q, i): [number, number, number, "glide" | "soft"] => [i === 4 ? at(2, 4) - (k === "y" ? 10 : 8) : i ? at(2, i) - 2 : F.read - 8, i ? 8 : 14, q[k], i ? "soft" : "glide"]);
const back = at(2, 4) - 2;

// ---- the word the good ones fall into
const BIG = { size: 210, wght: 600, track: -0.04, kind: "cut", world: true, touch: true, exit: 1, align: "l" } as const;
const inbox: Say = say("inbox", { at: F.inbox + 1, out: F.name, x: 222, y: 1082, bare: [0], ...BIG });
const mein: Say = say("mein.", { at: F.mein - 1, out: F.name, x: 222, y: 1276, bare: [2], hide: [4], ...BIG });
const land = [letterOf(inbox, type, 0).tip, letterOf(mein, type, 2).tip, letterOf(mein, type, 4).tip];
const r = 24;
const HOMES = row(3, (land[0]!.x + land[2]!.x) / 2, 420, (land[2]!.x - land[0]!.x) / 2);

// ---- the end stands one frame height below
const DEEP = 1300, STAND = { x: MID, y: 700 + DEEP };

const home: Say = say("Mailinfra.co", { at: F.name, out: FRAMES, exit: 0, y: 930 + DEEP, size: 172, wght: 600, track: -0.04, pairs: { "a.": 0.02, ".c": 0.03 }, touch: true, kind: "cut", world: true, hide: [9], letters: (i) => (i > 9 ? F.free + 17 + (i - 10) * 2 : F.name) });
const POINT = letterOf(home, type, 9).tip, OFF = (letterOf(home, type, 11).x1 - letterOf(home, type, 8).x1) / 2;

// ---- the line
const SENDER = { x: 430, y: 500, r: 140 }, FOOT = { x: MID, y: LOW }, STEP_BACK = { x: 655, y: LOW };
const wide = 1700, left = MID - wide / 2;
const T: [number, number][] = [[F.lie, 13], [F.fall, 17]];
const x = steps(MID, [
  [T[0]![0], T[0]![1], left, "fall"], ...eye("x"),
  [F.up, 16, FOOT.x, "glide"], [F.look, F.touch - F.look, STEP_BACK.x, "hand"], [F.fall + 9, 9, left + wide, "hand"], [F.turn, 0, left], [F.jao - 3, 11, 930, "hand"], [F.down + 8, 18, STAND.x - OFF, "hand"], [F.free + 3, 14, STAND.x, "hand"],
]);
const y = steps(LOW, [
  [T[0]![0], T[0]![1], L, "fall"], ...eye("y"),
  [F.up, 16, FOOT.y, "glide"], [T[1]![0], T[1]![1], L, "fall"], [F.jao + 8, 13, 1276, "hand"], [F.down - 1, 19, STAND.y, "hand"],
]);
const toSender = aim(STEP_BACK, SENDER), reach = Math.hypot(SENDER.x - STEP_BACK.x, SENDER.y - STEP_BACK.y) - SENDER.r - W / 2 - 2;
const a = steps(-90, [
  [T[0]![0], T[0]![1], 0, "fall"], [F.up, 16, -90, "glide"], [F.look, F.touch - F.look, toSender, "hand"],
  [T[1]![0], T[1]![1], -180, "fall"], [F.turn, 0, 0], [F.jao + 8, 14, -90, "hand"],
]);
const len = steps(560, [
  [T[0]![0], T[0]![1], wide, "fall"], ...eye("len"),
  [F.up, 16, 390, "glide"], [F.look, F.touch - F.look, reach, "hand"], [F.fall + 9, 9, wide, "hand"], [F.jao - 2, 14, 420, "hand"], [F.down, 20, 330, "hand"],
]);
const NOD = 26;
const bow = bows([3, 13, 5, 14, 104], [at(3) - 1, 9, 17, 12, 34], [F.mein + 4, 10, 4, 11, -38], [F.free - 1, 4, 1, 10, NOD], [F.works, 11, 4, 12, 90]);

const tilt = steps(0, [[F.lie + 13, 3, -1.3, "even"], [F.lie + 16, 7, 0, "soft"], [F.first + 6, 5, 9, "hand"], [F.first + 17, 6, 0, "hand"], [F.fall + 17, 3, 1.3, "even"], [F.fall + 20, 7, 0, "soft"], [F.spam - 1, 8, 11, "hand"], [F.spam + 34, 10, 0, "hand"], [F.tip, 9, 7, "hand"], [F.swell - 9, 9, 0, "hand"]]);
const plank = seesaw({ x: MID, y: L, tilt, w: W });
const body = rod({ x, y, a, len, bow });
const me = wire((f) => {
  const p = body(f), d = tilt(f);
  if (!d) return p;
  const t = (d * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  return p.map(([u, v]) => [MID + (u - MID) * c - (v - L) * s, L + (u - MID) * s + (v - L) * c]);
}, [{ at: F.swell, len: 0, w: 0 }, { at: F.swell + 6, len: 4, w: W, ease: "even" }], { w: W });

// ---- the sender: a disc, seen through it is hollow; later three, and they fill slowly
const RING = { x: MID, y: 420, r: 112 }, SMALL = 74, STEP = 10, FILL = 24;
const source = dot({ ...SENDER, x: -190 }, [
  { at: F.look - 8, len: F.touch - F.look - 2, x: SENDER.x, ease: "hand" },
  { at: F.touch, len: 16, ring: W, ease: "soft" },
  { at: F.touch, len: 4, x: SENDER.x - 9, y: SENDER.y - 8 }, { at: F.touch + 4, len: 9, x: SENDER.x, y: SENDER.y },
  { at: F.fall, len: 19, ease: "hand", x: RING.x, y: RING.y, r: RING.r },
  { at: F.part, len: 22, ease: "hand", x: HOMES[1]!.x, r: SMALL },
  { at: F.warm + STEP, len: FILL, ring: 0, ease: "pen" }, { at: F.warm + FILL + STEP, len: 11, r: 0, ease: "hand" },
]);
const side = (i: number): DotFn => dot({ ...RING, r: 0, ring: W }, [
  { at: F.part, len: 0, r: RING.r },
  { at: F.part, len: 22, ease: "hand", x: HOMES[i]!.x, r: SMALL },
  { at: F.warm + i * STEP, len: FILL, ring: 0, ease: "pen" }, { at: F.warm + FILL + i * STEP, len: 11, r: 0, ease: "hand" },
]);

// ---- emails
const slide = (f: number, t0: number, g = 1.75) => (f <= t0 ? 0 : (g * (f - t0) ** 2) / 2);
const first = toss({ at: F.first - 14, len: 14, from: { x: 540, y: -60 }, to: { x: 600, y: L - W / 2 - 26 }, lift: 0, bounce: 8, after: 5 });
const FLICK = F.first + 6;
const off = (f: number) => plank.on(f, 60 + slide(f, FLICK + 1, 6), 26);
const letter = dot({ x: 540, y: -60, r: 26 }, [{ at: 0, len: 0, on: first }, { at: FLICK, len: 0, on: off }, { at: FLICK + 15, len: 0, r: 0 }]);
// all at once: twenty-four that fill the line from edge to edge, exactly
const N = 24, GAP = 1080 / N, R = GAP / 2 - 0.5;
const order = [11, 4, 17, 8, 21, 14, 1, 19, 6, 12, 23, 9, 2, 16, 20, 5, 13, 0, 18, 7, 22, 10, 3, 15];
const crowdAt = (i: number) => F.pour + Math.round(38 * (order.indexOf(i) / (N - 1)) ** 0.85);
const flight = (i: number) => 15 + Math.round(Math.abs(i - 11.5) * 0.35);
/** The front one goes first and the row pulls apart: an even row at an even speed would flicker like a wheel in a film. */
const goes = (i: number) => F.spam + 1 + Array.from({ length: N - 1 - i }, (_, k) => [0.2, 0.9, 0.4, 0.8, 0.3][k % 5]!).reduce((a, b) => a + b, 0), PULL = 2.6;
const crowd = many("c", N, (i) => {
  const u = (i + 0.5) * GAP - 540, t0 = crowdAt(i), fly = toss({ at: t0, len: flight(i), from: { x: RING.x, y: RING.y }, to: plank.on(0, u, R), lift: 0.3, bounce: 20 });
  return dot({ ...RING, r: 0 }, [
    { at: 0, len: 0, flex: 0.45 }, { at: t0, len: 5, r: R }, { at: t0, len: 0, on: fly },
    { at: F.spam - 1, len: 0, on: (f) => plank.on(f, u + slide(f, goes(i), PULL), R) }, { at: F.spam + 43, len: 0, r: 0 },
  ]);
});
const lastDrop = toss({ at: F.sorry - 15, len: 15, from: { x: RING.x, y: RING.y }, to: plank.on(0, 0, R), lift: 0.05, bounce: 12, after: 7 });
const last = dot({ ...RING, r: 0 }, [
  { at: F.sorry - 15, len: 5, r: R }, { at: F.sorry - 15, len: 0, on: lastDrop },
  { at: F.tip, len: 0, on: (f) => plank.on(f, slide(f, F.tip + 2, 2.7), R) }, { at: F.tip + 27, len: 0, r: 0 },
]);

// one each, evenly
const SENT = [0, 1, 2].map((i) => F.warm + FILL + 6 + i * STEP), onLine = L - W / 2 - r;
const tail = (i: number) => { let f = F.jao - 3; while (x(f) < HOMES[i]!.x + 4) f++; return f; };
const G = 3, fallLen = (i: number) => Math.round(Math.sqrt((2 * (land[i]!.y - onLine)) / G));
const drops = [0, 1, 2].map((i) => toss({ at: SENT[i]!, len: 14, from: HOMES[i]!, to: { x: HOMES[i]!.x, y: onLine }, lift: 0, bounce: 16 }));
const ins = [0, 1, 2].map((i) => toss({ at: tail(i), len: fallLen(i), from: { x: HOMES[i]!.x, y: onLine }, to: land[i]!, lift: 0, bounce: 0 }));
const FLY = F.name - 1 - F.down, TOP = { x: STAND.x - OFF, y: STAND.y - 330 - W / 2 - POINT.r };
const leap = toss({ at: F.down, len: FLY, from: land[2]!, to: TOP, lift: 0.5, bounce: 18, after: 8 });
// it goes round the word, not through it
const round = steps(land[2]!.x, [[F.down - 3, 12, land[2]!.x + 40, "hand"], [F.down + 9, FLY - 9, TOP.x, "hand"]]);
const good = (i: number): DotFn => dot({ ...HOMES[i]!, r: 0 }, [
  { at: SENT[i]!, len: 0, r }, { at: SENT[i]!, len: 0, on: drops[i]! }, { at: tail(i), len: 0, on: ins[i]! },
  { at: F.jao - 6, len: 3, accent: 1 }, { at: tail(i), len: fallLen(i), r: land[i]!.r },
  ...(i === 2 ? [{ at: F.down - 3, len: 0, on: (f: number) => ({ x: round(f), y: leap(f).y }) }, { at: F.down + 9, len: FLY - 9, r: POINT.r }, { at: F.free - 1, len: 0, on: toss({ at: F.free - 1, len: 17, from: TOP, to: POINT, lift: 0.12, bounce: 20, after: 8 }) }] : []),
]);

const view = { x: steps(540, [[F.part, 22, HOMES[1]!.x, "hand"], [F.jao - 4, 18, 540, "hand"], [F.down, 24, 540 - OFF, "hand"], [F.free + 3, 14, 540, "hand"]]), y: steps(960, [[F.down, 24, 960 + DEEP, "hand"]]) };

const SAY = 1110;
export const score = film({
  frames: FRAMES, rest_from: at(13, 2),
  dark: { ground: "#2A2113", ink: "#F4DB8C" }, light: { ground: "#F4DB8C", ink: "#2A2113" }, accent: "#2C54E8", start: "dark",
  type,
  floods: [{ at: F.swell, to: "light", how: "swell", line: "me", len: 16 }],
  camera: (f) => ({ x: view.x(f), y: view.y(f), s: 1 }),
  says: [
    say("Namaste.", { at: -9, out: at(1) - 1, y: 1230, size: 210, wght: 600, track: -0.04, exit: 5 }),
    say("Main hoon\nspam filter.", { at: w(1), out: F.read - 4, y: SAY }),
    ...read,
    say("Sach bataun?", { at: w(3), out: at(4) - 2, y: SAY }),
    say("Pehle main bhejne wale\nko dekhta hoon.", { at: w(4), out: F.fall + 1, y: SAY }),
    say("Naya domain,", { at: w(5, 0, 2), out: at(5, 2) - 1, y: SAY }),
    say("aur itne saare emails\nek saath?", { at: w(5, 2), out: F.spam - 1, y: SAY }),
    say("Spam.", { at: F.spam, out: F.sorry - 2, y: 1230, size: 210, wght: 600, track: -0.04, kind: "cut" }),
    say("Sorry, boss.", { at: w(7), out: F.swell + 1, y: SAY }),
    say("Alag sending\ndomains.", { at: w(8).map((f) => Math.max(f, F.swell + 11)), out: F.warm - 2, y: SAY }),
    say("Aaram se warm-up\nkiye hue.", { at: w(9), out: F.jao - 3, y: SAY }),
    say("Jao,", { x: 222, align: "l", at: F.jao - 1, out: F.inbox + 1, y: SAY, exit: 2 }),
    inbox, mein,
    say("Yeh sab", { at: w(12, 0, 2), out: F.name, y: 930, exit: 1 }),
    home,
    say("set karta hai.", { at: w(12, 3), out: F.free + 2, y: 1064 }),
    say("Free mein start karo.", { at: F.free + 8, step: 0, kind: "fade", out: FRAMES, exit: 0, y: 1082, size: 76 }),
    say("Paise tab, jab kaam kare.", { at: w(13), out: FRAMES, exit: 0, y: 1178, size: 76 }),
  ],
  dots: { source, left: side(0), right: side(2), letter, ...crowd, last, g0: good(0), g1: good(1), g2: good(2) },
  front: ["g0", "g1", "g2"],
  wires: { me },
  allow: [
    [F.turn, F.turn, "the resting line changes its ends, nothing to see"],
    [back, back + 10, "the reading line runs back to the next row"],
    [F.pour, F.spam + 40, "the number is the thought"],
    [F.jao - 6, F.name + 40, "the accent means delivered, and three are"],
  ],
  // F minor for the filter, A flat major once the good ones come
  sounds: [
    { f: 3, s: "stretch", note: "F3", to: "C3", len: 13, db: -28 },
    { f: 21, s: "stretch", note: "C3", to: "F3", len: 13, db: -31 },
    { f: F.lie + 1, s: "air", len: 16, db: -34 },
    { f: F.lie + 13, s: "deep", note: "F2", db: -14 }, { f: F.lie + 13, s: "tap", note: "F3", db: -21 },
    { f: F.first, s: "tap", note: "C4", db: -20 }, { f: F.first + 6, s: "tap", note: "C4", db: -29 }, { f: F.first + 7, s: "tick", note: "F3", db: -18 },
    // reading: a dry tick per word
    ...spans.map((_, i) => ({ f: at(2, i) + 2, s: "tick", note: i % 4 ? "C4" : "F4", db: i === spans.length - 1 ? -26 : -31 })),
    { f: F.up, s: "stretch", note: "F3", to: "C4", len: 14, db: -31 },
    { f: F.look + 2, s: "deep", note: "C2", db: -22 },
    { f: F.look + 10, s: "air", len: 20, db: -36 },
    { f: F.touch, s: "glass", note: "G4", db: -20 }, { f: F.touch, s: "tap", note: "C4", db: -22 },
    { f: F.fall + 17, s: "deep", note: "F2", db: -15 }, { f: F.fall + 17, s: "tap", note: "F3", db: -22 },
    // the shower: every landing, louder as the line fills
    ...order.map((i) => ({ f: crowdAt(i) + flight(i), s: "tap", note: ["F4", "G#4", "C5", "D#5", "F5"][i % 5], db: -30 + 5 * (order.indexOf(i) / N), pan: (i - 11.5) / 18 })),
    // one word, then they leave by the right, faster and faster
    { f: F.spam, s: "tap", note: "F2", db: -18 }, { f: F.spam, s: "deep", note: "F1", db: -15 },
    { f: F.spam + 1, s: "drag", len: 32, db: -31 },
    ...Array.from({ length: 12 }, (_, k) => ({ f: F.spam + 1 + Math.round((k * 2) * 0.5 + Math.sqrt((2 * (k * 2 + 0.5) * GAP) / PULL)), s: "tick", note: ["F5", "D#5", "C5", "G#4", "F4", "D#4", "C4", "G#3", "F3", "D#3", "C3", "F3"][k], db: -29, pan: 0.7 })),
    { f: F.sorry, s: "tap", note: "C5", db: -20 }, { f: F.sorry + 7, s: "tap", note: "C5", db: -29 },
    { f: F.tip, s: "tick", note: "F4", db: -27 }, { f: F.tip + 2, s: "drag", len: 22, db: -36 },
    { f: F.swell + 1, s: "stretch", note: "F2", to: "G#3", len: 15, db: -24 }, { f: F.swell + 9, s: "air", len: 18, db: -31 },
    ...["G#4", "C5", "D#5"].map((note, i) => ({ f: F.part + 6 + i * 4, s: "pop", note, db: -28 })),
    ...["G#2", "C3", "D#3"].map((note, i) => ({ f: F.warm + i * STEP, s: "draw", note, to: ["C3", "D#3", "G#3"][i], len: FILL, db: -30 })),
    // the motif: three even notes on the line, the same three an octave up in the word
    ...drops.map((d, i) => ({ f: d.hit, s: "tap", note: ["G#3", "C4", "D#4"][i], db: -20 })),
    { f: F.jao - 6, s: "pop", note: "D#4", db: -23 }, { f: F.jao + 2, s: "air", len: 12, db: -30 },
    ...ins.map((d, i) => ({ f: d.hit, s: "glass", note: ["G#4", "C5", "D#5"][i], db: -18 + i })), ...ins.map((d, i) => ({ f: d.hit, s: "tap", note: ["G#3", "C4", "D#4"][i], db: -23 })),
    { f: F.mein + 4, s: "stretch", note: "D#4", to: "G#3", len: 12, db: -31 },
    { f: F.down + 10, s: "air", len: 22, db: -34 },
    { f: F.name - 1, s: "tap", note: "D#4", db: -23 }, { f: F.free, s: "tick", note: "G#4", db: -28 }, { f: F.free + 16, s: "tap", note: "D#4", db: -19 }, { f: F.free + 16, s: "glass", note: "G#4", db: -23 },
    { f: F.name, s: "deep", note: "G#1", db: -19 },
    { f: F.works, s: "stretch", note: "D#4", to: "G#3", len: 13, db: -31 }, { f: F.works + 15, s: "stretch", note: "G#3", to: "D#4", len: 13, db: -33 },
    { f: F.works + 27, s: "glass", note: "G#4", db: -24 }, { f: F.works + 27, s: "glass", note: "D#5", db: -30 },
  ],
  bed: [
    { from: 0, to: F.touch, chord: ["F2", "C3", "G#3"], db: -37, bright: 0.2 },
    { from: F.touch - 6, to: F.spam - 12, chord: ["C#2", "G#2", "F3"], db: -37, bright: 0.2 },
    { from: F.swell, to: F.jao, chord: ["C#2", "G#2", "D#3"], db: -36 },
    { from: F.jao - 4, to: F.name, chord: ["D#2", "A#2", "G3"], db: -36 },
    { from: F.name - 8, to: FRAMES, chord: ["G#1", "D#2", "C3", "G3"], db: -35, fall: 40 },
  ],
});
