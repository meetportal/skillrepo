import { burst, carry, curl, dot, Film, label, peel, pile, press, rip, sheet, slap, snap } from "../kits/peel-off";

const APRICOT = "#FBD3B0", BLUE = "#1E38C8", WHITE = "#FFFFFF", LEMON = "#FFE03A";
/** Frames from the waveform: shortcut 32, cost 43, One 76, Convenient 135, Warm-up 181, Skipped 208, huge 258, Bold 312, Your 370, never 422, Okay 460, Domains 514, slow 576, Replies 619, Start 674, mailinfra 707, pay 781, works 808 */
const T = { rip: 34, one: 73, spam: 140, warm: 172, skip: 207, huge: 250, bold: 331, lead: 366, back: 403, okay: 458, domains: 500, just: 515, slow: 570, replies: 613, start: 668, name: 696, carry: 738, last: 804, end: 838 };
/** Places on the wall: each picture is 1080 by 1920 round its middle. */
const A = [540, 960] as const, B = [1740, 960] as const, C = [1740, 3000] as const, D = [1740, 5040] as const, E = [2940, 5040] as const;
const mails: [number, number, number, number, string, boolean][] = [[-10, -250, 620, -5, BLUE, true], [-320, 170, 500, 8, WHITE, false], [330, 130, 560, 6, LEMON, true], [-20, 480, 560, -4, BLUE, false], [-380, -590, 560, 7, LEMON, true], [390, -520, 500, -9, WHITE, false], [-420, 690, 520, -5, WHITE, false], [400, 660, 620, 6, BLUE, true], [20, -720, 480, 4, WHITE, false], [0, 900, 600, 9, LEMON, false], [20, 60, 720, -3, WHITE, true]];
const rows = [-560, -250, 60];
const when = [250, 260, 269, 277, 284, 290, 295, 300, 304, 308, 314];

export const film: Film = {
  id: "322-english-peel-off", frames: T.end,
  look: { ground: APRICOT, ink: BLUE, back: "#FFF6EA", font: "gabarito", track: -0.025 },
  stickers: [
    // under the first ground
    ...rows.map((y, i) => ({ id: "domain" + i, shape: label(940, 290, 48), color: WHITE, word: "Domain", size: 264, x: C[0], y: C[1] + y, read: i === 0 ? undefined : false })),
    { id: "just", shape: label(960, 230, 44), color: LEMON, word: "just for cold email", size: 110, x: C[0], y: C[1] + 252, rot: -4 },
    { id: "warm2", shape: label(940, 480, 60), color: WHITE, word: "Warm-up", size: 204, x: D[0], y: D[1] - 60 },
    { id: "free", shape: dot(840), color: LEMON, word: "Start\nfree", size: 270, x: E[0], y: E[1] + 45, rot: -6 },
    { id: "name", shape: label(1010, 290, 48), color: WHITE, word: "Mailinfra.co", size: 168, x: E[0], y: E[1] - 545 },
    // the first ground, and what sticks on it
    { id: "wall", shape: sheet(), color: APRICOT, x: C[0], y: C[1], at: 236 },
    ...mails.map(([x, y, d, rot, color, letter], i) => { const ink = color === BLUE ? WHITE : BLUE, at = { id: "hi" + i, color, x: C[0] + x, y: C[1] + y, rot, read: i === 10 ? undefined : false }; return letter ? { ...at, shape: label(d, d * 0.68, 34), print: [{ form: "flap" as const, size: d * 0.86, y: d * 0.02, color: ink }, { say: "Hi!", size: d * 0.26, y: d * 0.2, color: ink }] } : { ...at, shape: dot(d), ink, word: "Hi!", size: d * 0.5 }; }),
    { id: "pile", shape: pile(mails.map((_, i) => "hi" + i)), on: "wall", r: 110 },
    { id: "lead", shape: label(900, 980, 60), color: WHITE, word: "Your best\nlead", size: 192, wy: -250, x: C[0], y: C[1] - 70, on: "wall", back: { say: "never saw it.", size: 142, y: 118, stop: 0.34, from: "b", ink: BLUE } },
    // the first two pictures
    { id: "warm", shape: label(940, 480, 60), color: WHITE, word: "Warm-up", size: 204, x: B[0], y: B[1] - 60, patch: 0.35 },
    { id: "one", shape: label(880, 560, 60), color: LEMON, word: "one\ndomain", size: 236, x: A[0] + 10, y: A[1] + 110, rot: -2 },
    { id: "shortcut", shape: burst(1000, 22), color: BLUE, ink: WHITE, word: "Short-\ncut", size: 296, x: A[0], y: A[1] - 90, rot: -6, at: 0 },
  ],
  texts: [
    { say: "All in", x: 120, y: 650, size: 300, align: "l" },
    { say: "spam.", x: 120, y: 1060, size: 330, align: "l", at: T.one + 7 },
    { say: "cold.", x: B[0], y: B[1] - 60, size: 400, at: T.warm + 20 },
    { say: "blocked.", x: C[0], y: C[1] - 70, size: 150, at: T.huge + 50, out: T.lead + 26, on: "wall" },
    { say: "cold.", x: D[0], y: D[1] - 60, size: 400, color: "#6F84F0", read: false, out: T.replies - 8 },
    { say: "Replies.", x: D[0], y: D[1] - 60, size: 262, color: LEMON, at: T.replies - 8 },
    { say: "Pay only\nwhen\nit works.", x: E[0] - 300, y: E[1] + 25, size: 168, color: WHITE, align: "l", at: T.start + 8 },
  ],
  moves: [
    ...curl("shortcut", { at: -20, to: 0.24, len: 12 }), ...snap("shortcut", { at: 5, len: 6 }), ...rip("shortcut", { at: T.rip, slow: 18, grip: 0.36, len: 12 }),
    ...slap("one", { at: T.one }), ...rip("one", { at: T.spam, from: "tr", slow: 6, grip: 0.16, len: 10 }),
    ...press("warm", { at: T.warm, from: "l", fly: 6, len: 8 }), ...rip("warm", { at: T.skip, from: "r", slow: 0, len: 9 }),
    ...mails.flatMap((_, i) => slap("hi" + i, { at: when[i]! - 5, len: 5, in: [i % 2 ? 160 : -160, 420], db: -22 + Math.min(4, i * 0.4) })),
    ...rip("pile", { at: T.bold, from: "tr", slow: 9, grip: 0.1, len: 13 }),
    ...press("lead", { at: T.lead, from: "t", fly: 7, len: 13 }), ...peel("lead", { at: T.back, from: "b", to: 0.34, len: 16 }), ...snap("lead", { at: T.okay - 7 }),
    ...rip("wall", { at: T.okay + 2, from: "br", slow: 18, grip: 0.16, len: 18 }),
    ...rows.flatMap((_, i) => press("domain" + i, { at: T.domains - 9 + i * 7, from: i % 2 ? "r" : "l", fly: 5, len: 8, db: -23 })),
    ...press("just", { at: T.just, from: "l", fly: 5, len: 8 }),
    ...press("warm2", { at: T.slow - 4, from: "l", fly: 7, len: 30, curve: "even" }), ...peel("warm2", { at: T.replies, from: "r", to: "off", len: 24, curve: "fall" }),
    ...slap("free", { at: T.start }), ...press("name", { at: T.name, from: "l", fly: 7, len: 12 }),
    ...carry("free", { at: T.carry, x: E[0] + 230, y: E[1] + 690, rot: 7, from: "r", off: 10, len: 12, on: 9 }),
    ...curl("free", { at: T.last, from: "tl", to: 0.2, len: 8 }), ...snap("free", { at: T.last + 16 }),
  ],
  camera: [{ at: 0, v: [A[0], A[1], 1] }, { at: T.warm, v: [B[0], B[1], 1], len: 14 }, { at: T.huge - 14, v: [C[0], C[1], 1], len: 15 }, { at: T.slow - 9, v: [D[0], D[1], 1], len: 15 }, { at: T.start - 9, v: [E[0], E[1], 1], len: 15 }],
  grounds: [{ at: T.okay - 2, color: BLUE }],
  rest_from: 760,
  bed: [{ from: 0, to: 334, chord: ["D3", "A3", "F#4"], db: -44, fade: 24, fall: 8 }, { from: 364, to: 456, chord: ["B2", "F#3", "D4"], db: -44, fade: 20, fall: 6 }, { from: 498, to: 838, chord: ["G2", "D3", "B3", "F#4"], db: -43, fade: 30 }],
  notes: ["D4", "F#4", "A4", "D4", "B4"],
};
