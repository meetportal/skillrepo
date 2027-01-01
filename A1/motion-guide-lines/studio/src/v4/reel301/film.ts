// Nishana: one turquoise marble, the best one. It lies in the a of kanche, is caught in the a of spam, and comes home in the a of the name.
import { angleOf, disc, dist, Film, fit, Item, P, polar, rails, ring, scaffold, solids, tangents, word } from "../kits/guide-lines";

// word starts, from the waveform
const T = { bachpan: 2, mein: 15, kanche: 24, khele: 34, hain: 40, invoice: 56, client: 86, cold: 113, sab: 144, ekhi: 154, domain: 167, aur: 190, phir: 199, gaya: 221, sabkuch: 247, kuch: 258, spam: 269, mein2: 277, ab: 295, samajh: 303, khiladi: 319, kya: 330, karta: 336, roz: 356, thode: 369, kanche2: 379, koi: 399, jaldi: 410, nahi: 418, apna: 437, sabse: 456, accha: 466, kancha: 471, woh: 493, ghar: 502, safe: 522, phir2: 542, lagta: 551, nishana: 569, dekho: 608, reply: 625, aagaya: 637, yeh: 657, setup: 666, mail: 679, kartahai: 695, free: 716, start: 731, karo: 737, paise: 753, jab: 777, kare: 793 };

// ---- one measure for everything: the hole in the a is the marble
const LEFT = 84, DARK = "#54190B";
const H = (100 * 912) / word("kanche", { x: 0, y: 0, height: 100 }).right;
const kanche = word("kanche", { x: LEFT, y: 1010, height: H });
const KA = kanche.parts.find((p) => p.id === "2.bowl")!;
const W = H * 0.24, BOWL = (H - W) / 2, B = BOWL - W / 2;

type Cam = [number, number, number];
const MIDY = 2760;
const PLAY: Cam = [540, 960, 1];
const spam0 = word("spam", { x: 0, y: 0, height: H }), Z2 = 900 / spam0.right;
const SPAM: Cam = [540, MIDY, Z2];
const spam = word("spam", { x: 540 - spam0.right / 2, y: MIDY - 20 / Z2, height: H });
const SA = spam.parts.find((p) => p.id === "3.bowl")!.shape.mid;
/** a place in the picture of a camera, as a place in the world */
const at = ([cx, cy, z]: Cam, x: number, y: number): P => [cx + (x - 540) / z, cy + (y - 960) / z];
const line = (id: string, say: string, cam: Cam, x: number, y: number, size: number, from: number, out: number, o: Partial<Item> = {}): Item => { const p = at(cam, x, y); return { id, say, at: from, len: 9, out: { at: out, len: 6 }, ...o, x: p[0], y: p[1], size: size / cam[2] }; };

// ---- the game: a ring, and one way through three hits. The first ball leaves square to the line of centres.
const RING: [number, number, number] = [540, 900, 620];
const S: P = [KA.shape.mid[0], KA.shape.mid[1]];
const RT = 120;   // the ones it hits are larger, so that their names fit in
const B1: P = [240, 690], d2 = -25, B2: P = polar(B1[0], B1[1], 335, d2), d3 = 36, B3: P = polar(B2[0], B2[1], 290, d3), d4 = 97;
const hitOf = (self: number, side: number) => self + 90 * side;
const h1 = hitOf(d2, -1), h2 = hitOf(d3, -1), h3 = hitOf(d4, -1);
const tgt = (p: P, a: number): P => polar(p[0], p[1], B + RT, a);
const T1 = tgt(B1, h1), T2 = tgt(B2, h2), T3 = tgt(B3, h3);
// where it touches the ring from inside, and where it is over
const stop = (() => { let t = 0; while (dist(polar(B3[0], B3[1], t, d4), [RING[0], RING[1]]) < RING[2] - B) t += 0.5; return polar(B3[0], B3[1], t, d4); })();
const over = polar(stop[0], stop[1], 2 * B, d4), gone = polar(stop[0], stop[1], 620, d4);
const HIT = [T.invoice + 10, T.client + 4, T.cold + 4];

// ---- a few a day: circles that touch each other
const DAY: Cam = [540 + 1150, MIDY, 1.0];
const RR = 112, rows: P[][] = [4, 3, 2, 1].map((n, r) => Array.from({ length: n }, (_, k) => at(DAY, 540 + (k - (n - 1) / 2) * 2 * RR, 1290 - r * 2 * RR * Math.cos(Math.PI / 6))));
const order = rows.flat();
const filled = [T.roz + 2, T.thode, T.thode + 5, T.kanche2, T.kanche2 + 5, T.kanche2 + 10, T.jaldi + 4];

// ---- home: every side of the house touches the marble
const ZH = 222 / B, HOME: Cam = [SA[0], SA[1] + 30 / ZH, ZH];
const FULL: Cam = [SA[0], SA[1], 1180 / B];
const apex: P = [SA[0], SA[1] - B * 2.1], [tl, tr] = tangents(apex, [SA[0], SA[1], B]).sort((a, b) => a[0] - b[0]) as [P, P];
const roof = (t: P): [P, P] => { const k = (B * 1.13) / Math.abs(t[0] - apex[0]); return [apex, [apex[0] + (t[0] - apex[0]) * k, apex[1] + (t[1] - apex[1]) * k]]; };
const wallTop = apex[1] + ((tr[1] - apex[1]) * B) / (tr[0] - apex[0]);

// ---- aim
const AIM: Cam = [540 - 1250, MIDY + 300, 1];
const Q = 116, hit = -60, X = at(AIM, 720, 610), G = polar(X[0], X[1], 2 * Q, hit + 180), A0 = at(AIM, 180, 1500), aim = angleOf(A0, G);
const SHOT = 593, KNOCK = 599;
const away = polar(X[0], X[1], 1000, hit);
const R = 420, big = at(AIM, 540, 810), far = polar(big[0], big[1], 1500, hit);

// ---- the name
const mail = (x: number, y: number) => word("Mailinfra.co", { x, y, height: H });
const n0 = mail(0, 0), Z9 = 912 / n0.right;
const LAST: Cam = [AIM[0], AIM[1], Z9];
const nx = at(LAST, LEFT, 960), name = mail(nx[0], nx[1]);
const NA = name.parts.find((p) => p.id === "2.bowl")!.shape.mid;
const sofar = Math.max(...name.parts.filter((p) => p.letter === 9).map((p) => p.shape.polys[0]![0]!.reduce((m, q) => Math.max(m, q[0]), -1e9)));
const Z8 = 912 / (sofar - name.left), FIRST: Cam = [(sofar + name.left) / 2, AIM[1] - 40, Z8];
// a circle under the name; the marble goes round it once and leaves on the tangent that meets the a
const oc = at(LAST, 770, 1800), OR = 620 / Z9, leave = tangents([NA[0], NA[1]], [oc[0], oc[1], OR]).sort((a, b) => a[0] - b[0])[0]!, leaveA = angleOf([oc[0], oc[1]], leave);
const FREE = fit("Free mein start karo.", 912, "jost");
const LAP = 730, WAIT = 34, OFF = 792, IN = 803;
const from = polar(oc[0], oc[1], OR, leaveA - 60);

const go = (at: number, len: number, a: P, b: P, curve: "even" | "glide" | "soft" | "hand" | "fall" | "roll" = "even") => ({ at, len, curve, path: [a, b] as P[] });
const trail = (id: string, a: P, b: P, at: number, len: number, out: [number, number], curve: "even" | "roll" | "soft" = "even"): Item => ({ id, line: [a, b], at, len, curve, over: 0, grow: "start", weight: 4, tone: "ink", out: { at: out[0], len: out[1] } });
const target = (n: number, p: P, a: number, name: string): Item[] => [
  { id: `place${n}`, circle: [p[0], p[1], RT], at: 40 + n * 3, len: 12, out: { at: 203 + n * 2 } },
  { id: `ball${n}`, solid: disc(p[0], p[1], RT), fill: "grow", at: 42 + n * 2, len: 7, along: go(HIT[n - 1]!, 20, p, polar(p[0], p[1], 760, a), "soft"), out: { at: HIT[n - 1]! + 20, how: "cut" } },
  { id: `name${n}`, say: name, x: p[0], y: p[1] + (name.includes("\n") ? -4 : 20), size: 66, lead: 0.9, align: "c", tone: DARK, how: "cut", at: 48 + n * 2, with: `ball${n}`, out: { at: HIT[n - 1]! + 20, how: "cut" } },
];

export const film: Film = {
  id: "301-hinglish-guide-lines", frames: 840,
  look: { ground: "#B04A2A", line: "#E3A888", ink: "#FFEBD6", solid: "#FFF8EE", accent: "#43E0D2", font: "jost", hair: 4 },
  vars: {
    // the answer: a disc, then a ring, then the a
    ox: [{ at: 0, v: big[0] }, { at: T.yeh - 3, v: NA[0], len: 22, curve: "glide" }],
    oy: [{ at: 0, v: big[1] }, { at: T.yeh - 3, v: NA[1], len: 22, curve: "glide" }],
    or: [{ at: 0, v: R / 2 }, { at: T.yeh - 3, v: BOWL, len: 22, curve: "glide" }],
    ow: [{ at: 0, v: R }, { at: T.yeh - 3, v: W, len: 22, curve: "glide" }],
  },
  items: [
    // 1 kanche
    ...rails(kanche, { id: "r1", at: -14, from: -10, to: 1090, only: ["base", "x"], out: { at: 44 } }),
    ...scaffold(kanche, { id: "g1", at: -14, step: 2, len: 14, over: 70, out: { at: 30, len: 6 } }),
    { id: "aim1", line: [[1000, 130], S], over: 0, at: -14, len: 12, out: { at: 30, len: 8 } },
    ...solids(kanche, { id: "k", at: -7, step: 2, len: 12, out: { at: 45, len: 6 } }),
    line("bachpan", "Bachpan", PLAY, LEFT, 590, 132, -14, 40), line("mein", "mein", PLAY, 996, 590, 132, T.mein - 3, 40, { align: "r" }),
    line("khele", "khele hain?", PLAY, 996, 1200, 132, T.khele - 1, 49, { align: "r", beats: [T.khele - 2, T.hain - 2] }),

    // 2 one marble for everything
    { id: "ring", circle: RING, start: 120, at: 38, len: 24, weight: 5, out: { at: 205, len: 14 } },
    ...target(1, T1, h1, "invoice"), ...target(2, T2, h2, "client"), ...target(3, T3, h3, "cold\nemail"),
    trail("t1", B1, B2, HIT[0]!, HIT[1]! - HIT[0]!, [203, 4]), trail("t2", B2, B3, HIT[1]!, HIT[2]! - HIT[1]!, [206, 4]), trail("t3", B3, stop, HIT[2]!, 46, [209, 6], "roll"),
    line("sab", "Sab ek hi\ndomain se.", PLAY, LEFT, 960, 126, T.sab, T.aur - 3, { beats: [T.sab, T.ekhi - 1, T.ekhi + 5, T.domain - 1, 174], lead: 1 }),
    line("aur", "Aur phir", PLAY, LEFT, 960, 134, T.aur, 210, { beats: [T.aur, T.phir] }),
    line("gaya", "gaya.", PLAY, 540, 920, 290, T.gaya, 243, { align: "c", how: "cut" }),

    // 3 spam
    ...rails(spam, { id: "r2", at: 226, from: -300, to: 1400, only: ["base", "x"], out: { at: 284 } }),
    ...scaffold(spam, { id: "g2", at: 228, step: 2, len: 12, over: 50, out: { at: 278, len: 7 } }),
    ...solids(spam, { id: "sp", at: T.kuch - 2, step: 0, len: 13, out: { at: 293, len: 7 } }).map((i) => (i.id === "sp.3.bowl" ? { ...i, at: T.spam - 5, len: 10, out: { at: T.samajh + 4, len: 9 } } : i)),
    { id: "low", line: [at(SPAM, -40, 1510), at(SPAM, 1120, 1510)], over: 0, at: 232, len: 14, out: { at: 312 } },
    // what it was used for rolls in after it, one against the other
    ...["invoice", "client", "cold\nemail"].flatMap((name, n): Item[] => { const q = at(SPAM, LEFT, 1510), rr = 118 / Z2, x = q[0] + rr + (2 - n) * 2 * rr, y = q[1] - rr, f = 254 + n * 5; return [
      { id: `down${n}`, solid: disc(x, y, rr), fill: "cut", at: f, set: true, along: [{ at: -9999, len: 0, path: [[0, 0], [-760, 0]] }, go(f, 20, [0, 0], [760, 0], "roll"), go(302, 20, [0, 0], [900, 0], "fall")], out: { at: 322, how: "cut" } },
      { id: `tag${n}`, say: name, x, y: y + (n === 2 ? -4 : 20) / Z2, size: 66 / Z2, lead: 0.9, align: "c", tone: DARK, how: "cut", at: f, set: true, with: `down${n}`, out: { at: 322, how: "cut" } }]; }),
    line("sk", "Sab kuch", SPAM, LEFT, 590, 150, T.sabkuch + 1, 290, { beats: [T.sabkuch + 1, T.kuch] }),
    line("me", "mein.", SPAM, 996, 1236, 150, T.mein2 - 5, 299, { align: "r" }),

    // 4 the turn
    line("ab", "Ab samajhdaar\nkhiladi", SPAM, LEFT, 520, 138, T.ab, 353, { beats: [T.ab, T.samajh - 1, T.khiladi - 1] }),
    line("kya", "kya karta hai?", SPAM, 996, 1230, 138, T.kya - 1, 354, { align: "r", beats: [T.kya - 1, T.karta - 1, 340] }),

    // 5 a few a day
    ...order.map((p, n): Item => ({ id: `c${n}`, circle: [p[0], p[1], RR], start: -90, at: 336 + n * 2, len: 14, out: { at: 441, how: "cut" } })),
    ...filled.map((f, n): Item => ({ id: `d${n}`, solid: disc(order[n]![0], order[n]![1], RR), fill: "grow", at: f, len: n === 6 ? 30 : 9, curve: n === 6 ? "even" : undefined, out: { at: 442, how: "cut" } })),
    line("roz", "Roz thode\nkanche.", DAY, LEFT, 400, 132, T.roz, T.koi - 3, { beats: [T.roz, T.thode - 1, T.kanche2 - 1] }),
    line("koi", "Koi jaldi nahi.", DAY, LEFT, 410, 138, T.koi, 442, { beats: [T.koi, T.jaldi - 1, T.nahi - 2], out: { at: 442, how: "cut" } }),
    { id: "soil", line: [at(DAY, -40, 1290 + RR), at(DAY, 1120, 1290 + RR)], over: 0, at: 346, len: 14, out: { at: 442, how: "cut" } },
    ...filled.slice(0, 6).map((f, n): Item => ({ id: `own${n}`, say: n ? "alag" : "alag\ndomain", x: order[n]![0], y: order[n]![1] + (n ? 20 : -8), size: n ? 78 : 60, lead: 0.9, align: "c", tone: DARK, how: "cut", at: f + 6, set: true, out: { at: 442, how: "cut" } })),

    // 6 home
    { id: "floor", line: [[SA[0] - B, SA[1] + B], [SA[0] + B, SA[1] + B]], over: 2 * B, grow: "mid", at: T.woh - 6, len: 10, out: { at: 556 } },
    ...[-1, 1].map((n): Item => ({ id: `wall${n}`, line: [[SA[0] + n * B, SA[1] + B], [SA[0] + n * B, wallTop]], over: 0, at: T.woh + n * 2, len: 9, weight: 4, out: { at: 556 } })),
    ...[tl, tr].map((t, n): Item => ({ id: `roof${n}`, line: roof(t), over: 0, at: T.ghar + n * 2, len: 9, weight: 4, out: { at: 556 } })),
    line("woh", "Woh ghar pe,", HOME, LEFT, 386, 138, T.woh, 552, { beats: [T.woh, T.ghar - 1, 507] }),
    line("safe", "safe.", HOME, 996, 1292, 150, T.safe - 2, 553, { align: "r" }),

    // 7 nishana
    { id: "way", line: [A0, G], over: 0, at: 550, len: 12, grow: "start", out: { at: KNOCK + 2 } },
    ...[-1, 1].map((n): Item => { const o = polar(0, 0, Q, aim + 90 * n); return { id: `edge${n}`, line: [[A0[0] + o[0], A0[1] + o[1]], [G[0] + o[0], G[1] + o[1]]], over: 0, at: 553 + n, len: 12, out: { at: KNOCK + 1 } }; }),
    { id: "xc", circle: [X[0], X[1], Q], start: 60, at: 546, len: 12, out: { at: 609 } },
    { id: "ghost", circle: [G[0], G[1], Q], start: aim, compass: true, at: 558, len: 14, weight: 4, out: { at: 604 } },
    { id: "line2", line: [G, away], over: 0, grow: "start", at: 567, len: 9, out: { at: 640 } },
    { id: "aimed", solid: disc(X[0], X[1], Q), fill: "grow", at: 552, len: 9, along: go(KNOCK, 13, X, polar(X[0], X[1], 1100, hit), "even"), out: { at: 612, how: "cut" } },
    { ...line("who", "client", AIM, 720, 632, 80, 557, 603, { align: "c", tone: DARK, how: "cut" }), with: "aimed", out: { at: 612, how: "cut" } },
    { id: "shooter", solid: disc(A0[0], A0[1], Q), fill: "grow", at: 548, len: 9, along: [go(SHOT, KNOCK - SHOT, A0, G, "fall"), go(KNOCK, 8, G, polar(G[0], G[1], 26, hit), "soft"), go(617, 12, polar(G[0], G[1], 26, hit), polar(G[0], G[1], 1100, hit + 180), "soft")], out: { at: 630, how: "cut" } },
    { ...line("whose", "alag\ndomain", AIM, 180, 1492, 62, 556, 603, { align: "c", tone: DARK, how: "cut", lead: 0.9 }), with: "shooter", out: { at: 628, how: "cut" } },
    line("phir", "Phir lagta hai", AIM, LEFT, 372, 118, 549, 606, { beats: [549, 553, 562] }),
    line("nish", "nishana.", AIM, 996, 1290, 122, T.nishana - 1, 608, { align: "r" }),

    // 8 the answer, and what it turns into
    { id: "ans", group: true, along: [{ at: -9999, len: 0, path: [big, far] }, go(613, 20, far, big, "soft")] },
    { id: "bowl", solid: (v) => ring(v.ox!, v.oy!, v.or!, v.ow! - 0.02), fill: "cut", at: 613, set: true, with: "ans" },
    { ...line("rep", "Reply", AIM, 540, 830, 262, 613, T.yeh - 4, { align: "c", tone: DARK, how: "cut" }), with: "ans", out: { at: T.yeh - 4, len: 4 } },
    line("aag", "aa gaya!", AIM, 540, 1000, 138, T.aagaya, T.yeh - 5, { align: "c", tone: DARK, beats: [T.aagaya, T.aagaya + 3], out: { at: T.yeh - 5, len: 4 } }),

    // 9 the name
    ...rails(name, { id: "r3", at: 655, from: name.left - 900, to: name.left + 2600, only: ["base", "x"], out: { at: 704 } }),
    ...scaffold(name, { id: "g3", at: 658, step: 2, len: 12, over: 60, only: [1, 2, 3, 4, 5, 6, 7, 8, 9], out: { at: 700, len: 8 } }),
    ...solids(name, { id: "nm", at: T.mail - 7, step: 2, len: 11 }).filter((i) => i.id !== "nm.2.bowl").map((i) => (/^nm\.1[012]\./.test(i.id) ? { ...i, at: T.start - 2 + (Number(i.id.split(".")[1]) - 10) * 3, ...(/^nm\.1[012]/.test(i.id) ? { move: [{ at: IN + 1, len: 8, x: 40 / Z9, curve: "soft" as const }, { at: IN + 9, len: 9, x: 0, curve: "fall" as const }] } : {}) } : i)),   // the knock goes through the whole word, and its end gives way
    { id: "nest", circle: [NA[0], NA[1], B], at: 704, len: 12, out: { at: IN, how: "cut" } },
    line("yeh", "Yeh setup", FIRST, LEFT, 560, 120, T.yeh + 3, T.free - 5, { beats: [T.yeh + 3, T.setup] }),
    line("kar", "karta hai.", FIRST, 996, 1180, 120, T.kartahai - 1, T.free - 1, { align: "r", beats: [T.kartahai - 1, 701] }),
    { id: "orbit", circle: [oc[0], oc[1], OR], start: leaveA - 40, at: T.free - 4, len: 24, out: { at: IN + 8, len: 20 } },
    { id: "home", line: [leave, [NA[0], NA[1]]], over: 0, grow: "start", at: 770, len: 12, out: { at: IN, len: 12 } },
    line("free", "Free mein start karo.", LAST, LEFT, 400, FREE, T.free, 840, { beats: [T.free, 723, T.start - 1, T.karo - 1], lead: 0.98 }),
    line("pay", "Paise tab, jab kaam kare.", LAST, LEFT, 516, fit("Paise tab, jab kaam kare.", 912, "jost"), T.paise, 840, { beats: [T.paise, 756, 756, 756, 756] }),

    // the one turquoise thing of the film
    { id: "hero", solid: disc(S[0], S[1], B), fill: "cut", tone: "accent", at: -20, set: true, },
    { id: "flood", solid: disc(DAY[0], DAY[1], 1180), fill: "cut", tone: "accent", at: 425, set: true, along: [{ at: -9999, len: 0, path: [[0, 0], [1800, 0]] }, go(425, 17, [0, 0], [-1800, 0], "glide")], out: { at: 442, how: "cut" } },
    line("best", "Aur apna\nsabse\naccha\nkancha?", FULL, LEFT, 500, 228, 442, 493, { tone: DARK, beats: [442, T.apna + 9, T.sabse - 1, T.accha - 1, T.kancha - 1], lead: 1, out: { at: 493, how: "cut" } }),
    line("main", "main\ndomain", HOME, 540, 915, 98, 493, 552, { how: "cut", align: "c", tone: DARK, lead: 0.9 }),
    { ...line("dom", "domain", PLAY, S[0] + B + 22, S[1] + 24, 84, 50, 82, { how: "wipe", len: 6 }), with: "hero" },
  ],
  camera: [{ at: 0, v: PLAY }, { at: 236, v: SPAM, len: 20, curve: "glide" }, { at: 345, v: DAY, len: 21, curve: "glide" }, { at: 442, v: FULL, curve: "cut" }, { at: 479, v: HOME, len: 17, curve: "glide" }, { at: 541, v: AIM, len: 20, curve: "glide" }, { at: T.yeh - 3, v: FIRST, len: 22, curve: "glide" }, { at: T.free - 4, v: LAST, len: 22, curve: "glide" }],
  reads: [{ say: "kanche", ids: "k.", from: 16, to: 45 }, { say: "spam", ids: "sp.", from: 274, to: 293 }, { say: "Mailinfra", ids: "nm.", from: 698, to: 840 }],
  rest_from: 765,
  bed: [
    { from: 0, to: 190, chord: ["D2", "A2", "F#3"], db: -37, fade: 20 }, { from: 192, to: 228, chord: ["E2", "B2"], db: -40, fade: 12, fall: 4 },
    { from: 262, to: 350, chord: ["B1", "F#2", "D3"], db: -38, fade: 22 }, { from: 352, to: 540, chord: ["G1", "D2", "B2", "F#3"], db: -37, fade: 24 },
    { from: 542, to: 576, chord: ["A1", "E2", "C#3"], db: -37, fade: 14, fall: 4 }, { from: 655, to: 840, chord: ["D2", "A2", "E3", "F#3"], db: -36, fade: 26 },
  ],
  pencil: -35, fx_db: 9,
  sounds: [
    // one marble on another is the sound of the film
    { f: -2 + 2, s: "drag", len: 20, db: -36 }, { f: 22, s: "glass", note: "D5", db: -21 }, { f: 23, s: "click", db: -22 },
    { f: 46, s: "pop", note: "A4", db: -30 }, { f: 49, s: "pop", note: "D5", db: -30 }, { f: 52, s: "pop", note: "F#5", db: -30 },
    ...HIT.flatMap((f, n) => [{ f, s: "glass", note: ["D5", "E5", "F#5"][n]!, db: -18, pan: [-0.4, 0.1, 0.5][n]! }, { f, s: "rim", db: -20 }, { f: f + 2, s: "air", len: 12, db: -33 }]),
    { f: HIT[2]! + 4, s: "drag", len: 40, db: -35, pan: 0.3 }, { f: T.aur + 22, s: "draw", note: "D4", to: "D3", len: 12, db: -28 },
    ...[276, 281].map((f, n) => ({ f, s: "glass", note: ["E5", "F#5"][n]!, db: -25, pan: -0.4 })), { f: 259, s: "glass", note: "B3", db: -22 }, { f: 273, s: "thud", note: "B1", db: -16 }, { f: 302, s: "drag", len: 18, db: -36 }, { f: T.samajh + 6, s: "swish", db: -28 },
    ...filled.map((f, n) => ({ f: f + 3, s: "pluck", note: ["G3", "B3", "D4", "F#4", "G4", "A4", "B4"][n]!, db: -22 })),
    { f: 425, s: "drag", len: 15, db: -26 }, { f: 436, s: "deep", note: "G1", db: -20 }, { f: 481, s: "air", len: 14, db: -28 }, { f: T.woh + 6, s: "tick", note: "D4", db: -25 }, { f: T.ghar + 8, s: "tick", note: "G4", db: -24 }, { f: T.safe + 1, s: "click", db: -22 },
    { f: 556, s: "tap", note: "A3", db: -26 }, { f: 572, s: "tick", note: "E5", db: -26 },
    { f: KNOCK, s: "glass", note: "A5", db: -13 }, { f: KNOCK, s: "rim", db: -14 }, { f: KNOCK, s: "tap", note: "A3", db: -17 }, { f: KNOCK + 2, s: "air", len: 12, db: -27, pan: 0.5 },
    { f: 614, s: "drag", len: 16, db: -28 }, { f: 617, s: "glass", note: "D4", db: -19 }, { f: 618, s: "thud", note: "D2", db: -18 }, { f: T.aagaya, s: "pluck", note: "F#4", db: -26 },
    { f: 655, s: "stretch", note: "D3", to: "A3", len: 20, db: -31 }, { f: 673, s: "click", db: -22 }, { f: 698, s: "tap", note: "D3", db: -24 }, { f: T.start + 6, s: "tap", note: "A3", db: -25 },
    { f: LAP + 6, s: "drag", len: 26, db: -34, pan: -0.5 }, { f: 781, s: "tick", note: "E5", db: -27 },
    { f: IN, s: "glass", note: "D5", db: -14 }, { f: IN, s: "click", db: -16 }, { f: IN, s: "deep", note: "D2", db: -20 }, { f: IN + 2, s: "rim", db: -22, pan: 0.5 }, { f: IN + 17, s: "glass", note: "A4", db: -19, pan: 0.5 }, { f: IN + 17, s: "click", db: -20, pan: 0.5 },
  ],
};
// the marble's whole way, from where it is drawn
const hero = film.items.find((i) => i.id === "hero")!;
const start1 = polar(S[0], S[1], 900, angleOf(S, [1000, 130]));
hero.along = [
  { at: -9999, len: 0, path: [S, start1] },
  go(-6, 29, start1, S, "roll"),
  go(HIT[0]! - 8, 8, S, B1), go(HIT[0]!, HIT[1]! - HIT[0]!, B1, B2), go(HIT[1]!, HIT[2]! - HIT[1]!, B2, B3), go(HIT[2]!, 46, B3, stop, "roll"),
  go(T.aur + 2, 20, stop, over, "even"), go(T.aur + 22, 14, over, gone, "fall"),
  { at: T.aur + 36, len: 0, path: [gone, [SA[0], 2060]] }, go(238, 24, [SA[0], 2060], SA, "soft"),
  { at: 600, len: 0, path: [SA, from] },
  { at: LAP, len: WAIT, curve: "roll", arc: [oc[0], oc[1], OR, leaveA - 60, leaveA] },
  go(OFF, IN - OFF, leave, [NA[0], NA[1]], "even"),
];
