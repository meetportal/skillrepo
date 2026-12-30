import { convoy, board, over, Car, State } from "../kits/dot-field/convoy";
import { clamp, Film, glide, grid, hand, lightSource, mix, ripple, setWord, settle, sweep, textSource } from "../kits/dot-field/core";

const face = "overpass", GAP = 20, LOW = 2.8, FULL = 9;
/** Word starts of the voice, in frames, and the changes that hang on them. */
export const T = {
  go: 55, heavy: 228, hook: 254, hook2: 266, yeh: 288, yard: 309, spam: 327, bhi: 399, drain: 406, nayi: 427, teen: 464, track: 505, roll: 538, dock: 570,
  alag: 585, home: 602, reply: 614, table: 650, name: 684, url: 728, works: 813, end: 836,
};
const COLS = 54, ROWS = 96;
const L = 74;                                                          // left edge of everything that is read
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** Rows without dots, for the smooth type. From and to lie between two rows. */
const slot = (y: number, a: number, b: number) => (y > a && y < b ? 0 : LOW);
const none = (r: number): State => ({ r });

// ---- one: the announcement, rings from a speaker
const MOUTH: [number, number] = [830, 1390];
const calls = [-13, 20, 52].map((at) => ripple({ at, x: MOUTH[0], y: MOUTH[1], speed: 27, width: 84, reach: 2100 }));
const speaker = (x: number, y: number, f: number, m: [number, number], r: number) => clamp(0.5 + (r - Math.hypot(x - m[0], y - m[1])) / 30);
const beat = (f: number, ats: number[]) => Math.max(0, ...ats.map((a) => (f < a ? 0 : Math.exp(-(f - a) / 5) * Math.min(1, (f - a + 1) / 2))));
const announce = (x: number, y: number, f: number): State => {
  const min = slot(y, 280, 880), call = Math.max(...calls.map((c) => c(x, y, f)));
  return none(Math.max(mix(min, min ? 8.2 : 0, call), FULL * speaker(x, y, f, MOUTH, 84 + 22 * beat(f, [3, 20]))));
};

// ---- two: one train on one line, far too long
const A = 90, B = 990, LANE = [670, 870, 1070, 1270, 1470, 1670];
const path: [number, number][] = [[1800, LANE[0]!]];
LANE.forEach((y, i) => { const [p, q] = i % 2 ? [A, B] : [B, A]; if (i) path.push([p, y]); path.push([q, y]); });
const STOP = 1780, LAST = 14;                               // where the third car from the end stands when all has stopped
const jolt = (k: number) => (f: number) => [T.hook, T.hook2].reduce((s, t) => { const u = (f - t - k * 2) / 9; return s + (u > 0 && u < 1 ? 26 * Math.sin(Math.PI * u) * (1 - u) : 0); }, 0);
const laneOff = (n: number) => (f: number) => 1 - ease((f - T.yeh - (6 - n) * 3) / 9);
const long: Car[] = [...Array.from({ length: LAST }, (_, k): Car => ({ len: 420, push: jolt(LAST + 2 - k), on: laneOff(Math.min(6, 1 + Math.floor((STOP + (LAST - k) * 440 - 210 - 1710 + 180) / 1100))) })), { len: 220, push: jolt(2) }, { len: 220, push: jolt(1) }, { len: 200, push: jolt(0) }];
const NOSE = STOP + LAST * 440;
const run = (f: number) => mix(700, NOSE, 1 - Math.pow(1 - clamp((f - T.go) / (T.heavy - T.go)), 1.25));
const train = convoy({ path, wide: 140, cars: long, head: run });
const hook = (at: number, to: number) => convoy({ path, wide: 140, cars: [{ len: 160, c: "accent", push: jolt(0) }], head: (f) => to - 640 * Math.pow(1 - clamp((f - at + 34) / 34), 1.5) });
const blueA = hook(T.hook, 1080), blueB = hook(T.hook2, 900);
const depart = (x: number, y: number, f: number): State => { const m = slot(y, 280, 580); return over(train(x, y, f, m, FULL), blueA(x, y, f, m, FULL), blueB(x, y, f, m, FULL)); };

// ---- three: the last carriages roll into the yard and are the word
export const SPAM = { font: face, wght: 890, size: 394, x: 70, y: 780, align: "l" as const, pairs: { sp: -0.0457, pa: -0.0051, am: -0.0356 } };
const set = setWord("spam", SPAM), letters = textSource("spam", { ...SPAM, soft: 16 });
const boxes = set.line.glyphs.map((g) => [set.x + g.x0, set.y - set.line.xh * 1.02, set.x + g.x1, set.y + 4] as const);
const cars = [[20, 600, 240, 740], [260, 600, 480, 740], [500, 600, 700, 740], [720, 600, 1060, 740]] as const;
const cut = (k: number) => T.spam + k * 4;
const yard = (x: number, y: number, f: number): State => {
  const min = slot(y, 280, 580) && slot(y, 1040, 1300);
  let best: State = { r: min };
  boxes.forEach((b, k) => {
    const t = settle(f, T.yard + k * 2, 20), q = cars[k]!, [x0, y0, x1, y1] = [0, 1, 2, 3].map((i) => mix(q[i]!, b[i]!, t)) as [number, number, number, number];
    const next = boxes[k + 1]?.[0] ?? 1200, prev = boxes[k - 1]?.[2] ?? -100;
    let v = clamp(0.5 + Math.min(x - x0, x1 - x, y - y0, y1 - y) / 20);
    if (f >= cut(k)) { const own = x > (prev + b[0]) / 2 && x <= (b[2] + next) / 2 ? letters(x, y, f) : 0; v = mix(v, own, ease((f - cut(k)) / 5)); }
    if (v <= 0) return;
    const blue = k === 3, wait = T.drain + (blue ? 15 : k * 4), big = blue ? 1.4 * beat(f, [T.bhi - 8, T.bhi]) : 0;
    const s: State = { r: mix(min, FULL + big, v), c: blue ? "accent" : undefined, h: 0.66 * ease((f - wait) / 6) * v };
    if (s.r > best.r) best = s;
  });
  return best;
};

// ---- four: the new arrangement
const calm = (x: number, y: number, f: number): State => {
  const front = mix(-200, 1300, clamp((f - T.nayi) / 17)), wipe = Math.exp(-(((x - front + 40) / 60) ** 2));
  const bars: State[] = ROW.map((q) => none(stop(x, y, f, q, T.nayi + 14))), mine: State = { r: stop(x, y, f, OWN, T.nayi + 18), c: "accent" };
  return over(none(mix(slot(y, 280, 600), y > 280 && y < 600 ? 0 : FULL, wipe)), ...bars, mine);
};
const ROW = [690, 890, 1090], OWN = 1330, EDGE = 940;                 // EDGE: the front of every train on time
const small: Car[] = [{ len: 120, gap: 20 }, { len: 120 }], REST = [380, 320, 460];
const line = (x: number, y: number, f: number, row: number, from: number, at: number, len = 16) => { // the row of dots that is the train's own line
  if (Math.abs(y - row) > 14 || x < from) return 0;
  return ease((mix(from, EDGE + 60, hand(f, at, at + len)) - x) / 60 + 0.001) * 5.4;
};
const trains = ROW.map((y, k) => convoy({ path: [[-600, y], [2400, y]], wide: 100, cars: small, head: (f) => 600 + (f < T.roll ? mix(-40, REST[k]!, glide(f, T.teen + [0, 11, 23][k]!, 22)) : mix(REST[k]!, EDGE, f >= T.dock ? 1 : hand(f, T.roll - 4, T.dock + 9) / hand(T.dock, T.roll - 4, T.dock + 9))) }));
const own = convoy({ path: [[-600, OWN], [2400, OWN]], wide: 100, cars: small.map((c) => ({ ...c, c: "accent" })), head: (f) => 600 + mix(-40, EDGE, f >= T.home ? 1 : hand(f, T.alag - 3, T.home + 7) / hand(T.home, T.alag - 3, T.home + 7)) });
const stop = (x: number, y: number, f: number, row: number, at: number, hits: number[] = []) => (x > EDGE + 20 && x < EDGE + 60 && Math.abs(y - row) < 90 ? mix(LOW, FULL + 2.2 * beat(f, hits), ease((f - at - (Math.abs(y - row)) / 24) / 6)) : 0);
const three = (x: number, y: number, f: number): State => {
  const min = slot(y, 280, 580);
  const lines = Math.max(...ROW.map((q, k) => Math.max(line(x, y, f, q, 24, T.track + [0, 7, 15][k]!, 22), stop(x, y, f, q, 0, [T.dock]))));
  const mine = Math.max(line(x, y, f, OWN, 24, T.alag - 6, 14), stop(x, y, f, OWN, 0, [T.home]));
  return over({ r: Math.max(min, lines) }, { r: mine, c: "accent" }, ...trains.map((t) => t(x, y, f, min, FULL)), own(x, y, f, min, FULL));
};

// ---- five: the answer comes back the way the announcement went out
export const REPLY = { font: face, wght: 890, size: 378, x: 80, y: 766, align: "l" as const, pairs: { Re: -0.0159, ep: -0.0529, pl: -0.0635, ly: -0.0635 } };
const HERE: [number, number] = [970, 890], says = textSource("Reply", { ...REPLY, soft: 16 });
const echo = [T.reply, T.reply + 10, T.reply + 20].map((at) => ripple({ at, x: HERE[0], y: HERE[1], speed: 34, width: 96, reach: 2300 }));
const answer = (x: number, y: number, f: number): State => {
  const quiet = y > 1040 && y < 1200, call = Math.max(...echo.map((e) => e(x, y, f)));
  const near = clamp((120 + Math.max(0, Math.abs(y - 768) - 220) * 1.2) / 260);                     // the rings are small beside the word
  return none(Math.max(mix(quiet ? 0 : LOW, quiet ? 0 : 7.8, call * near), FULL * says(x, y, f)));
};

// ---- six: the time table, and the name in it
const LINES = Array.from({ length: 14 }, (_, k) => 670 + k * 100), SPEED = 6;
const plan = LINES.map((y, k) => convoy({ path: [[-3000, y], [3000, y]], wide: 60, soft: 24, cars: Array.from({ length: 9 }, () => ({ len: 220, gap: 380 })), head: (f) => 3000 + 1560 + ((k * 160) % 600) + (f - T.table) * SPEED }));
const table = (x: number, y: number, f: number): State => { const m = slot(y, 280, 600); return y < 612 ? none(m) : over(...plan.map((p) => p(x, y, f, m, FULL))); };
export const MAIL = { font: face, wght: 830, size: 426, x: 78, y: 430, align: "l" as const, pairs: { Ma: -0.0329, il: 0.0282 } }, INFRA = { ...MAIL, x: 76, y: 770, pairs: { in: -0.0094, nf: 0.0141, fr: -0.0141, ra: -0.0047 } };
const mail = textSource("Mail", { ...MAIL, soft: 16 }), infra = textSource("infra", { ...INFRA, soft: 16 });
const HOME = 1390, last = convoy({ path: [[-600, HOME], [2400, HOME]], wide: 100, cars: small.map((c) => ({ ...c, c: "accent" })), head: (f) => 600 + mix(-40, EDGE, f >= T.works ? 1 : hand(f, T.url, T.works + 14) / hand(T.works, T.url, T.works + 14)) });
const name = (x: number, y: number, f: number): State => {
  if (y > 1280) return over(...plan.map((p, k) => (LINES[k]! > 1480 ? p(x, y, f, LOW, FULL) : none(LOW))), { r: Math.max(line(x, y, f, HOME, 0, T.name + 10, 20), stop(x, y, f, HOME, T.name + 8, [T.works])), c: "accent" }, last(x, y, f, LOW, FULL));
  if (y > 960) return none(0);
  return none(Math.max(y > 240 ? 0 : LOW, FULL * Math.max(mail(x, y, f), infra(x, y, f))));
};

const big = 116, text = { x: L, align: "l" as const, wght: 700, track: -0.02 };
export const film: Film = {
  id: "255-hinglish-dot-field", frames: T.end, rest_from: 758, face, dots: COLS * ROWS,
  look: { ground: "#F4B721", dot: "#1E1B2E", accent: "#1748D8" },
  start: board(grid({ cols: COLS, rows: ROWS, gap: GAP, dot: LOW }), [
    { at: 0, state: announce },
    { at: T.go - 2, by: sweep({ at: T.go - 2, len: 15, angle: 180 }), state: depart },
    { at: T.yard, by: (_x, _y, f) => (f - T.yard + 1) / 7, state: yard },
    { at: T.nayi, by: sweep({ at: T.nayi, len: 17, soft: 60 }), state: calm },
    { at: T.teen - 2, state: three },
    { at: T.reply, by: lightSource({ x: HERE[0], y: HERE[1], r: (f) => (f - T.reply) * 72, soft: 130 }), state: answer },
    { at: T.table, by: sweep({ at: T.table, len: 15 }), state: table },
    { at: T.name, by: sweep({ at: T.name, len: 17 }), state: name },
  ]),
  turns: [],
  says: [
    { say: "Yatri", in: 0, out: T.go, y: 452, size: 172, cut: true }, { say: "kripya", in: 21, out: T.go, y: 628, size: 172 }, { say: "dhyan dein.", in: [33, 44], out: T.go, y: 804, size: 172 },
    { say: "Cold email", in: [59, 71], out: 104, y: 404, size: big }, { say: "express,", in: 84, out: 104, y: 528, size: big },
    { say: "ek hi domain se,", in: [106, 113, 121, 132], out: 198, y: 404, size: big }, { say: "poori list.", in: [145, 156], out: 198, y: 528, size: big },
    { say: "Saath mein", in: [201, 214], out: T.yeh - 2, y: 404, size: big }, { say: "invoice ke dibbe.", in: [230, 240, 246], out: T.yeh - 2, y: 528, size: big, color: "accent" },
    { say: "Aur yeh...", in: [288, 295], out: 384, y: 404, size: big },
    { say: "yard ki taraf", in: [337, 343, 346], out: 384, y: 1128, size: big }, { say: "mod di gayi hai.", in: [357, 361, 365, 369], out: 384, y: 1252, size: big },
    { say: "Invoice bhi.", in: [390, 399], out: T.nayi, y: 1128, size: big, color: "accent" },
    { say: "Nayi", in: 430, out: T.teen - 2, y: 404, size: 150 }, { say: "vyavastha.", in: 441, out: T.teen - 2, y: 552, size: 150 },
    { say: "Teen chhoti", in: [466, 477], out: 505, y: 404, size: big }, { say: "trainein.", in: 489, out: 505, y: 528, size: big },
    { say: "Har ek ka apna", in: [507, 513, 520, 528], out: 566, y: 404, size: big }, { say: "sending domain.", in: [540, 550], out: 566, y: 528, size: big },
    { say: "Time pe.", in: [568, 576], out: T.alag + 1, y: 470, size: 172 },
    { say: "Invoice alag.", in: [T.alag + 2, T.alag + 10], out: T.reply, y: 470, size: 150, color: "accent" },
    { say: "aaya hai!", in: [632, 640], out: T.table, y: 1152, size: 116 },
    { say: "Yeh time table", in: [652, 661, 670], out: T.name, y: 470, size: 132 },
    { say: "mailinfra.co", in: 704, out: T.end, y: 1040, size: 104 },
    { say: "Free mein start karo.", in: [728, 734, 740, 749], out: T.end, y: 1152, size: 74 }, { say: "Paise tab, jab kaam kare.", in: 758, out: T.end, y: 1244, size: 74 },
  ].map((s) => ({ ...text, ...s })),
  reads: [
    { word: "spam", p: SPAM, from: T.spam + 18, to: T.nayi, intact: T.drain }, { word: "Reply", p: REPLY, from: T.reply + 18, to: T.table },
    { word: "Mail", p: MAIL, from: T.name + 18, to: T.end }, { word: "infra", p: INFRA, from: T.name + 18, to: T.end },
  ],
  bed: [
    { from: 0, to: T.yeh, chord: ["D2", "A2", "E3"], db: -36, fade: 20, fall: 10 }, { from: T.nayi, to: T.reply, chord: ["G2", "D3", "A3"], db: -36, fade: 24 },
    { from: T.reply, to: T.end, chord: ["D2", "A2", "F#3"], db: -35, fade: 22, fall: 26 },
  ],
  sounds: [
    { f: 0, s: "pluck", note: "A4", db: -22 }, { f: 9, s: "pluck", note: "F#4", db: -25 }, { f: 18, s: "pluck", note: "D4", db: -25 },
    { f: T.go, s: "air", len: 26, db: -29 }, ...[72, 86, 100, 114, 129, 145, 162, 180, 200].map((f, k) => ({ f, s: "tom", note: k % 2 ? "A2" : "D3", db: -28 + k * 0.3 })), { f: T.heavy - 3, s: "thud", note: "D2", db: -20 },
    { f: T.hook, s: "thud", note: "D3", db: -17 }, { f: T.hook2, s: "thud", note: "A2", db: -17 }, ...[1, 2, 3, 4, 5].map((k) => ({ f: T.hook2 + k * 3, s: "tick", note: "D4", db: -27 - k * 1.5 })),
    { f: T.yeh + 6, s: "drag", len: 22, db: -31 }, ...[0, 1, 2, 3].map((k) => ({ f: cut(k) + 2, s: "thud", note: ["D3", "C3", "A2", "D2"][k], db: -19 + (k === 3 ? 3 : 0) })),
    { f: 391, s: "tap", note: "A3", db: -24 }, ...[0, 1, 2].map((k) => ({ f: T.drain + k * 4 + 2, s: "tick", note: "D4", db: -25 })), { f: T.drain + 17, s: "tom", note: "D2", db: -20 },
    { f: T.nayi + 8, s: "air", len: 20, db: -27 }, ...[0, 11, 23].map((d, k) => ({ f: T.teen + d + 8, s: "tap", note: ["D4", "F#4", "A4"][k], db: -23 })),
    ...[0, 7, 15].map((d, k) => ({ f: T.track + d + 18, s: "tick", note: ["D4", "F#4", "A4"][k], db: -27 })),
    { f: T.dock, s: "tap", note: "D4", db: -20 }, { f: T.dock, s: "tap", note: "F#4", db: -23 }, { f: T.dock, s: "tap", note: "A4", db: -23 }, { f: T.home, s: "pluck", note: "D5", db: -22 },
    { f: T.reply, s: "pluck", note: "D4", db: -24 }, { f: T.reply + 10, s: "pluck", note: "F#4", db: -24 }, { f: T.reply + 20, s: "pluck", note: "A4", db: -22 },
    { f: T.table + 7, s: "air", len: 18, db: -29 }, ...[0, 6, 12, 18, 24].map((d) => ({ f: T.table + 5 + d, s: "tick", note: "D4", db: -29 })), { f: T.name + 10, s: "tap", note: "D3", db: -20 },
    { f: T.url - 24, s: "tap", note: "A3", db: -26 }, { f: T.works, s: "pluck", note: "D5", db: -25 },
  ],
};
