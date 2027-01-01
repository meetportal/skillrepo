import { Body, Film, Form, Move, fit, rect } from "../kits/clean-slice";

/** 285, "Atak gaya." One steep cut, so the parts fall along it. All at once: one half sticks. Part by part: everything arrives.
 *  Word starts from the waveform. */
const V = { order: 4, replies: 34, poori: 61, ek: 101, aur: 131, atak: 157, hilaya: 195, maara: 221, kuch: 254, invoice: 285, phas: 310, ekhi: 351, domain: 366, cold: 415, domains: 440, alag: 458, roz: 479, thoda: 492, daalo: 504, ab: 530, khat: 559, reply: 585, name: 626, warm: 659, free: 707, paise: 741, kaam: 777 };
const A = -70, r = (110 * Math.PI) / 180, D = [Math.cos(r), Math.sin(r)] as const;   // down the cut
const F = "geologica", cream = "signal";
/** A slab wider and taller than the picture with a level lower edge at screen height `edge`. Cuts count from the picture. */
const slab = (edge: number): Form => ({ w: 1080, h: 1920, solids: [[[[-3000, -5000], [3000, -5000], [3000, edge - 960], [-3000, edge - 960]]]] });

// ---- first place: everything at once
const rp = fit("replies", 900, F), pl = fit("poori list", 900, F), at = fit("atak", 850, F), dm = fit("domain", 860, F);
const S = 560, AB = 900, JAM = 96, CR = 610, EDGE = 1670, HIT = 690;       // S: the slab goes on by so much; CR: the camera goes up by so much
const RB = 960, rTop = RB - rp * 1.06;
// ---- second place, along the same cut
const X = 540 - CR * D[0] / D[1], Y = 960 - CR;
const on = (x: number, y: number) => ({ x: X + x - 540, y: Y + y - 960 });
const L = 1600, th = fit("thoda", 880, F), ds = 150;
const rb = fit("reply", 900, F), rs = 215, h = (s: number) => s * 0.44;
const chan = (s: number, size: number, cx = 540, cy = 960) => on(cx + s * D[0] + 0.94 * h(size), cy + s * D[1] + 0.342 * h(size));
const nm = fit("Mailinfra.co", 900, F), NB = 690, NE = 810, wu = fit("warm-up", 900, F), yTop = 960 - rb * 1.06, LR = 190, NC = 0.5;

/** What happens to the slab happens to the word that came down after it. */
const STUCK: Move[] = [{ at: V.atak, len: 26, curve: "jam", part: 0, along: JAM },
        { at: V.hilaya, len: 20, do: "strain", part: 1, by: 6 }, { at: V.maara, len: 15, do: "hit", part: 1, by: 44 },
        { at: 274, len: 9, apart: 250 }, { at: V.phas - 5, len: 6, curve: "click", apart: 142 },
        { at: 402, len: 15, curve: "fall", part: 0, along: 2700, sound: "slide" }, { at: 402, len: 15, curve: "fall", part: 1, along: -2700, sound: false }];
const quiet = (m: Move): Move => ({ ...m, sound: false });

export const film: Film = {
  id: "285-hinglish-clean-slice", frames: 836,
  look: { ground: "#38BFB3", ink: "#3A1F14", signal: "#FFF0D3", face: F, kerf: 7, angle: A },
  bodies: [
    // 1  the order: strips fall into line
    { id: "order", word: "Order kiya:", align: "l", x: 92, y: 560, size: 66, in: 0, out: 76 },
    { id: "replies", word: "replies", y: RB, size: rp, out: 167, spent: 70, cuts: [{ at: 0.2 }, { at: 0.4 }, { at: 0.6 }, { at: 0.8 }], start: { along: [170, 430, 690, 950, 1210] },
      moves: [...[3, 9, 15, 22, 30].map((f, k): Move => ({ at: f - 14, len: 14, curve: "click", part: k, along: 0 })), { at: 72, len: 20, curve: "soft", y: RB + (EDGE - S) - rTop + 6 }, { at: V.aur, len: V.atak - V.aur, curve: "fall", y: RB + EDGE - rTop + 6 }, { at: V.atak, len: 9, curve: "fall", y: RB + EDGE - rTop + 420 }] },
    // 2  the whole list, in one piece, on top of it; it goes on, and one half sticks
    { id: "slab", form: slab(EDGE), y: 960, ink: cream, in: 54, out: 424, set: true, cuts: [{ at: 0.5 }],
      moves: [{ at: 54, len: 0, curve: "cut", y: 960 - EDGE - 20, sound: false }, { at: 56, len: 16, curve: "fall", y: 960 - EDGE + rTop, sound: false }, { at: 72, len: 20, curve: "soft", y: 960 - S }, { at: V.aur, len: V.atak - V.aur, curve: "fall", y: 960 },
        { at: V.atak - 7, len: 7, do: "cut", sound: false }, ...STUCK] },
    { id: "poori", word: "poori list", y: 850 + S, size: pl, in: 54, out: 424, follow: "slab", spent: V.atak },
    { id: "ek", word: "ek saath.", align: "l", x: 92, y: 1030 + S, size: 84, in: V.ek - 1, out: 424, follow: "slab", spent: V.atak },
    { id: "atak", word: "atak", x: 555, y: AB, size: at, in: 140, out: 424, spent: 200, cuts: { like: "slab" }, start: { along: -1250 },
      moves: [{ at: V.atak - 13, len: 13, curve: "fall", along: 0, sound: false }, { at: V.atak, len: 1, along: [0.5, 0], sound: false }, ...STUCK.map(quiet)] },
    { id: "hilaya", word: "hilaya.", align: "l", x: 92, y: 400, size: 84, in: V.hilaya - 1, out: V.maara - 1 },
    { id: "maara", word: "maara.", align: "l", x: 92, y: 400, size: 84, in: V.maara - 1, out: V.kuch - 2 },
    { id: "kuch", word: "kuch nahi.", align: "l", x: 92, y: 400, size: 84, in: V.kuch - 2, out: 274 },
    { id: "invoice", word: "invoice", size: 112, gap: ["slab", 0], run: true, x: -1500, in: 274, out: 424, spent: 325, moves: [{ at: V.invoice - 9, len: 14, curve: "click", x: -60 }, { at: 402, len: 13, curve: "fall", x: 1900 }] },
    { id: "ekhi", word: "ek hi", align: "l", x: 92 + X - 540, y: Y + 520 - 960, size: 84, in: 320, out: 404 },
    { id: "domain", word: "domain", x: X + 10, y: Y + 800 - 960, size: dm, pairs: { ma: 0.1 }, in: 320, out: 424, follow: "slab" },
    // 3  three of its own, each in its own way; then each one step a day
    { id: "slab2", form: slab(1500), ...on(540, 960), ink: cream, in: 404, out: 527, set: true, cuts: [{ at: 1 / 3 }, { at: 2 / 3 }], start: { along: [-2600, -2600, -2600], apart: 44 },
      moves: [...[V.cold, V.domains, V.alag].map((f, k): Move => ({ at: f - 8, len: 13, curve: "soft", part: k, along: 0 })),
        ...[V.roz, V.thoda, V.daalo - 2].map((f, k): Move => ({ at: f - 7, len: 13, curve: "glide", part: k, along: L })), { at: V.daalo - 6, len: 12, curve: "glide", apart: 0, sound: false }, { at: V.daalo + 11, len: 3, do: "heal" }] },
    ...[0, 1, 2].map((k): Body => ({ id: `d${k}`, word: "domain", ...on(180 + 360 * k + 0.94 * h(ds) + [-250, -40, 130][k]! * D[0], 860 + 0.342 * h(ds) + [-250, -40, 130][k]! * D[1]), size: ds, rot: A, with: ["slab2", k], in: 404, out: 527, spent: [V.roz, V.thoda, V.daalo][k]! - 6 })),
    { id: "roz", word: "roz", align: "l", ...on(92 - L * D[0], 560 - L * D[1]), size: 110, with: ["slab2", 0], in: 404, out: 527 },
    { id: "thoda", word: "thoda", ...on(540 - L * D[0], 900 - L * D[1]), size: th, follow: "slab2", in: 404, out: 527 },
    // 4  the same cut, open: it comes by itself
    { id: "slab3", form: slab(3000), ...on(540, 960), ink: cream, in: 527, out: 580, set: true, cuts: [{ at: 0.5 }],
      moves: [{ at: 527, len: 12, curve: "glide", part: 0, along: 1500, sound: "slide" }, { at: 527, len: 12, curve: "glide", part: 1, along: -1500, sound: false }, { at: 527, len: 12, curve: "glide", apart: 400, sound: false }, { at: V.khat - 1, len: 16, curve: "soft", apart: 3200, sound: false }] },
    { id: "roz2", word: "roz", align: "l", ...on(92, 560), size: 110, in: 527, out: 541, follow: "slab3", set: true },
    { id: "thoda2", word: "thoda", ...on(540, 900), size: th, in: 527, out: 541, follow: "slab3", set: true },
    { id: "reply", word: "reply", ...chan(-1500, rs), size: rb, s: rs / rb, rot: A, in: 528, out: 660,
      moves: [{ at: V.ab, len: 13, curve: "soft", ...chan(-420, rs) }, { at: V.khat - 8, len: 8, curve: "click", ...chan(0, rs) }, { at: V.khat - 1, len: 13, curve: "soft", ...on(540, 960), rot: 0, s: 1 },
        { at: 621, len: 13, curve: "soft", ...on(540, 960 + NE - yTop) }, { at: 634, len: 15, curve: "fall", ...on(540, 2300) }] },
    { id: "nikla", word: "nikla.", align: "r", ...on(988, 1190), size: 84, in: 601, out: 622 },
    // 5  the name: one clean cut, and the next one comes through
    { id: "last", word: "reply", ...chan(-1700, 92, 900, NB), size: LR, s: 92 / LR, rot: A, in: 760, set: true,
      moves: [{ at: V.kaam - 1, len: 20, curve: "click", ...chan(770, 92, 900, NB) }, { at: V.kaam + 19, len: 9, curve: "soft", ...on(92 + (900 * LR) / rb / 2, 1480), rot: 0, s: 1 }] },
    { id: "slab4", form: slab(NE), ...on(540, 960), ink: cream, in: 608, set: true, cuts: [{ at: NC }],
      moves: [{ at: 608, len: 0, curve: "cut", ...on(540, 960 - NE - 20), sound: false }, { at: 609, len: 12, curve: "fall", ...on(540, 960 - NE + yTop), sound: false }, { at: 621, len: 13, curve: "soft", ...on(540, 960) }, { at: V.kaam - 8, len: 9, curve: "soft", apart: 130 }, { at: V.kaam + 26, len: 7, curve: "click", apart: 0, recoil: 4 }] },
    { id: "name", word: "Mailinfra.co", ...on(540, NB), size: nm, in: 608, follow: "slab4" },
    { id: "warm", word: "warm-up", ...on(540, 1170), size: wu, in: V.warm - 13, out: 704, cuts: [{ at: 0.25 }, { at: 0.5 }, { at: 0.75 }], start: { along: 1300 },
      moves: [...[0, 1, 2, 3].map((k): Move => ({ at: V.warm - 13 + k * 8, len: 11, curve: "soft", part: k, along: 0 })), { at: 696, len: 8, curve: "fall", along: 1300, step: 0, sound: "slide" }] },
    { id: "free", word: "Free mein\nstart karo.", align: "l", ...on(92, 930), size: 54, lead: 1.5, in: V.free - 1 },
    { id: "paise", word: "Paise tab,", align: "l", ...on(92, 1130), size: 54, in: V.paise - 1 },
    { id: "jab", word: "jab kaam kare.", align: "l", ...on(86, 1211), size: 54, in: V.paise + 26 },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: V.maara, len: 3, curve: "soft", v: [552, 972, 1] }, { at: V.maara + 3, len: 9, curve: "soft", v: [540, 960, 1] }, { at: 274, len: 14, curve: "glide", v: [525, 975, 0.88] }, { at: 324, len: 26, curve: "hand", v: [X - 22, Y + 20, 0.86] }, { at: 406, len: 12, curve: "glide", v: [X, Y + 10, 0.88] }, { at: V.roz - 7, len: 30, curve: "hand", v: [X, Y, 1] }],
  sounds: [
    { f: 72, s: "thud", note: "C2", db: -16 }, { f: 157, s: "thud", note: "G2", db: -18 },
    { f: V.hilaya, s: "stretch", note: "C3", db: -27, len: 20 }, { f: V.maara, s: "thud", note: "C2", db: -15 },
    { f: V.cold + 2, s: "tap", note: "C3", db: -24 }, { f: V.domains + 2, s: "tap", note: "E3", db: -24 }, { f: V.alag + 2, s: "tap", note: "G3", db: -24 },
    { f: V.roz + 3, s: "latch", note: "C4", db: -19 }, { f: V.thoda + 3, s: "latch", note: "E4", db: -19 }, { f: V.daalo + 2, s: "latch", note: "G4", db: -18 },
    { f: V.khat, s: "latch", note: "C3", db: -14 }, { f: V.khat, s: "thud", note: "C2", db: -18 },
    { f: 621, s: "thud", note: "C2", db: -20 }, { f: V.kaam + 24, s: "latch", note: "G4", db: -17 },
  ],
  auto: { notes: ["C3", "G3", "C4"] },
  rest_from: 742,
  bed: [{ from: 0, to: 150, chord: ["C2", "G2", "C3", "E3"], db: -37, fade: 30, fall: 6 }, { from: 276, to: 404, chord: ["C2", "G2", "C3", "D#3"], db: -36, fade: 20, fall: 8 }, { from: 410, to: 526, chord: ["A1", "E2", "A2", "C3"], db: -37, fade: 20 }, { from: 560, to: 836, chord: ["C2", "G2", "C3", "E3"], db: -36, fade: 20 }],
};
void rect;
