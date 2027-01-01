import { burst, Film, fit, hopBox, hopMove, letter, Move, Outside, Pane, part, Rect, Thing, widthOf } from "../kits/live-frame";
const WHITE = "#FFFFFF", CORAL = "#EE5A45", AUB = "#34142B", MINT = "#5FE0B0", F = "gabarito-black";

// Word starts of the voice, from the waveform.
const T = { yeh: 3, hai: 16, tum: 18, domain: 29, kitna: 64, khush: 77, khai: 84, roz: 110, thode: 121, se: 134, emails: 137, pasand: 148, par: 177, tumne: 184, kya: 194, kiya: 201, poori: 213, list: 226, ek: 238, saath: 248, khila: 254, pet: 297, kharab: 306, seedha: 329, spam: 348, cold: 388, email: 402, ke: 409, liye: 413, alag: 423, domains: 437, paalo: 443, dh1: 467, dh2: 475, bada: 483, karo: 491, main: 510, wale: 521, ko: 531, aaram: 536, karne: 548, do: 557, pehla: 578, reply: 591, khayal: 625, rakhne: 642, kaam: 650, name: 668, free: 701, mein: 709, start: 715, fkaro: 723, paise: 738, tab: 750, jab: 773, jkaam: 775, kare: 783 };

const things: Thing[] = [], outside: Outside[] = [];
/** A letter that falls from the white into a pane: the same form outside and inside. Gone below the floor at `land`. */
const food = (id: string, world: string, x: number, y: number, land: number, w = 200) => {
  const t = { draw: letter(w, w * 0.66, { width: w * 0.045 }), x, y: -40, ink: AUB, ink2: CORAL, at: land - 17, out: land + 1, move: [{ at: land - 17, len: 17, y, curve: "fall" as const }] };
  things.push({ id, world, ...t }); outside.push({ id: `${id}-o`, ...t, out: land - 3 });
};
const hops = (at: number, note: string, db: number) => [{ f: at, s: "pop", note, db: db - 3 }, { f: at + 12, s: "knock", note: "D3", db }, { f: at + 23, s: "knock", note: "D3", db: db - 5 }];
// ---- 1 to 3: the domain is fed, asked, filled ----
const DS = fit("domain", 850, F), A1: Rect = [70, 600, 940, 340], A2: Rect = [70, 440, 940, 600], A3: Rect = [70, 420, 480, 190], BY = 886, BY2 = 986;
things.push({ id: "domain", world: "a", say: "domain", size: DS, x: 540, y: BY, cut: true, out: 222, move: [...hopMove(BY, T.khush - 3, 84), { at: 99, len: 12, y: BY2, curve: "soft" }, ...hopMove(BY2, T.pasand + 1, 44), { at: 176, len: 12, s: 0.47, x: 310, y: 582, curve: "soft" }, { at: 211, len: 9, dy: 620, curve: "fall" }] });
food("f1", "a", 478, 1190, 124); food("f2", "a", 872, 1190, 140);
const domain = things.shift()!;
const PS = 262, L = [568, 898, 1228];
things.push(domain,
  { id: "flood", world: "a", draw: letter(196, 130, { width: 8 }), x: 540, y: -180, at: 250, ink2: CORAL, many: { nx: 8, ny: 18, dx: 172, dy: 112, brick: true, lag: 1.05 }, cut: true, move: [{ at: 250, len: 13, y: 1930, curve: "fall" }] },
  { id: "poori", world: "a", say: "Poori", size: PS, align: "l", x: 90, y: L[0]!, ink: WHITE, at: T.poori - 1, enter: "drop", len: 8, out: 284, leave: "drop" },
  { id: "list", world: "a", say: "list", size: PS, align: "l", x: 90, y: L[1]!, ink: WHITE, at: T.list - 1, enter: "drop", len: 8, out: 285, leave: "drop" },
  { id: "saath", world: "a", say: "ek saath", size: fit("ek saath", 900, F), align: "l", x: 90, y: L[2]! - 60, ink: WHITE, at: T.ek - 1, enter: "drop", len: 8, beats: [T.ek - 1, T.saath - 1], out: 286, leave: "drop" },
);
domain.ink = WHITE;
const FULL: Rect = [40, 60, 1000, 1800];
const panes: Pane[] = [
  { id: "o", box: [70, 200, 940, 1500], view: [489, BY - DS * 0.36, 5.2], world: "a", camera: [{ at: 0, len: 8, pan: 6, curve: "even" }, { at: 5, len: 21, v: [540, A1[1] + A1[3] / 2, 1], curve: "hand" }], shape: [{ at: 5, len: 21, box: A1, curve: "hand" }] },
  { id: "a", from: "o", at: 27, view: [540, 960, 1], hold: "world", shape: [
     ...hopBox(A1, T.khush - 3, 84), { at: 99, len: 12, box: A2, curve: "soft" }, ...hopBox(A2, T.pasand + 1, 44),
    { at: 176, len: 12, box: A3, curve: "soft" },
    { at: 210, len: 8, box: [40, 244, 1000, 396], curve: "soft" }, { at: T.list - 3, len: 8, box: [40, 244, 1000, 726], curve: "soft" }, { at: T.ek - 3, len: 8, box: [40, 244, 1000, 1004], curve: "soft" },
    { at: 250, len: 18, box: FULL, curve: "soft" }, { at: 268, len: 17, box: [14, 18, 1052, 1884], curve: "creep" }],
    push: [{ at: 121, side: "bottom", by: 26, back: 1 }, { at: 137, side: "bottom", by: 26, back: 1 }, { at: 268, side: "left", by: 14, back: 1, len: 3 }, { at: 274, side: "right", by: 14, back: 1, len: 3 }] },
];

// ---- 4: it bursts; what is left lies flat ----
const CRACK = 286, BURST = 295, BIG: Rect = [14, 18, 1052, 1884];
const MS = 148, MX = 110, DOW = widthOf("do", MS, F), MAINW = widthOf("main", MS, F), GAP = widthOf("domain", MS, F) - DOW - MAINW, DW = DOW + GAP + MAINW;
const MB: Rect = [70, 330, DW + 80, 262], MM: Rect = [MX + DOW + GAP - 40, 330, MAINW + 80, 262], ML: Rect = [70, 330, MAINW + 80, 262], MY = MB[1] + 206;
const FL = 90, flatY = 1060, K = 860 / DW, SLEEP = 1226;
const flat = (y: number): Rect => [70, y, 940, FL], base = (y: number) => y + FL - 18;
const TILT = 499;
const wordKeys = (x: number, x2: number): Move[] => [{ at: BURST + 3, len: 11, y: base(flatY), sy: 0.36, sx: K, x: x2, curve: "fall" }, { at: 325, len: 13, y: base(560), curve: "soft" }, { at: 339, len: 13, y: base(1090), curve: "fall" }, { at: 366, len: 14, y: base(SLEEP), curve: "hand" }, { at: TILT, len: 16, y: MY, sy: 1, sx: 1, x, curve: "hand" }];
const mx = MX + DOW + GAP, mx2 = MX + (DOW + GAP) * K, BACK = 566, low = 1226, LY = 188, TX = 74, L1 = MB[1] + 262 + 200;
things.push({ id: "main", world: "m", say: "main", size: MS, align: "l", x: mx2, y: 950, sx: K, sy: 1.2, ink: WHITE, at: BURST, cut: true, move: [...wordKeys(mx, mx2), { at: T.do - 17, len: 14, x: 110, curve: "hand" }, { at: BACK, len: 18, x: 110, y: base(low), sy: 0.36, curve: "hand" }, { at: 654, len: 12, y: base(1930), curve: "fall" }] });
things.push({ id: "do-in", world: "m", say: "do", size: MS, align: "l", x: MX, y: 950, sx: K, sy: 1.2, ink: WHITE, at: BURST, out: TILT, cut: true, move: wordKeys(MX, MX) });
const DOX = TX + widthOf("karne do", MS, F) - DOW;
outside.push({ id: "do", say: "do", size: MS, align: "l", x: MX, y: 950, sx: K, sy: 1.2, ink: AUB, inside: WHITE, at: TILT, out: 574, leave: "drop", cut: true, move: [...wordKeys(MX, MX), { at: T.do - 19, len: 12, x: DOX + 150, curve: "hand" }, { at: T.do - 19, len: 7, y: MB[1] - 20, curve: "soft" }, { at: T.do - 11, len: 10, y: L1 + 2 * LY, curve: "fall" }, { at: T.do - 2, len: 6, x: DOX, curve: "soft" }] });
panes.push(...burst("a", BIG, { at: CRACK, go: BURST }));
outside.push(
  { id: "pet", say: "Pet", size: 250, align: "l", x: 84, y: 640, at: BURST + 6, out: 340, move: [{ at: 322, len: 12, dy: -1500, curve: "fall" }] },
  { id: "kharab", say: "kharab.", size: fit("kharab.", 912, F), align: "l", x: 84, y: 925, at: BURST + 8, out: 340, move: [{ at: 322, len: 12, dy: -1500, curve: "fall" }] },
);
// ---- 5: the dark under it ----
panes.push({ id: "dark", box: [0, 1920, 1080, 0], view: [540, 960, 1], hold: "world", world: "dark", ground: AUB, at: 327, out: 380, shape: [{ at: 328, len: 14, box: [0, 520, 1080, 1400], curve: "hand" }, { at: 366, len: 14, box: [0, 1920, 1080, 0], curve: "hand" }] });
things.push({ id: "spam", world: "dark", say: "spam.", size: fit("spam.", 912, F), align: "l", x: 84, y: 930, ink: WHITE, at: T.spam - 2, enter: "drop", len: 9 });
outside.push({ id: "seedha", say: "Seedha", size: 150, align: "l", x: 84, y: 440, at: T.seedha + 5, enter: "drop", len: 9, out: 374, leave: "drop" });
// ---- the tired one: a pane of its own to the end ----
panes.push({ id: "m", at: BURST, box: [70, 700, 940, 340], view: [540, 960, 1], hold: "world", world: "m", shape: [
  { at: BURST + 3, len: 11, box: flat(flatY), curve: "fall" }, { at: 325, len: 13, box: flat(560), curve: "soft" }, { at: 339, len: 13, box: flat(1090), curve: "fall" }, { at: 366, len: 14, box: flat(SLEEP), curve: "hand" },
  { at: TILT, len: 16, box: MB, curve: "hand" }, { at: T.main + 3, len: 12, box: MM, curve: "soft" }, { at: T.do - 17, len: 14, box: ML, curve: "hand" }, { at: BACK, len: 18, box: [70, low, MM[2], FL], curve: "hand" }, { at: 654, len: 12, box: [70, 1930, MM[2], FL], curve: "fall" }], out: 668,
  push: [{ at: 383, side: "top", by: 12, len: 10, back: 1 }, { at: T.aaram + 2, side: "bottom", by: 18, len: 8, back: 0 }, { at: BACK, side: "bottom", by: -18, len: 8, back: 0 }, { at: 620, side: "top", by: 10, len: 12, back: 1 }] });
outside.push(
  { id: "wale", say: "wale ko", size: MS, align: "l", x: TX, y: L1, at: T.wale - 2, enter: "rise", beats: [T.wale - 2, T.ko - 2], out: 574, leave: "drop" },
  { id: "aaram", say: "aaram", size: MS, align: "l", x: TX, y: L1 + LY, at: T.aaram - 2, enter: "rise", out: 574, leave: "drop" },
  { id: "karne", say: "karne", size: MS, align: "l", x: TX, y: L1 + 2 * LY, at: T.karne - 4, enter: "rise", out: 574, leave: "drop" },
);

// ---- 6: three small ones, each a domain of its own, fed a little ----
const FOOT = 690, W3 = 292, TALL = [112, 190, 290, 400], UP = 1170, MINI = fit("domain", 256, F), LAB = FOOT - 30;
const col = (i: number, n: number, up = 0): Rect => [70 + i * 324, FOOT - TALL[n]! - up, W3, TALL[n]!];
const fed = [[T.dh1 - 1, T.bada - 1], [T.dh1 + 4, T.bada + 4], [T.dh1 + 9, T.bada + 9]];
const E1: Rect = [70, 300, 940, 470], NS = fit("Mailinfra", 860, F), NAMEY = E1[1] + E1[3] - 46, JOIN = 656, HB = T.reply + 1;
const ROW: Rect = [70, FOOT - TALL[0]!, 940, TALL[0]!], UPS = 379, S1 = T.alag - 1, S2 = T.domains - 1;
panes.push(
  { id: "row", at: UPS, box: [70, SLEEP, 940, FL], view: [540, 960, 1], hold: "world", world: "s", shape: [{ at: UPS, len: 16, box: ROW, curve: "glide" }] },
  { id: "rest", from: "row", at: S1, hold: "world", box: [ROW[0] + 308, ROW[1], 632, ROW[3]], shape: [{ at: S1, len: 9, box: [394, ROW[1], 616, ROW[3]], curve: "soft" }] },
);
for (let i = 0; i < 3; i++) {
  const born = [S1, S2, S2][i]!, wordAt = [UPS, S2, T.paalo][i]!, [g1, g2] = fed[i] as [number, number], top = col(i, 3), cx = 216 + i * 324, p3 = part(E1, i, 3, "columns");
  panes.push({ id: `s${i}`, at: born, out: JOIN + 18, from: i ? "rest" : "row", box: i ? [394 + (i - 1) * 308, ROW[1], 308, ROW[3]] : [70, ROW[1], 308, ROW[3]], view: [540, 960, 1], hold: "world", world: "s", shape: [
    { at: born, len: 9, box: col(i, 0), curve: "soft" }, { at: g1, len: 8, box: col(i, 1), curve: "soft" }, { at: g2, len: 8, box: col(i, 2), curve: "soft" }, { at: TILT, len: 16, box: col(i, 2, UP), curve: "hand" },
    { at: BACK, len: 18, box: top, curve: "hand" }, ...(i === 1 ? hopBox(top, HB, 50) : []), { at: JOIN, len: 18, box: i < 2 ? [p3[0], p3[1], p3[2] + 1, p3[3]] : p3, curve: "hand" }] });
  things.push({ id: `d${i}`, world: "s", say: "domain", size: MINI, x: cx, y: i ? LAB : SLEEP + FL - 30, ink: WHITE, at: wordAt, enter: i ? "rise" : "cut", len: 9, out: JOIN + 7, leave: "drop", cut: true, move: [{ at: UPS, len: 16, y: LAB, curve: "glide" }, { at: TILT, len: 16, dy: -UP, curve: "hand" }, { at: BACK, len: 18, y: LAB, curve: "hand" }, ...(i === 1 ? hopMove(LAB, HB, 50) : [])] });
  // the edge takes the letter: it goes in behind the frame, and the frame grows
  for (const [k, g] of [g1, g2].entries()) outside.push({ id: `g${i}${k}`, draw: letter(110, 73, { width: 5 }), ink2: CORAL, x: cx, y: -20, at: g - 12, out: g + 3, move: [{ at: g - 12, len: 14, y: FOOT - TALL[k]! + 110, curve: "fall" }] });
}
outside.push(
  { id: "cold", say: "Cold email ke liye", size: fit("Cold email ke liye", 932, F), align: "l", x: 74, y: 806, at: T.cold - 2, enter: "rise", beats: [T.cold - 2, T.email - 2, T.ke - 1, T.liye - 1], out: 464, leave: "rise" },
  { id: "alag", say: "alag", size: 250, align: "l", x: 74, y: 1086, at: T.alag - 2, enter: "rise", out: 464, leave: "rise" },
  { id: "dheere", say: "Dheere dheere", size: 92, align: "l", x: 74, y: 836, at: T.dh1 - 2, enter: "rise", beats: [T.dh1 - 2, T.dh2 - 2], out: 512, move: [{ at: TILT, len: 16, dy: -UP, curve: "hand" }] },
  { id: "bada", say: "bada karo", size: fit("bada karo", 932, F), align: "l", x: 74, y: 1050, s: 0.4, at: T.bada - 2, out: 513, move: [{ at: T.bada - 2, len: 18, s: 1, curve: "soft" }, { at: TILT, len: 16, dy: -UP, curve: "hand" }] },
);
// ---- 7: the first reply comes up out of the middle one ----
const M0 = 292, MXc = 70 + 40 + M0 * 0.3, top3 = FOOT - TALL[3]!, LAST = 790;
outside.push({ id: "reply", draw: letter(M0, M0 * 0.66, { width: 12 }), ink: MINT, ink2: AUB, x: 540, y: top3 + 210, at: HB, move: [{ at: HB, len: 7, y: top3 - 54, curve: "soft" }, { at: HB + 7, len: 8, y: top3, curve: "fall" }, { at: JOIN, len: 18, x: MXc, y: E1[1], s: 0.6, curve: "hand" }, ...hopMove(E1[1], LAST, 84, 1)] });
outside.push(
  { id: "pehla", say: "Pehla", size: 84, align: "l", x: 74, y: 812, at: T.pehla - 2, enter: "rise", out: 622, leave: "drop" },
  { id: "replyw", say: "reply", size: fit("reply", 900, F), align: "l", x: 74, y: 1106, at: T.reply - 3, enter: "rise", out: 622, leave: "drop" },
  { id: "khayal", say: "Khayal rakhne\nka kaam?", size: 98, leading: 1.5, align: "l", x: 74, y: 836, at: T.khayal - 2, enter: "rise", beats: [T.khayal - 2, T.rakhne - 9, T.kaam - 11, T.kaam - 8], out: 661, leave: "drop" },
);
// ---- 8: the three are one, and it is happy like the first one ----
const name = { say: "Mailinfra", size: NS, align: "l" as const, x: 110, y: NAMEY, ink: AUB, at: JOIN + 5, enter: "rise" as const, len: 13 };
things.push({ id: "name-s", world: "s", ...name, cut: true }, { id: "name", world: "end", ...name, move: hopMove(NAMEY, LAST, 84, 1) });
panes.push({ id: "end", at: JOIN + 18, box: E1, view: [540, 960, 1], hold: "world", world: "end", shape: hopBox(E1, LAST, 84, 1) });
const OFFER = fit("Free mein start karo.", 932, F);
outside.push(
  { id: "free", say: "Free mein start karo.", size: OFFER, align: "l", x: 74, y: 880, at: T.free - 2, enter: "rise", beats: [T.free - 2, T.mein - 1, T.start - 2, T.fkaro - 2] },
  { id: "paise", say: "Paise tab,\njab kaam kare.", size: OFFER, leading: 1.55, align: "l", x: 74, y: 985, at: T.paise - 2, enter: "rise", beats: [T.paise - 2, T.tab - 4, 755, 759, 763] },
  { id: "addr", say: "mailinfra.co", size: 104, align: "l", x: 74, y: 1272, at: T.start + 1, enter: "rise" },
  { id: "yeh", say: "Yeh hai tumhara", size: fit("Yeh hai tumhara", 900, F), align: "l", x: 74, y: 540, at: 1, enter: "rise", beats: [1, 14, 17], out: 62, leave: "rise" },
  { id: "khush", say: "Kitna khush hai.", size: fit("Kitna khush hai.", 900, F), align: "l", x: 74, y: 1096, at: T.kitna - 2, enter: "rise", beats: [T.kitna - 2, T.khush - 2, T.khai - 1], out: 106, leave: "drop" },
  { id: "roz", say: "Roz thode se emails.", size: fit("Roz thode se emails.", 930, F), align: "l", x: 74, y: 1200, at: T.roz - 2, enter: "rise", beats: [T.roz - 2, T.thode - 2, T.se - 2, T.emails - 1], out: 174, leave: "drop" },
  { id: "par", say: "Par tumne\nkya kiya?", size: fit("kya kiya?", 820, F), align: "l", x: 84, y: 850, leading: 1.4, at: T.par - 2, enter: "rise", beats: [T.par - 2, T.tumne - 2, T.kya - 2, T.kiya - 2], out: 219, leave: "drop", cut: true },
);

// back to front: the dark, the tired one over it, the pieces that fly over both
const back = ["dark", "row", "m"];
panes.sort((a, b) => (back.indexOf(b.id) >= 0 ? 1 : 0) - (back.indexOf(a.id) >= 0 ? 1 : 0) || back.indexOf(a.id) - back.indexOf(b.id));

export const film: Film = {
  id: "303-hinglish-live-frame", frames: 840, look: { outside: WHITE, inside: CORAL, ink: AUB, face: F },
  things, panes, outside, rest_from: 764,
  bed: [{ from: 0, to: 208, chord: ["D3", "A3", "F#4"], db: -36, fade: 12, fall: 10 }, { from: 214, to: 285, chord: ["D2", "A2", "G#3"], db: -33, fade: 40, fall: 2 }, { from: 332, to: 372, chord: ["D2", "F2"], db: -34, fade: 10, fall: 10 }, { from: 392, to: 560, chord: ["D3", "A3", "E4"], db: -37, fade: 20, fall: 24 }, { from: 590, to: 840, chord: ["D3", "A3", "F#4"], db: -35, fade: 20, fall: 30 }],
  sounds: [
    { f: 0, s: "hit", note: "D2", db: -25 }, { f: 16, s: "air", len: 20, db: -31 }, { f: 27, s: "knock", note: "D3", db: -25 },
    ...hops(T.khush - 3, "D4", -25), { f: 109, s: "knock", note: "A2", db: -29 },
    { f: 121, s: "knock", note: "D3", db: -23 }, { f: 127, s: "pop", note: "A3", db: -27 }, { f: 137, s: "knock", note: "D3", db: -23 }, { f: 143, s: "pop", note: "B3", db: -27 }, ...hops(T.pasand + 1, "F#4", -28),
    { f: 178, s: "yank", note: "D3", len: 8, db: -29 }, { f: 186, s: "tick", note: "A3", db: -30 },
    { f: 214, s: "hit", note: "D2", db: -22 }, { f: 227, s: "hit", note: "D2", db: -21 }, { f: 239, s: "hit", note: "D2", db: -20 }, ...[258, 261, 264, 266, 268, 270, 272, 274, 276, 278].map((f, i) => ({ f, s: "pat", note: "D3", db: -27 + i * 0.3, pan: i % 2 ? 0.3 : -0.3 })),
    { f: 262, s: "creak", note: "A3", len: 22, db: -24 }, { f: CRACK, s: "slam", note: "D3", db: -21 }, { f: BURST, s: "tear", len: 10, db: -24 }, { f: BURST, s: "hit", note: "D1", db: -15 }, { f: 309, s: "land", note: "D3", db: -20 }, { f: 309, s: "thud", note: "D2", db: -21 },
    { f: 337, s: "air", len: 16, db: -30 }, { f: 352, s: "deep", note: "D2", db: -19 }, { f: 373, s: "air", len: 14, db: -33 }, { f: 380, s: "knock", note: "D2", db: -25 }, { f: UPS + 4, s: "stretch", note: "D3", to: "A3", len: 14, db: -29 },
    ...[T.alag - 2, T.domains - 2, T.paalo - 1].map((f, i) => ({ f: f + 1, s: "pluck", note: ["D4", "F#4", "A4"][i]!, db: -27, pan: (i - 1) * 0.4 })), ...fed.flatMap(([a, b], i) => [{ f: a!, s: "pop", note: ["D4", "F#4", "A4"][i]!, db: -27, pan: (i - 1) * 0.4 }, { f: b!, s: "pop", note: ["A4", "B4", "D5"][i]!, db: -26, pan: (i - 1) * 0.4 }]),
    { f: 507, s: "air", len: 16, db: -32 }, { f: T.main + 6, s: "knock", note: "D3", db: -24 }, { f: T.do - 18, s: "pop", note: "D4", db: -26 }, { f: T.do - 1, s: "knock", note: "D3", db: -24 }, { f: T.do + 2, s: "knock", note: "A3", db: -21 }, { f: 575, s: "air", len: 16, db: -33 }, { f: 583, s: "knock", note: "D2", db: -28 },
    { f: HB, s: "pop", note: "D5", db: -24 }, { f: HB + 15, s: "pling", note: "D5", db: -22 }, { f: HB + 15, s: "pluck", note: "F#4", db: -28 },
    { f: JOIN + 15, s: "knock", note: "D3", db: -21 }, { f: JOIN + 15, s: "hit", note: "D2", db: -25 }, { f: T.start + 2, s: "pluck", note: "A3", db: -32 }, { f: LAST, s: "pop", note: "D4", db: -26 }, { f: LAST + 12, s: "knock", note: "D3", db: -22 }, { f: LAST + 12, s: "pling", note: "D5", db: -24 },
  ],
};
