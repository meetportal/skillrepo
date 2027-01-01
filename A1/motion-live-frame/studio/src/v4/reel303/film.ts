import { Film, fit, letter, Move, Outside, Pane, part, Rect, Shape, Thing, widthOf } from "../kits/live-frame";
const WHITE = "#FFFFFF", CORAL = "#EE5A45", AUB = "#34142B", MINT = "#5FE0B0", F = "gabarito-black";

// Word starts of the voice, from the waveform.
const T = { yeh: 3, hai: 16, tum: 18, domain: 29, kitna: 64, khush: 77, khai: 84, roz: 110, thode: 121, se: 134, emails: 137, pasand: 148, par: 177, tumne: 184, kya: 194, kiya: 201, poori: 213, list: 226, ek: 238, saath: 248, khila: 254, pet: 297, kharab: 306, seedha: 329, spam: 348, cold: 388, email: 402, ke: 409, liye: 413, alag: 423, domains: 437, paalo: 443, dh1: 467, dh2: 475, bada: 483, karo: 491, main: 510, wale: 521, ko: 531, aaram: 536, karne: 548, do: 557, pehla: 578, reply: 591, khayal: 625, rakhne: 642, kaam: 650, name: 668, free: 701, mein: 709, start: 715, fkaro: 723, paise: 738, tab: 750, jab: 773, jkaam: 775, kare: 783 };

const things: Thing[] = [], outside: Outside[] = [];
/** A letter that falls from the white into a pane: the same form outside and inside. Lands at `land`, is swallowed `rest` frames later. */
const food = (id: string, world: string, x: number, y: number, land: number, o: { w?: number; rest?: number; ink?: string; down?: number; from?: number } = {}) => {
  const w = o.w ?? 200, len = 13, move: Move[] = [{ at: land - len, len, y, curve: "fall" }];
  if (o.rest !== undefined) move.push({ at: land + o.rest, len: 9, dy: o.down ?? 420, curve: "fall" });
  const t = { draw: letter(w, w * 0.66, { width: w * 0.045 }), x, y: o.from ?? -40, ink: o.ink ?? AUB, ink2: CORAL, at: land - len, out: o.rest !== undefined ? land + o.rest + 9 : undefined, move };
  things.push({ id, world, ...t }); outside.push({ id: `${id}-o`, ...t, out: land + 1 });
};
/** Two small hops of a happy frame: the same keys for the box and for what stands in it. */
const HOPS = (at: number, h: number): [number, number, number, "soft" | "fall"][] => [[at, 6, -h, "soft"], [at + 6, 6, 0, "fall"], [at + 13, 5, -h * 0.45, "soft"], [at + 18, 5, 0, "fall"]];
const hopBox = (b: Rect, at: number, h: number): Shape[] => HOPS(at, h).map(([a, len, d, curve]) => ({ at: a, len, box: [b[0], b[1] + d, b[2], b[3]], curve }));
const hopMove = (y: number, at: number, h: number): Move[] => HOPS(at, h).map(([a, len, d, curve]) => ({ at: a, len, y: y + d, curve }));

const hops = (at: number, note: string, db: number) => [{ f: at, s: "pop", note, db: db - 3 }, { f: at + 12, s: "knock", note: "D3", db }, { f: at + 23, s: "knock", note: "D3", db: db - 5 }];
// ---- 1 to 3: the domain is fed, asked, filled ----
const DS = fit("domain", 850, F), A1: Rect = [70, 600, 940, 340], A2: Rect = [70, 440, 940, 600], A3: Rect = [300, 420, 480, 190], BY = 886, BY2 = 986;
things.push({ id: "domain", world: "a", say: "domain", size: DS, x: 540, y: BY, cut: true, out: 222, move: [...hopMove(BY, T.khush - 3, 84), { at: 99, len: 12, y: BY2, curve: "soft" }, ...hopMove(BY2, T.pasand + 1, 44), { at: 176, len: 12, s: 0.47, y: 582, curve: "soft" }, { at: 211, len: 9, dy: 620, curve: "fall" }] });
food("f1", "a", 330, 800, 121, { rest: 3 }); food("f2", "a", 700, 800, 137, { rest: 3 });
const domain = things.shift()!;
const PS = 262, L = [520, 850, 1180];
things.push(domain,
  { id: "flood", world: "a", draw: letter(196, 130, { width: 8 }), x: 540, y: -180, at: 246, ink2: CORAL, many: { nx: 8, ny: 18, dx: 172, dy: 112, brick: true, lag: 1.05 }, cut: true, move: [{ at: 246, len: 13, y: 1930, curve: "fall" }] },
  { id: "poori", world: "a", say: "Poori", size: PS, align: "l", x: 90, y: L[0]!, ink: WHITE, at: T.poori - 1, enter: "drop", len: 8 },
  { id: "list", world: "a", say: "list", size: PS, align: "l", x: 90, y: L[1]!, ink: WHITE, at: T.list - 1, enter: "drop", len: 8 },
  { id: "saath", world: "a", say: "ek saath", size: fit("ek saath", 900, F), align: "l", x: 90, y: L[2]! - 60, ink: WHITE, at: T.ek - 1, enter: "drop", len: 8, beats: [T.ek - 1, T.saath - 1] },
);
domain.ink = WHITE;
const FULL: Rect = [40, 60, 1000, 1800];
const panes: Pane[] = [
  { id: "a", box: [420, 600, 240, 340], view: [540, 960, 1], hold: "world", world: "a", shape: [
    { at: 2, len: 26, box: A1, curve: "hand" }, ...hopBox(A1, T.khush - 3, 84), { at: 99, len: 12, box: A2, curve: "soft" }, ...hopBox(A2, T.pasand + 1, 44),
    { at: 176, len: 12, box: A3, curve: "soft" },
    { at: 210, len: 8, box: [40, 196, 1000, 396], curve: "soft" }, { at: T.list - 3, len: 8, box: [40, 196, 1000, 726], curve: "soft" }, { at: T.ek - 3, len: 8, box: [40, 196, 1000, 1004], curve: "soft" },
    { at: 250, len: 18, box: FULL, curve: "soft" }, { at: 268, len: 17, box: [14, 18, 1052, 1884], curve: "creep" }],
    push: [{ at: 121, side: "bottom", by: 26, back: 1 }, { at: 137, side: "bottom", by: 26, back: 1 }, { at: 268, side: "left", by: 14, back: 1, len: 3 }, { at: 274, side: "right", by: 14, back: 1, len: 3 }] },
];

// ---- 4: it bursts; what is left lies flat ----
const CRACK = 286, BURST = 295, BIG: Rect = [14, 18, 1052, 1884];
const MS = 160, MX = 110, DOW = widthOf("do", MS, F), MAINW = widthOf("main", MS, F), GAP = widthOf("domain", MS, F) - DOW - MAINW, DW = DOW + GAP + MAINW;
const MB: Rect = [70, 330, DW + 80, 262], MM: Rect = [MX + DOW + GAP - 40, 330, MAINW + 80, 262], MY = MB[1] + 206;
const FL = 90, flatY = 1196, K = 860 / DW, SLEEP = 1500;
const flat = (y: number): Rect => [70, y, 940, FL], base = (y: number) => y + FL - 18;
const TILT = 499;
const wordKeys = (x: number, x2: number): Move[] => [{ at: BURST + 3, len: 11, y: base(flatY), sy: 0.36, sx: K, x: x2, curve: "fall" }, { at: 327, len: 7, y: base(flatY) - 60, curve: "soft" }, { at: 338, len: 14, y: base(1640), curve: "fall" }, { at: 366, len: 14, y: base(SLEEP), curve: "hand" }, { at: TILT, len: 16, y: MY, sy: 1, sx: 1, x, curve: "hand" }];
const mx = MX + DOW + GAP, mx2 = MX + (DOW + GAP) * K, BACK = 566, low = SLEEP + 20, LY = 205, L1 = MB[1] + 262 + 186;
things.push({ id: "main", world: "m", say: "main", size: MS, align: "l", x: mx2, y: 950, sx: K, sy: 1.2, ink: WHITE, at: BURST, cut: true, move: [...wordKeys(mx, mx2), { at: BACK, len: 18, x: 110, y: base(low), sy: 0.36, curve: "hand" }] });
outside.push({ id: "do", say: "do", size: MS, align: "l", x: MX, y: 950, sx: K, sy: 1.2, ink: AUB, inside: WHITE, at: BURST, out: 574, leave: "drop", cut: true, move: [...wordKeys(MX, MX), { at: T.do - 19, len: 15, x: MX + widthOf("karne do", MS, F) - DOW, curve: "hand" }, { at: T.do - 19, len: 7, y: MB[1] - 24, curve: "soft" }, { at: T.do - 11, len: 11, y: L1 + 2 * LY, curve: "fall" }] });
const cols = 3, rows = 4;
for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
  const b = part(part(BIG, c, cols, "columns"), r, rows, "rows"), dx = b[0] + b[2] / 2 - 540, dy = b[1] + b[3] / 2 - 960;
  panes.push({ id: `p${c}${r}`, from: "a", at: CRACK, hold: "pane", box: b, shape: [
    { at: CRACK, len: 4, curve: "soft", box: [b[0] + (c - 1) * 12, b[1] + (r - 1.5) * 12, b[2], b[3]] },
    { at: BURST, len: 15, curve: "even", box: [b[0] + (dx || (r % 2 ? 150 : -110)) * 3.1, b[1] + dy * 3 + Math.sign(dy) * (Math.abs(dy) < 300 ? 900 : 0), b[2], b[3]] }], out: BURST + 15 });
}
outside.push(
  { id: "pet", say: "Pet", size: 250, align: "l", x: 84, y: 640, at: BURST, out: 340, move: [{ at: 326, len: 14, dy: -1500, curve: "fall" }] },
  { id: "kharab", say: "kharab.", size: fit("kharab.", 912, F), align: "l", x: 84, y: 1010, at: BURST + 1, out: 340, move: [{ at: 326, len: 14, dy: -1500, curve: "fall" }] },
);
// ---- 5: the dark under it ----
panes.push({ id: "dark", box: [0, 1920, 1080, 0], view: [540, 960, 1], hold: "world", world: "dark", ground: AUB, at: 327, out: 380, shape: [{ at: 328, len: 14, box: [0, 640, 1080, 1280], curve: "hand" }, { at: 366, len: 14, box: [0, 1920, 1080, 0], curve: "hand" }] });
things.push({ id: "spam", world: "dark", say: "spam.", size: fit("spam.", 912, F), align: "l", x: 84, y: 1150, ink: WHITE, at: T.spam - 2, enter: "drop", len: 9 });
outside.push({ id: "seedha", say: "Seedha", size: 150, align: "l", x: 84, y: 540, at: T.seedha + 3, enter: "drop", len: 9, out: 374, leave: "drop" });
// ---- the tired one: a pane of its own to the end ----
panes.push({ id: "m", at: BURST, box: [70, 710, 940, 380], view: [540, 960, 1], hold: "world", world: "m", shape: [
  { at: BURST + 3, len: 11, box: flat(flatY), curve: "fall" }, { at: 327, len: 7, box: flat(flatY - 60), curve: "soft" }, { at: 338, len: 14, box: flat(1640), curve: "fall" }, { at: 366, len: 14, box: flat(SLEEP), curve: "hand" },
  { at: TILT, len: 16, box: MB, curve: "hand" }, { at: T.main + 3, len: 12, box: MM, curve: "soft" }, { at: BACK, len: 18, box: [70, low, MM[2], FL], curve: "hand" }],
  push: [{ at: 383, side: "top", by: 12, len: 10, back: 1 }, { at: T.aaram + 2, side: "bottom", by: 18, len: 8, back: 0 }, { at: BACK, side: "bottom", by: -18, len: 8, back: 0 }, { at: 700, side: "top", by: 10, len: 12, back: 1 }, { at: 786, side: "top", by: 10, len: 12, back: 1 }] });
outside.push(
  { id: "wale", say: "wale ko", size: MS, align: "l", x: MX, y: L1, at: T.wale - 2, enter: "rise", beats: [T.wale - 2, T.ko - 2], out: 574, leave: "drop" },
  { id: "aaram", say: "aaram", size: MS, align: "l", x: MX, y: L1 + LY, at: T.aaram - 2, enter: "rise", out: 574, leave: "drop" },
  { id: "karne", say: "karne", size: MS, align: "l", x: MX, y: L1 + 2 * LY, at: T.karne - 2, enter: "rise", out: 574, leave: "drop" },
);

// ---- 6: three small ones, fed a little ----
const FOOT = 1180, SIZE = [150, 190, 240, 292], UP = 1170, sq = (i: number, n: number, up = 0): Rect => { const s = SIZE[n]!, cx = 216 + i * 324; return [cx - s / 2, FOOT - s - up, s, s]; };
const fed = [[T.dh1 - 1, T.bada - 1], [T.dh1 + 4, T.bada + 4], [T.dh1 + 9, T.bada + 9]];
const E1: Rect = [70, 330, 940, 550], NS = fit("Mailinfra", 860, F), NAMEY = E1[1] + E1[3] - 44, JOIN = 656, Z = 2.8, EYE = [0.2, 0.49, 0.75];
// Each of the three looks at its third of one and the same word, too close to read it. When they meet, it is the name.
for (let i = 0; i < 3; i++) {
  const born = [T.alag, T.domains - 2, T.paalo][i]!, [g1, g2] = fed[i] as [number, number], s3 = sq(i, 3), rb = T.reply + 1 + [7, 0, 7][i]!, cx = 216 + i * 324, p3 = part(E1, i, 3, "columns"), mid = p3[0] + p3[2] / 2, look = p3[0] + p3[2] * EYE[i]!;
  panes.push({ id: `s${i}`, at: born, out: JOIN + 18, box: [cx - 75, FOOT - 1, 150, 1], view: [look, NAMEY - NS * 0.42, Z], world: "end", shape: [
    { at: born, len: 10, box: sq(i, 0), curve: "soft" }, { at: g1, len: 8, box: sq(i, 1), curve: "soft" }, { at: g2, len: 8, box: sq(i, 2), curve: "soft" }, { at: TILT, len: 16, box: sq(i, 2, UP), curve: "hand" },
    { at: BACK, len: 18, box: s3, curve: "hand" }, ...hopBox(s3, rb, 46), { at: JOIN, len: 18, box: p3, curve: "hand" }], camera: [{ at: JOIN, len: 18, v: [mid, E1[1] + E1[3] / 2, 1], curve: "hand" }] });
  for (const [k, g] of [g1, g2].entries()) {
    const w = 96 + k * 16, d = { draw: letter(w, w * 0.66, { width: 4.5 }), ink: AUB, ink2: CORAL };
    outside.push({ id: `g${i}${k}-o`, ...d, x: cx, y: -40, at: g - 12, out: g + 1, move: [{ at: g - 12, len: 12, y: FOOT - SIZE[k]! + w * 0.5, curve: "fall" }] });
    things.push({ id: `g${i}${k}`, ...d, world: "end", only: [`s${i}`], s: 1 / Z, x: look, y: NAMEY - NS * 0.42 - (SIZE[k]! / 2 - w * 0.5) / Z, at: g, out: g + 8, move: [{ at: g - 1, len: 6, dy: 340 / Z, curve: "even" }] });
  }
}
outside.push(
  { id: "cold", say: "Cold email ke liye", size: fit("Cold email ke liye", 900, F), align: "l", x: 84, y: 400, at: T.cold - 2, enter: "rise", beats: [T.cold - 2, T.email - 2, T.ke - 1, T.liye - 1], out: 464, leave: "rise" },
  { id: "alag", say: "alag", size: 250, align: "l", x: 84, y: 694, at: T.alag - 2, enter: "rise", out: 464, leave: "rise" },
  { id: "domains", say: "domains", size: 104, align: "l", x: 84, y: 880, at: T.domains - 2, enter: "rise", out: 466, leave: "rise" },
  { id: "dheere", say: "Dheere dheere", size: 92, align: "l", x: 84, y: 420, at: T.dh1 - 2, enter: "rise", beats: [T.dh1 - 2, T.dh2 - 2], out: 508, move: [{ at: TILT, len: 16, dy: -UP, curve: "hand" }] },
  { id: "bada", say: "bada karo", size: fit("bada karo", 912, F), align: "l", x: 84, y: 670, s: 0.4, at: T.bada - 2, out: 510, move: [{ at: T.bada - 2, len: 18, s: 1, curve: "soft" }, { at: TILT, len: 16, dy: -UP, curve: "hand" }] },
);
// ---- 7: the first reply comes up out of the middle one ----
const M0 = 150, MXc = 110 + widthOf("M", NS, F) / 2, top3 = FOOT - SIZE[3]!, HB = T.reply + 1;
const answer = { draw: letter(M0, M0 * 0.66, { width: 7 }), ink: MINT, ink2: AUB };
outside.push({ id: "reply", ...answer, x: 540, y: top3 + 140, at: HB, move: [{ at: HB, len: 7, y: top3 - 60, curve: "soft" }, { at: HB + 7, len: 8, y: top3, curve: "fall" }, { at: JOIN, len: 18, x: MXc, y: E1[1], curve: "hand" }, { at: 787, len: 8, y: NAMEY - NS, curve: "fall" }] });
outside.push(
  { id: "pehla", say: "Pehla", size: 92, align: "l", x: 84, y: 420, at: T.pehla - 2, enter: "rise", out: 622, leave: "rise" },
  { id: "replyw", say: "reply", size: 250, align: "l", x: 84, y: 654, at: T.reply - 3, enter: "rise", out: 622, leave: "rise" },
  { id: "khayal", say: "Khayal rakhne\nka kaam?", size: 92, leading: 1.5, align: "l", x: 84, y: 420, at: T.khayal - 2, enter: "rise", beats: [T.khayal - 2, T.rakhne - 9, T.kaam - 11, T.kaam - 8], out: 666, leave: "rise" },
);
// ---- 8: the three are one ----
panes.push({ id: "end", at: JOIN + 18, box: E1, view: [540, 960, 1], hold: "world", world: "end", push: [{ at: 795, side: "bottom", by: 24, back: 1 }] });
things.push({ id: "name", world: "end", say: "Mailinfra", size: NS, align: "l", x: 110, y: NAMEY, ink: AUB, cut: true }, { id: "answer", world: "end", ...answer, x: MXc, y: E1[1], at: 780, move: [{ at: 787, len: 8, y: NAMEY - NS, curve: "fall" }] });
outside.push(
  { id: "free", say: "Free mein start karo.", size: fit("Free mein start karo.", 932, F), align: "l", x: 74, y: 1012, at: T.free - 2, enter: "rise", beats: [T.free - 2, T.mein - 1, T.start - 2, T.fkaro - 2] },
  { id: "paise", say: "Paise tab, jab kaam kare.", size: fit("Paise tab, jab kaam kare.", 932, F), align: "l", x: 74, y: 1134, at: T.paise - 2, enter: "rise", beats: [T.paise - 2, T.tab - 2, T.jab - 2, T.jkaam, T.kare - 2] },
  { id: "addr", say: "mailinfra.co", size: 92, align: "l", x: 74, y: 1276, at: T.start + 1, enter: "rise" },
  { id: "yeh", say: "Yeh hai tumhara", size: 92, align: "l", x: 74, y: 540, at: 1, enter: "rise", beats: [1, 13, 17], out: 62, leave: "rise" },
  { id: "khush", say: "Kitna khush hai.", size: 92, align: "l", x: 74, y: 1096, at: T.kitna - 2, enter: "rise", beats: [T.kitna - 2, T.khush - 2, T.khai - 1], out: 106, leave: "drop" },
  { id: "roz", say: "Roz thode se emails.", size: fit("Roz thode se emails.", 930, F), align: "l", x: 74, y: 1200, at: T.roz - 2, enter: "rise", beats: [T.roz - 2, T.thode - 2, T.se - 2, T.emails - 1], out: 174, leave: "drop" },
  { id: "par", say: "Par tumne\nkya kiya?", size: fit("kya kiya?", 820, F), align: "l", x: 84, y: 850, leading: 1.4, at: T.par - 2, enter: "rise", beats: [T.par - 2, T.tumne - 2, T.kya - 2, T.kiya - 2], out: 216, cut: true },
);

export const film: Film = {
  id: "303-hinglish-live-frame", frames: 832, look: { outside: WHITE, inside: CORAL, ink: AUB, face: F },
  things, panes, outside, rest_from: 785,
  bed: [{ from: 0, to: 208, chord: ["D3", "A3", "F#4"], db: -36, fade: 12, fall: 10 }, { from: 214, to: 285, chord: ["D2", "A2", "G#3"], db: -33, fade: 40, fall: 2 }, { from: 332, to: 372, chord: ["D2", "F2"], db: -34, fade: 10, fall: 10 }, { from: 392, to: 560, chord: ["D3", "A3", "E4"], db: -37, fade: 20, fall: 24 }, { from: 590, to: 832, chord: ["D3", "A3", "F#4"], db: -35, fade: 20, fall: 30 }],
  sounds: [
    { f: 4, s: "drag", len: 20, db: -34 }, { f: 27, s: "knock", note: "D3", db: -25 },
    ...hops(T.khush - 3, "D4", -25), { f: 109, s: "knock", note: "A2", db: -29 },
    { f: 121, s: "knock", note: "D3", db: -23 }, { f: 125, s: "pop", note: "A3", db: -27 }, { f: 137, s: "knock", note: "D3", db: -23 }, { f: 141, s: "pop", note: "B3", db: -27 }, ...hops(T.pasand + 1, "F#4", -28),
    { f: 178, s: "yank", note: "D3", len: 8, db: -29 }, { f: 186, s: "tick", note: "A3", db: -30 },
    { f: 214, s: "hit", note: "D2", db: -22 }, { f: 227, s: "hit", note: "D2", db: -21 }, { f: 239, s: "hit", note: "D2", db: -20 }, ...[258, 261, 264, 266, 268, 270, 272, 274, 276, 278].map((f, i) => ({ f, s: "pat", note: "D3", db: -27 + i * 0.3, pan: i % 2 ? 0.3 : -0.3 })),
    { f: 262, s: "creak", note: "A3", len: 22, db: -24 }, { f: CRACK, s: "slam", note: "D3", db: -21 }, { f: BURST, s: "tear", len: 10, db: -24 }, { f: BURST, s: "hit", note: "D1", db: -15 }, { f: 309, s: "land", note: "D3", db: -20 }, { f: 309, s: "thud", note: "D2", db: -21 },
    { f: 337, s: "air", len: 16, db: -30 }, { f: 352, s: "deep", note: "D2", db: -19 }, { f: 373, s: "air", len: 14, db: -33 }, { f: 380, s: "knock", note: "D2", db: -25 }, { f: 384, s: "creak", note: "D3", len: 24, db: -33 },
    ...[T.alag, T.domains - 2, T.paalo].map((f, i) => ({ f: f + 2, s: "pluck", note: ["D4", "F#4", "A4"][i]!, db: -27, pan: (i - 1) * 0.4 })), ...fed.flatMap(([a, b], i) => [{ f: a!, s: "pop", note: ["D4", "F#4", "A4"][i]!, db: -27, pan: (i - 1) * 0.4 }, { f: b!, s: "pop", note: ["A4", "B4", "D5"][i]!, db: -26, pan: (i - 1) * 0.4 }]),
    { f: 507, s: "air", len: 16, db: -32 }, { f: T.main + 6, s: "knock", note: "D3", db: -24 }, { f: T.do - 18, s: "pop", note: "D4", db: -26 }, { f: T.do, s: "knock", note: "A3", db: -21 }, { f: 575, s: "air", len: 16, db: -33 }, { f: 583, s: "knock", note: "D2", db: -28 },
    { f: HB, s: "pop", note: "D5", db: -24 }, { f: HB + 15, s: "pling", note: "D5", db: -22 }, { f: HB + 19, s: "pluck", note: "A4", db: -28, pan: -0.4 }, { f: HB + 19, s: "pluck", note: "F#4", db: -28, pan: 0.4 },
    { f: JOIN + 15, s: "knock", note: "D3", db: -21 }, { f: JOIN + 15, s: "hit", note: "D2", db: -25 }, { f: T.start + 2, s: "pluck", note: "A3", db: -32 }, { f: 795, s: "knock", note: "D3", db: -22 }, { f: 795, s: "pling", note: "D5", db: -22 }, { f: 800, s: "pop", note: "A3", db: -26 },
  ],
};
