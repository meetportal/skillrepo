import { burst, carry, curl, dot, Film, label, peel, pile, press, rip, sheet, slap, snap, straighten } from "../kits/peel-off";

const APRICOT = "#FBD3B0", BLUE = "#1E38C8", WHITE = "#FFFFFF", LEMON = "#FFE03A";
/** Frames from the waveform: shortcut 32, cost 43, One 76, Convenient 135, Warm-up 181, Skipped 208, huge 258, Bold 312, Your 370, never 422, Okay 460, Domains 514, slow 576, Replies 619, Start 674, mailinfra 707, pay 781, works 808 */
const T = { rip: 34, one: 73, spam: 140, warm: 172, skip: 207, huge: 250, bold: 331, lead: 364, back: 403, okay: 458, domains: 506, just: 519, slow: 570, replies: 612, truth: 634, start: 668, name: 696, carry: 738, last: 804, end: 838 };
/** Places on the wall: each picture is 1080 by 1920 round its middle. */
const A = [540, 960] as const, B = [1740, 960] as const, C = [1740, 3000] as const, D = [1740, 5040] as const, E = [2940, 5040] as const;
const dots: [number, number, number, number, string][] = [[-20, -260, 560, -6, BLUE], [-330, 160, 500, 8, WHITE], [330, 90, 520, 5, LEMON], [-10, 420, 560, -4, BLUE], [-400, -560, 460, 7, LEMON], [390, -500, 500, -9, WHITE], [-420, 640, 520, -5, WHITE], [400, 620, 540, 6, BLUE], [20, -700, 480, 4, WHITE], [0, 860, 560, 9, LEMON], [30, 60, 640, -3, WHITE]];
/** the second row below the middle stays free for the lemon one */
const rows = [-580, -300, -20, 540, 820];
const when = [250, 260, 269, 277, 284, 290, 295, 300, 304, 308, 314];

export const film: Film = {
  id: "322-english-peel-off", frames: T.end,
  look: { ground: APRICOT, ink: BLUE, back: "#FFF6EA", font: "gabarito", track: -0.025 },
  stickers: [
    // under the first ground
    ...rows.map((y, i) => ({ id: "domain" + i, shape: label(940, 250, 44), color: WHITE, word: "Domain", size: 236, wx: -50, x: C[0], y: C[1] + y, read: i === 0 ? undefined : false })),
    { id: "just", shape: label(940, 250, 44), color: LEMON, word: "just for cold email", size: 110, x: C[0] + 14, y: C[1] + 260, rot: -6 },
    { id: "warm2", shape: label(940, 1560, 60), color: WHITE, print: [{ say: "Warm-\nup", size: 290, align: "l", x: -415, y: -470 }], x: D[0], y: D[1] + 130 },
    { id: "replies2", shape: dot(740), color: LEMON, word: "Replies", size: 190, x: D[0] + 130, y: D[1] + 265, rot: -4, at: T.replies + 7, read: false },
    { id: "replies", shape: dot(740), color: LEMON, word: "Replies", size: 190, x: D[0] + 130, y: D[1] + 265, rot: -4 },
    { id: "name", shape: label(1010, 270, 44), color: WHITE, word: "Mailinfra.co", size: 172, x: E[0], y: E[1] - 530 },
    { id: "free", shape: label(900, 400, 60), color: LEMON, word: "Start free", size: 196, x: E[0], y: E[1] - 175, rot: 0 },
    // the first ground, and what sticks on it
    { id: "wall", shape: sheet(), color: APRICOT, x: C[0], y: C[1], at: 236 },
    ...dots.map(([x, y, d, rot, color], i) => ({ id: "hi" + i, shape: dot(d), color, ink: color === BLUE ? WHITE : BLUE, word: "Hi!", size: d * 0.5, x: C[0] + x, y: C[1] + y, rot, read: i === 10 ? undefined : false })),
    { id: "pile", shape: pile(dots.map((_, i) => "hi" + i)), on: "wall", r: 110 },
    { id: "lead", shape: label(900, 980, 60), color: WHITE, word: "Your best\nlead", size: 210, wy: -240, x: C[0], y: C[1] - 130, on: "wall", back: { say: "never saw it.", size: 142, y: 118, stop: 0.34, from: "b", ink: BLUE } },
    // the first two pictures
    { id: "warm", shape: label(940, 740, 60), color: WHITE, print: [{ say: "Warm-\nup", size: 290, align: "l", x: -415 }], x: B[0], y: B[1] - 130, patch: 0.35 },
    { id: "one", shape: label(880, 560, 60), color: LEMON, word: "one\ndomain", size: 236, x: A[0] + 10, y: A[1] + 50, rot: -2 },
    { id: "shortcut", shape: burst(1000, 22), color: BLUE, ink: WHITE, word: "Short-\ncut", size: 322, x: A[0], y: A[1] - 140, rot: -6, at: 0 },
  ],
  texts: [
    { say: "All in", x: 120, y: 590, size: 300, align: "l" },
    { say: "spam.", x: 120, y: 1000, size: 330, align: "l", at: T.one + 7 },
    { say: "cold.", x: B[0], y: B[1] - 130, size: 400, at: T.warm + 20 },
    { say: "blocked.", x: C[0], y: C[1] - 130, size: 150, at: T.huge + 50, out: T.lead + 26, on: "wall" },
    { say: "cold.", x: D[0], y: D[1] - 200, size: 400, color: "#6F84F0", read: false },
    { say: "Mailinfra.co", x: E[0], y: E[1] - 530, size: 172, color: WHITE, at: T.name + 20, read: false },
    { say: "Pay only\nwhen it works.", x: E[0], y: E[1] - 175, size: 138, color: WHITE, at: T.start + 8 },
  ],
  moves: [
    ...curl("shortcut", { at: -20, to: 0.24, len: 12 }), ...snap("shortcut", { at: 5, len: 6 }), ...rip("shortcut", { at: T.rip, slow: 18, grip: 0.36, len: 12 }),
    ...slap("one", { at: T.one }), ...rip("one", { at: T.spam, from: "tr", slow: 6, grip: 0.16, len: 10 }),
    ...press("warm", { at: T.warm, from: "l", fly: 6, len: 8 }), ...rip("warm", { at: T.skip, from: "r", slow: 0, len: 9 }),
    ...dots.flatMap((_, i) => slap("hi" + i, { at: when[i]! - 5, len: 5, in: [i % 2 ? 160 : -160, 420], db: -22 + Math.min(4, i * 0.4) })),
    ...rip("pile", { at: T.bold, from: "tr", slow: 9, grip: 0.1, len: 13 }),
    ...press("lead", { at: T.lead, from: "t", fly: 7, len: 13 }), ...peel("lead", { at: T.back, from: "b", to: 0.34, len: 16 }), ...snap("lead", { at: T.okay - 7 }),
    ...rip("wall", { at: T.okay + 2, from: "br", slow: 18, grip: 0.16, len: 18 }),
    ...rows.flatMap((_, i) => press("domain" + i, { at: T.domains - 9 + i * 7, from: i % 2 ? "r" : "l", fly: 5, len: 8, db: -23 })),
    ...press("just", { at: T.just, from: "l", fly: 5, len: 8 }), ...straighten("just", { at: T.just + 22, x: C[0] }),
    ...press("warm2", { at: T.slow - 4, from: "b", fly: 6, len: 36, curve: "even" }),
    ...slap("replies", { at: T.replies }), ...curl("replies", { at: T.truth, from: "tr", to: 0.46, len: 13, curve: "glide" }), ...snap("replies", { at: T.truth + 27 }),
    ...slap("free", { at: T.start }), ...press("name", { at: T.name, from: "l", fly: 7, len: 12 }),
    ...carry("free", { at: T.carry, y: E[1] + 235, from: "t", off: 10, len: 12, on: 9 }),
    ...curl("name", { at: T.last, from: "tr", to: 0.2, len: 8 }), ...snap("name", { at: T.last + 18 }),
  ],
  camera: [{ at: 0, v: [A[0], A[1], 1] }, { at: T.warm, v: [B[0], B[1], 1], len: 14 }, { at: T.huge - 14, v: [C[0], C[1], 1], len: 15 }, { at: T.slow - 9, v: [D[0], D[1], 1], len: 15 }, { at: T.start - 9, v: [E[0], E[1], 1], len: 15 }],
  grounds: [{ at: T.okay - 2, color: BLUE }],
  rest_from: 760,
  bed: [{ from: 0, to: 334, chord: ["D3", "A3", "F#4"], db: -44, fade: 24, fall: 8 }, { from: 364, to: 456, chord: ["B2", "F#3", "D4"], db: -44, fade: 20, fall: 6 }, { from: 498, to: 838, chord: ["G2", "D3", "B3", "F#4"], db: -43, fade: 30 }],
  notes: ["D4", "F#4", "A4", "D4", "B4"],
};
