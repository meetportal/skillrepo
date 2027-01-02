import { crack, disc, dotOf, Film, fit, letter, ratio, Rect, slit, widthOf } from "../kits/live-frame";

const NIGHT = "#120F0D", OCHRE = "#D48A26", BONE = "#F1E6D0", BLUE = "#B5D6E6";
const F = "gloock", CY = 760;
const SCOPE = ratio("scope", { w: 1080, cy: CY }), BAR = (w: string) => 2 * Math.round(widthOf(w, 120, F) / 2 + 52), ROWS: Rect[] = [[70, 290, BAR("Separate"), 232], [70 + (940 - BAR("domains")) / 2, 578, BAR("sending"), 232], [1010 - BAR("domains"), 866, BAR("domains"), 232]], DOOR: Rect = [390, 660, 300, 1260], HATCH: Rect = [450, 640, 560, 1060], HOST: Rect = [0, 396, 1080, 700], N = 96, END: Rect = [0, 494, 1080, 404], STEP = 198;

// Word starts of the voice, from the waveform.
const T = { in: 4, where: 31, inbox: 49, has: 58, filter: 68, one: 96, sent: 125, every: 131, from: 160, domain: 175, spam: 207, and: 253, it: 276, came: 281, forthe: 291, inv: 299, now: 340, sep: 375, send: 398, doms: 413, slow: 440, oner: 500, reply: 516, changes: 546, all: 565, name: 617, pres: 640, start: 672, addr: 705, only: 760 };

export const film: Film = {
  id: "302-english-live-frame", frames: 840,
  look: { outside: NIGHT, inside: OCHRE, ink: NIGHT, face: F },
  things: [
    // 1. a sunrise over two cliffs; it is the dot of an i
    { id: "sun", draw: disc(10), x: 0, y: 0, ink: BONE, world: "in" },
    { id: "inbox", say: "inbox", size: fit("inbox", 900, F), x: 540, y: 1000, world: "in", nodot: [0], cut: true },
    // 2. one letter, then all of them
    { id: "plain", draw: { fill: "M-9000 0L9000 0L9000 6000L-9000 6000Z", box: [-9000, 0, 9000, 6000] }, x: 0, y: 0, ink: "#B06E17", world: "army" },
    { id: "army", draw: letter(150, 100), x: 0, y: 190, ink: BONE, ink2: NIGHT, world: "army", at: 128, many: { nx: 27, ny: 13, dx: 185, dy: 62, grow: 0.9, brick: true } },
    { id: "first", draw: letter(150, 100), x: 0, y: 190, ink: BONE, ink2: NIGHT, world: "army" },
    // the one door, everything through it
    { id: "queue", draw: letter(220, 146), x: 540, y: -480, ink: BONE, ink2: NIGHT, world: "queue", many: { nx: 1, ny: 26, dx: 0, dy: -172 }, move: [{ at: 156, len: 52, dy: -832, curve: "even" }, { at: 181, len: 18, step: 0.835, curve: "fall" }] },
    { id: "spam", say: "Spam.", size: fit("Spam.", 900, F), x: 540, y: 850, world: "spam" },
    // 3. it came for the invoices
    { id: "floor", draw: { fill: "M0 1236L1080 1236L1080 1900L0 1900Z", box: [0, 1236, 1080, 1900] }, x: 0, y: 0, ink: "#B06E17", world: "hall" },
    { id: "bill", draw: letter(480, 318), x: 730, y: 1300, cut: true, ink: BONE, ink2: NIGHT, world: "hall", out: 332, move: [{ at: 307, len: 4, dx: 0, rot: -4, curve: "soft" }] },
    { id: "billname", say: "invoices", size: 73, x: 0, y: -36, cut: true, world: "hall", out: 332, with: "bill" },
    // 4. three panes, one sun behind them
    { id: "slowsun", draw: disc(290), x: 540, y: 1440, ink: BONE, world: "day", move: [{ at: T.slow - 2, len: 42, y: 694, curve: "creep" }] },
    { id: "w1", say: "Separate", size: 120, align: "l", x: ROWS[0]![0] + 52, y: ROWS[0]![1] + 168, world: "day", at: T.sep, enter: "rise", out: T.slow, leave: "drop" },
    { id: "w2", say: "sending", size: 120, align: "l", x: ROWS[1]![0] + 52, y: ROWS[1]![1] + 158, world: "day", at: T.send, enter: "rise", out: T.slow + 3, leave: "drop" },
    { id: "w3", say: "domains", size: 120, align: "l", x: ROWS[2]![0] + 52, y: ROWS[2]![1] + 168, world: "day", at: T.doms, enter: "rise", out: T.slow + 6, leave: "drop" },
    // 5. one reply
    { id: "waste", draw: { fill: "M-9000 0L9000 0L9000 6000L-9000 6000Z", box: [-9000, 0, 9000, 6000] }, x: 0, y: 0, ink: "#B06E17", world: "reply" },
    { id: "reply", draw: letter(150, 100), x: 1500, y: 120, ink: BLUE, ink2: NIGHT, world: "reply" },
    // 6. the name; the answer stands inside the dot of its first i
    { id: "name", say: "Mailinfra", track: 16, size: fit("Mailinfra", 920, F, 16), x: 540, y: 780, world: "end", nodot: [0, 1] },
    { id: "dot", draw: disc(10), x: 0, y: 0, ink: BLUE, world: "end" },
    { id: "good", say: "Sounds\ngood.", size: 2, leading: 1.3, x: 0, y: 0, world: "end", at: 573, enter: "rise", beats: [573, 579], out: 624 },
  ],
  panes: [
    { id: "a", box: SCOPE, view: [246, 776, 2.55], world: "in", camera: [{ at: 0, len: 40, pan: 16, curve: "creep" }, { at: 36, len: 22, v: [540, 860, 1], curve: "hand" }], shape: [{ at: 36, len: 22, box: ratio("wide", { w: 1080, cy: CY }), curve: "hand" }, { at: 66, len: 12, box: slit(CY, 34), curve: "fall" }, { at: 90, len: 8, box: slit(CY, 2), curve: "fall" }], out: 97 },
    { id: "b", at: 97, box: slit(CY, 2), view: [0, 60, 2.2], world: "army", shape: [{ at: 97, len: 14, box: SCOPE, curve: "soft" }, { at: 126, len: 24, box: HOST, curve: "hand" }], camera: [{ at: 97, len: 30, dolly: 0.93, curve: "creep" }, { at: 126, len: 24, v: [0, -150, 0.74], curve: "hand" }] },
    { id: "c", from: "b", at: 158, view: [540, 1400, 1], world: "queue", hold: "world", shape: [{ at: 158, len: 14, box: DOOR }, { at: 200, len: 7, box: ratio("scope", { w: 1080, cy: 730 }), curve: "slam" }], out: 207 },
    { id: "d", at: 207, box: ratio("scope", { w: 1080, cy: 730 }), view: [540, 960, 1], hold: "world", ground: BONE, world: "spam", shape: [{ at: 232, len: 7, box: [0, 954, 1080, 2], curve: "slam" }], out: 239 },
    { id: "h", at: 253, box: crack(730, 0, 640, 1060), view: [540, 960, 1], hold: "world", world: "hall", shape: [{ at: 253, len: 6, box: crack(730, 12, 640, 1060), curve: "soft" }, { at: 270, len: 30, box: HATCH, curve: "hand" }, { at: 315, len: 5, box: [450, 1086, 560, 142], curve: "slam" }, { at: 328, len: 4, box: [450, 1160, 560, 6], curve: "slam" }, { at: 333, len: 10, box: slit(694, 6, 940), curve: "glide" }] },
    { id: "s", from: "h", at: 343, view: [540, 960, 1], hold: "world", world: "day", shape: [{ at: 362, len: 10, box: [70, 290, 940, 808], curve: "soft" }] },
    // one piece comes away with each word
    { id: "s0", from: "s", piece: [0, 3, "rows"], at: 372, hold: "world", shape: [{ at: 372, len: 12, box: ROWS[0]!, curve: "soft" }, { at: 490, len: 8, box: [70, 758, 940, 4], curve: "fall" }], out: 499 },
    { id: "s12", from: "s", box: [70, 559, 940, 539], at: 372, hold: "world", shape: [{ at: 372, len: 12, box: [70, 578, 940, 520], curve: "soft" }] },
    { id: "s1", from: "s12", piece: [0, 2, "rows"], at: T.send - 3, hold: "world", shape: [{ at: T.send - 3, len: 12, box: ROWS[1]!, curve: "soft" }, { at: 492, len: 8, box: [70, 758, 940, 4], curve: "fall" }], out: 499 },
    { id: "s2", from: "s12", piece: [1, 2, "rows"], at: T.send - 3, hold: "world", shape: [{ at: T.send - 3, len: 12, box: [70, 866, 940, 232], curve: "soft" }, { at: T.doms - 3, len: 12, box: ROWS[2]!, curve: "soft" }, { at: 494, len: 8, box: [70, 758, 940, 4], curve: "fall" }], out: 499 },
    { id: "r", at: 499, box: slit(760, 4, 940), view: [560, -36, 1.45], world: "reply", shape: [{ at: 499, len: 12, box: SCOPE, curve: "soft" }, { at: T.changes - 2, len: 24, box: ratio("full"), curve: "hand" }], camera: [{ at: 502, len: 18, v: [1755, -36, 1.45], curve: "hand" }, { at: 522, len: 12, v: [1500, -36, 1.45], curve: "hand" }, { at: T.changes - 2, len: 24, v: [1500, 102, 62], curve: "hand" }] },
    { id: "z", from: "r", at: 571, view: [0, 0, 100], world: "end", shape: [{ at: 610, len: 26, box: END, curve: "hand" }, { at: 726, len: 20, box: [0, 494, 1080, 404 + STEP], curve: "hand" }, { at: 776, len: 20, box: [0, 494, 1080, 404 + 2 * STEP + 26], curve: "hand" }], camera: [{ at: 610, len: 26, v: [540, 696, 1], curve: "hand" }, { at: 726, len: 20, tilt: STEP / 2, curve: "hand" }, { at: 776, len: 20, tilt: STEP / 2 + 13, curve: "hand" }], push: [{ at: 811, side: "bottom", by: 10, len: 4, back: 1 }] },
  ],
  outside: [
    { id: "o1", say: "In a world", size: N, x: 540, y: 1146, at: T.in, beats: [4, 9, 12], enter: "rise", out: 42, leave: "drop", ink: BONE },
    { id: "o2", say: "where every", size: N, x: 540, y: 420, at: T.where, enter: "rise", out: 84, leave: "rise", ink: BONE, beats: [31, 33] },
    { id: "o3", say: "has a filter", size: N, x: 540, y: 1212, at: T.has, enter: "rise", out: 96, leave: "drop", ink: BONE, beats: [58, 62, 67] },
    { id: "o4", say: "One company", size: N, x: 540, y: 1146, at: T.one, enter: "rise", out: 128, leave: "drop", ink: BONE, beats: [96, 106] },
    { id: "o5", say: "sent everything", size: N, x: 540, y: 1256, at: 126, enter: "rise", out: 160, leave: "drop", ink: BONE, beats: [126, 131] },
    { id: "o6", say: "From one", size: 120, x: 540, y: 405, at: T.from, enter: "rise", out: 205, ink: BONE, beats: [160, 168] },
    { id: "o7", say: "domain", size: 120, x: 540, y: 566, at: 173, enter: "rise", out: 205, ink: BONE },
    { id: "o8", say: "And then it", size: N, align: "l", x: 78, y: 415, at: T.and, enter: "rise", out: 333, leave: "rise", ink: BONE, beats: [253, 259, 276] },
    { id: "o9", say: "came for the", size: N, align: "l", x: 78, y: 556, at: T.came, enter: "rise", out: 334, leave: "rise", ink: BONE, beats: [281, 291, 295] },
    { id: "o11", say: "Now", size: N, x: 540, y: 638, at: T.now - 1, enter: "rise", out: 372, leave: "drop", ink: BONE },
    { id: "o12", say: "A slow warm-up", size: N, x: 540, y: 1258, at: T.slow, enter: "rise", out: 496, leave: "drop", ink: BONE, beats: [440, 448, 458] },
    { id: "o13", say: "One reply", size: N, x: 540, y: 1146, at: T.oner, enter: "rise", out: 548, leave: "drop", ink: BONE, beats: [500, 515] },
    { id: "o14", say: "presents", size: N, x: 540, y: 1058, at: T.pres, enter: "rise", out: 670, leave: "drop", ink: BONE },
    { id: "o15", say: "Start free at mailinfra.co", size: fit("Start free at mailinfra.co", 920, F), x: 540, y: 1016, at: T.start, enter: "rise", ink: BONE, inside: NIGHT, beats: [672, 686, 698, 703] },
    { id: "o17", say: "Only pay when it works", size: fit("Only pay when it works", 920, F), x: 540, y: 1016 + STEP - 2, at: T.only - 4, enter: "rise", ink: BONE, inside: NIGHT, beats: [756, 760, 764, 767, 770] },
    // the one that the filter does not let in
    { id: "stray", draw: disc(10), x: 0, y: 0, ink: BONE, at: 62, out: 118 },
    // it has waited on the edge of the frame all the time; now there is a place for it
    { id: "late", draw: disc(10), x: 0, y: 0, ink: BONE, inside: BONE, at: 682 },
  ],
  rest_from: 764,
  bed: [
    { from: 0, to: 70, chord: ["D2", "A2", "F3"], db: -33, fade: 8, fall: 10 }, { from: 99, to: 204, chord: ["D2", "A2", "C3"], db: -33, fade: 20, fall: 4 }, { from: 256, to: 318, chord: ["D2", "G#2"], db: -35, fade: 24, fall: 3 },
    { from: 368, to: 498, chord: ["D3", "A3", "F#4"], db: -35, fade: 20, fall: 12 }, { from: 506, to: 546, chord: ["D4", "A4"], db: -42, fade: 10, fall: 6 }, { from: 548, to: 572, chord: ["D2", "A2", "D3"], db: -32, fade: 20, fall: 2 }, { from: 634, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -34, fade: 14, fall: 30 },
  ],
  sounds: [
    { f: 0, s: "braam", note: "D2", len: 54, db: -19 }, { f: 47, s: "air", len: 22, db: -30 }, { f: 78, s: "slam", note: "D2", db: -21 }, { f: 90, s: "knock", note: "D4", db: -25 }, { f: 97, s: "tick", note: "D4", db: -32 }, { f: 108, s: "hit", note: "D2", db: -21 },
    { f: 131, s: "braam", note: "D2", len: 34, db: -20 }, { f: 131, s: "hit", note: "D1", db: -19 }, { f: 158, s: "air", len: 14, db: -32 }, ...[164, 174, 185, 196].map((f) => ({ f, s: "pat", note: "D3", db: -29 })), { f: 206, s: "slam", note: "D2", db: -19 }, { f: 207, s: "hit", note: "D1", db: -19 }, { f: 238, s: "slam", note: "D2", db: -18 },
    { f: 254, s: "tick", note: "A3", db: -32 }, { f: 268, s: "creak", note: "A3", len: 32, db: -25 }, { f: 307, s: "tick", note: "D4", db: -27 }, { f: 320, s: "knock", note: "A2", db: -19 }, { f: 332, s: "slam", note: "D2", db: -17 }, { f: 332, s: "hit", note: "D1", db: -21 },
    { f: 341, s: "pluck", note: "D4", db: -28 }, { f: 362, s: "air", len: 14, db: -33 }, { f: 372, s: "click", db: -28 }, { f: T.sep - 3, s: "knock", note: "D3", db: -24 }, { f: T.send - 3, s: "knock", note: "F#3", db: -24 }, { f: T.doms - 3, s: "knock", note: "A3", db: -24 },
    { f: 438, s: "stretch", note: "D3", to: "A3", len: 60, db: -31 }, { f: 498, s: "knock", note: "D3", db: -26 }, { f: 511, s: "air", len: 18, db: -31 }, { f: 522, s: "tick", note: "A3", db: -30 }, { f: 533, s: "pling", note: "D5", db: -24 },
    { f: 546, s: "draw", note: "D2", to: "D3", len: 23, db: -22 }, { f: 568, s: "hit", note: "D1", db: -17 }, { f: 568, s: "braam", note: "D2", len: 24, db: -20 }, { f: 575, s: "pling", note: "D5", db: -27 }, { f: 581, s: "pling", note: "A4", db: -27 },
    { f: 622, s: "air", len: 24, db: -27 }, { f: 635, s: "hit", note: "D2", db: -21 }, { f: 674, s: "pluck", note: "D4", db: -32 }, { f: 705, s: "pluck", note: "A4", db: -31 }, { f: 760, s: "pluck", note: "F#4", db: -32 }, { f: 741, s: "tick", note: "D4", db: -26 }, { f: 745, s: "knock", note: "A2", db: -27 }, { f: 695, s: "knock", note: "D4", db: -24 }, { f: 794, s: "knock", note: "D3", db: -24 }, { f: 811, s: "knock", note: "D4", db: -22 }, { f: 811, s: "pling", note: "D5", db: -27 },
  ],
};

// the sun is the dot of the i, and so is the answer
const set = (id: string, v: object) => Object.assign(film.things.find((t) => t.id === id)!, v);
const d1 = dotOf(film, "inbox"), d2 = dotOf(film, "name"), K = d2.r / 2000;
set("sun", { draw: disc(d1.r), x: d1.x, y: d1.y + 70, move: [{ at: -14, len: 50, y: d1.y, curve: "creep" }] });
set("dot", { draw: disc(d2.r * 1.3), x: d2.x, y: d2.y - d2.r * 0.4 });
set("good", { size: 184 * K * 1.35, x: d2.x, y: d2.y - d2.r * 0.4 });
Object.assign(film.outside!.find((t) => t.id === "stray")!, { draw: disc(d1.r), x: d1.x, y: d1.y - 860 + CY, move: [{ at: 82, len: 8, y: CY - 17 - d1.r, curve: "fall" }, { at: 97, len: 20, y: -700, curve: "soft" }] });
const d3 = dotOf(film, "name", 1);
Object.assign(film.outside!.find((t) => t.id === "late")!, { draw: disc(d3.r * 1.3), x: d3.x, y: -40, move: [{ at: 682, len: 13, y: END[1] - d3.r * 1.3, curve: "fall" }, { at: 727, len: 7, dy: -20, curve: "soft" }, { at: 734, len: 7, dy: 20, curve: "fall" }, { at: 777, len: 8, dy: -44, curve: "soft" }, { at: 785, len: 9, dy: 44, curve: "fall" }, { at: 802, len: 9, y: d3.y - d3.r * 0.4, curve: "fall" }] });
const z = film.panes.find((p) => p.id === "z")!; z.view = [d2.x, d2.y - d2.r * 0.4 + 190 * 1.35 * K, 1 / K / 1.35];
