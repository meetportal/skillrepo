import { board, Car, convoy, over, rail, placeOn, roomFor, State } from "../kits/dot-field/convoy";
import { clamp, Film, glide, grid, hand, lightSource, live, mix, ripple, setWord, sweep, textSource } from "../kits/dot-field/core";

const face = "overpass", GAP = 20, LOW = 2.8, FULL = 9;
/** Word starts of the voice, in frames, and the changes that hang on them. */
export const T = {
  go: 55, heavy: 228, hook: 254, hook2: 266, yeh: 288, yard: 312, spam: 327, bhi: 399, drain: 406, nayi: 427, teen: 464, track: 505, roll: 538, dock: 570,
  alag: 585, home: 602, reply: 614, table: 650, name: 684, url: 728, works: 803, end: 836,
};
const COLS = 54, ROWS = 96;
const L = 74;                                                          // left edge of everything that is read
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const none = (r: number): State => ({ r });

// ---- one: the announcement, rings from a speaker
const MOUTH: [number, number] = [830, 1190];
const calls = [-13, 20].map((at) => ripple({ at, x: MOUTH[0], y: MOUTH[1], speed: 27, width: 84, reach: 2100 }));
const speaker = (x: number, y: number, f: number, m: [number, number], r: number) => clamp(0.5 + (r - Math.hypot(x - m[0], y - m[1])) / 30);
const beat = (f: number, ats: number[]) => Math.max(0, ...ats.map((a) => (f < a ? 0 : Math.exp(-(f - a) / 5) * Math.min(1, (f - a + 1) / 2))));
const announce = (x: number, y: number, f: number): State => {
  const call = Math.max(...calls.map((c) => c(x, y, f)));
  return none(Math.max(mix(LOW, 8.2, call), FULL * speaker(x, y, f, MOUTH, 84 + 22 * beat(f, [3, 20]))));
};

// ---- two: one train on one line, far too long
const A = 990, B = 90, LANE = [670, 890, 1110, 1330];
const path: [number, number][] = [[-720, LANE[0]!]];
LANE.forEach((y, i) => { const [p, q] = i % 2 ? [A, B] : [B, A]; if (i) path.push([p, y]); path.push([q, y]); });
path[path.length - 1] = [-1600, LANE[3]!];
const STOP = 1780, LAST = 13;                               // where the third car from the end stands when all has stopped
const jolt = (k: number) => (f: number) => [T.hook, T.hook2].reduce((s, t) => { const u = (f - t - k * 2) / 9; return s + (u > 0 && u < 1 ? 26 * Math.sin(Math.PI * u) * (1 - u) : 0); }, 0);
const long: Car[] = [...Array.from({ length: LAST }, (_, k): Car => ({ len: k === LAST - 1 ? 200 : [380, 320, 300][k % 3]!, gap: 40, push: jolt(LAST + 2 - k) })), { len: 220, gap: 40, push: jolt(2) }, { len: 180, gap: 40, push: jolt(1) }, { len: 180, push: jolt(0) }];   // when all has stopped every bend is one carriage
const NOSE = STOP + 240 + 4 * 1120;
const run = (f: number) => mix(760, NOSE, 1 - Math.pow(1 - clamp((f - T.go) / (T.heavy - T.go)), 1.25));
const train = convoy({ path, wide: 140, cars: long, head: run });
const hook = (at: number, to: number) => convoy({ path, wide: 140, cars: [{ len: 160, c: "accent", push: jolt(0) }], head: (f) => to - 640 * Math.pow(1 - clamp((f - at + 34) / 34), 1.5) });
const track = rail({ path, r: 5, to: (f) => 1100 + (f - T.go) * 190 });
const blueA = hook(T.hook, 1080), blueB = hook(T.hook2, 900);
/** "Aur yeh...": the front of the train runs on along its line and is gone; the last carriages follow it round the bend and stop there, in the yard. */
const AWAY = (f: number) => 1300 * clamp((f - T.yeh + 2) / 15) ** 2;
/** The points: the line goes on downwards; then its first stretch is taken away and the branch into the yard lies there instead. */
const SET = T.yeh + 9;
const onward = rail({ path: [[990, 740], [990, 2200]], r: 7, from: (f) => 1500 * clamp((f - SET) / 6), to: (f) => 1500 * clamp((f - T.yeh + 2) / 7) });
const branch = rail({ path: [[990, 740], [990, LANE[1]!], [-200, LANE[1]!]], r: 7, to: (f) => 1500 * clamp((f - SET) / 7) - 1500 * clamp((f - T.spam + 9) / 8) });
const points = (x: number, y: number, f: number) => over(onward(x, y, f), branch(x, y, f));
const depart = (x: number, y: number, f: number): State => {
  if (f < T.yeh - 2) return over({ r: LOW }, track(x, y, f), train(x, y, f, LOW, FULL), blueA(x, y, f, LOW, FULL), blueB(x, y, f, LOW, FULL));
  if (y < 740) return yard(x, y, f);
  const n = Math.floor((y - 740) / 220), u = AWAY(f), from = x + (n % 2 ? -u : u);
  return over({ r: LOW }, from > 1080 || from < 0 ? { r: LOW } : train(from, y, T.yeh - 2, LOW, FULL), points(x, y, f), yard(x, y, f));
};

// ---- three: the last carriages roll into the yard and are the word
export const SPAM = { font: face, wght: 890, size: 394, x: 70, y: 860, align: "l" as const, pairs: { sp: -0.0457, pa: -0.0051, am: -0.0356 } };
const set = setWord("spam", SPAM), letters = textSource("spam", { ...SPAM, soft: 16 });
const boxes = set.line.glyphs.map((g) => [set.x + g.x0, set.y - set.line.xh * 1.02, set.x + g.x1, set.y + 4] as const);
// where the carriages stand on the line, front and rear, and where they stand in the yard: the same line, one bend further
const BEND = 1710, at = (x: number) => BEND + 220 + 990 - x;
const tail: [number, number, string?][] = [[1780, 1560], [1520, 1340], [1300, 1120], [1080, 920, "accent"], [900, 740, "accent"]];
const goal = boxes.flatMap(([x0, , x1], k) => (k < 3 ? [[at(x0), at(x1)]] : [[at(x0), at((x0 + x1) / 2)], [at((x0 + x1) / 2), at(x1)]]));
const onLine = placeOn([[-720, LANE[0]!], [A, LANE[0]!], [A, LANE[1]!], [-900, LANE[1]!]], 140);
const gone = (f: number) => (f >= T.spam + 1 ? 1 : hand(f, T.yeh, T.spam + 13) / hand(T.spam + 1, T.yeh, T.spam + 13));
const cut = (k: number) => T.spam + k * 4;
const yard = (x: number, y: number, f: number): State => {
  const min = LOW;
  let best: State = { r: min };
  const [way, side, k0] = onLine(x, y), t = gone(f), square = ease((f - T.spam + 11) / 11);
  boxes.forEach((b, k) => {
    const block = clamp(0.5 + Math.min(x - b[0], b[2] - x, y - b[1], b[3] - y) / 20);
    const drive = Math.max(...(k < 3 ? [k] : [3, 4]).map((i) => { const [p, q] = [0, 1].map((e) => mix(tail[i]![e as 0 | 1], goal[i]![e as 0 | 1]!, t)) as [number, number]; if (q > BEND + 290) return clamp(0.5 + Math.min(x - at(p), at(q) - x, y - mix(820, b[1], square), mix(960, b[3], square) - y) / 20); return clamp(0.5 + Math.min(70 - side, (p - way) * k0, (way - q) * k0) / 20); }));
    const next = boxes[k + 1]?.[0] ?? 1200, prev = boxes[k - 1]?.[2] ?? -100;
    let v = k < 3 ? drive : mix(drive, block, ease((f - T.spam + 6) / 7));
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
  const bars: State[] = ROW.map((q) => none(stop(x, y, f, q, T.nayi + 14)));
  return over(none(mix(LOW, FULL, wipe)), ...bars);
};
const ROW = [750, 950, 1150], OWN = 1390, EDGE = 940;                 // EDGE: the front of every train on time
const small: Car[] = [{ len: 140, gap: 20 }, { len: 140 }], REST = [440, 400, 520];
const line = (x: number, y: number, f: number, row: number, from: number, at: number, len = 16) => { // the row of dots that is the train's own line
  if (Math.abs(y - row) > 14 || x < from) return 0;
  return ease((mix(from, EDGE + 60, hand(f, at, at + len)) - x) / 60 + 0.001) * 5.4;
};
const trains = ROW.map((y, k) => convoy({ path: [[-600, y], [2400, y]], wide: 140, cars: small, head: (f) => 600 + (f < T.roll ? mix(-40, REST[k]!, glide(f, T.teen + [0, 11, 23][k]!, 22)) : mix(REST[k]!, EDGE, f >= T.dock ? 1 : hand(f, T.roll - 4, T.dock + 9) / hand(T.dock, T.roll - 4, T.dock + 9))) }));
const own = convoy({ path: [[-600, OWN], [2400, OWN]], wide: 140, cars: small.map((c) => ({ ...c, c: "accent" })), head: (f) => 600 + mix(-40, EDGE, f >= T.home ? 1 : hand(f, T.alag - 3, T.home + 7) / hand(T.home, T.alag - 3, T.home + 7)) });
const stop = (x: number, y: number, f: number, row: number, at: number, hits: number[] = []) => (x > EDGE + 20 && x < EDGE + 60 && Math.abs(y - row) < 90 ? mix(LOW, FULL + 2.2 * beat(f, hits), ease((f - at - (Math.abs(y - row)) / 24) / 6)) : 0);
const three = (x: number, y: number, f: number): State => {
  const min = LOW;
  const lines = Math.max(...ROW.map((q, k) => Math.max(line(x, y, f, q, 24, T.track + [0, 7, 15][k]!, 22), stop(x, y, f, q, 0, [T.dock]))));
  const born = ROW.map((q, k) => { const part = Math.round((y - q) / 20); return x < 60 && Math.abs(part) <= 3 && !(k === 1 && part === 0) && !(k === 2 && Math.abs(part) === 1) ? mix(LOW, FULL, ease((f - T.track - [0, 7, 15][k]!) / 5)) : LOW; });   // where each one comes from: one piece, two, three
  const mine = Math.max(line(x, y, f, OWN, 24, T.alag - 6, 14), stop(x, y, f, OWN, T.alag - 2, [T.home]));
  return over({ r: Math.max(min, lines, ...born) }, { r: mine, c: "accent" }, ...trains.map((t) => t(x, y, f, min, FULL)), own(x, y, f, min, FULL));
};

// ---- five: the answer comes back the way the announcement went out
export const REPLY = { font: face, wght: 890, size: 378, x: 80, y: 766, align: "l" as const, pairs: { Re: -0.0159, ep: -0.0529, pl: -0.0635, ly: -0.0635 } };
const HERE: [number, number] = [970, 950], says = textSource("Reply", { ...REPLY, soft: 16 });
const echo = [T.reply, T.reply + 13].map((at) => ripple({ at, x: HERE[0], y: HERE[1], speed: 34, width: 96, reach: 2300 }));
const answer = (x: number, y: number, f: number): State => {
  const call = Math.max(...echo.map((e) => e(x, y, f))), near = clamp((Math.abs(y - 800) - 200) / 160);      // the rings stay clear of the word
  return none(Math.max(mix(LOW, 8.2, call * near), FULL * says(x, y, f)));
};

// ---- six: the time table, and the name in it
const LINES = Array.from({ length: 7 }, (_, k) => 690 + k * 120);
/** The trains are still on their way, each line a little later; on "table" they stand in columns. */
const plan = LINES.map((y, k) => convoy({ path: [[-3000, y], [3000, y]], wide: 60, cars: [280, 140, 300, 280, 140, 300].map((len) => ({ len, gap: 100, c: k === 6 ? "accent" : undefined })), head: (f) => 3000 + 2020 - (120 + k * 85) * (1 - hand(f, T.table - 12, T.table + 24)) }));
const table = (x: number, y: number, f: number): State => (y < 612 ? none(LOW) : over({ r: LINES.some((q) => Math.abs(y - q) < 10) ? 4.6 : LOW, c: Math.abs(y - LINES[6]!) < 10 ? "accent" : undefined }, ...plan.map((p) => p(x, y, f, LOW, FULL))));
export const MAIL = { font: face, wght: 830, size: 426, x: 78, y: 430, align: "l" as const, pairs: { Ma: -0.0329, il: -0.0187 } }, INFRA = { ...MAIL, x: 76, y: 770, pairs: { in: -0.0094, nf: 0.0141, fr: -0.0141, ra: -0.0047 } };
const mail = textSource("Mail", { ...MAIL, soft: 16 }), infra = textSource("infra", { ...INFRA, soft: 16 });
const HOME = 1370, last = convoy({ path: [[-600, HOME], [2400, HOME]], wide: 140, cars: small.map((c) => ({ ...c, c: "accent" })), head: (f) => 600 + mix(-40, EDGE, f >= T.works ? 1 : hand(f, T.url, T.works + 14) / hand(T.works, T.url, T.works + 14)) });
/** The last movement: something small comes back along the line. */
const answered = (x: number, y: number, f: number) => (f > T.works + 6 && Math.abs(y - HOME) < 10 && x < 620 ? 3.4 * Math.max(0, 1 - Math.abs(x - 660 + (f - T.works - 6) * 26) / 90) : 0);
const name = (x: number, y: number, f: number): State => {
  const edge = LOW * Math.max(ease((210 - y) / 130), ease((y - 1250) / 120));
  if (y > 1250) return over(none(edge), { r: Math.max(line(x, y, f, HOME, 0, T.name + 10, 20) + answered(x, y, f), stop(x, y, f, HOME, T.name + 8, [T.works])), c: "accent" }, last(x, y, f, edge, FULL));
  if (y > 960) return none(0);
  return none(Math.max(edge, FULL * Math.max(mail(x, y, f), infra(x, y, f))));
};

const big = 116, text = { x: L, align: "l" as const, wght: 700, track: -0.02 };
const lines = [
  { say: "Yatri", in: 0, out: T.go, y: 452, size: 172, cut: true }, { say: "kripya", in: 21, out: T.go, y: 628, size: 172 }, { say: "dhyan dein.", in: [33, 44], out: T.go, y: 804, size: 172 },
  { say: "Cold email", in: [59, 71], out: 104, y: 404, size: big }, { say: "express,", in: 84, out: 104, y: 528, size: big },
  { say: "ek hi domain se,", in: [106, 113, 121, 132], out: 198, y: 404, size: big }, { say: "poori list.", in: [145, 156], out: 198, y: 528, size: big },
  { say: "Saath mein", in: [201, 214], out: T.yeh - 2, y: 404, size: big }, { say: "invoice ke dibbe.", in: [230, 240, 246], out: T.yeh - 2, y: 528, size: big, color: "accent" },
  { say: "Aur yeh...", in: [288, 295], out: 384, y: 404, size: big },
  { say: "yard ki taraf", in: [337, 343, 346], out: 384, y: 1148, size: big }, { say: "mod di gayi hai.", in: [357, 361, 365, 369], out: 384, y: 1270, size: big },
  { say: "Invoice bhi.", in: [390, 399], out: T.nayi, y: 1148, size: big, color: "accent" },
  { say: "Nayi", in: 430, out: T.teen - 2, y: 404, size: 140 }, { say: "vyavastha.", in: 441, out: T.teen - 2, y: 538, size: 140 },
  { say: "Inbox", in: 449, out: T.reply, x: 1002, align: "r" as const, y: 632, size: 76 },
  { say: "Teen chhoti", in: [466, 477], out: 505, y: 404, size: big }, { say: "trainein.", in: 489, out: 505, y: 528, size: big },
  { say: "Har ek ka apna", in: [507, 513, 520, 528], out: 566, y: 404, size: big }, { say: "sending domain.", in: [540, 550], out: 566, y: 528, size: big },
  { say: "Time pe.", in: [568, 576], out: T.alag + 1, y: 470, size: 172 },
  { say: "Invoice alag.", in: [T.alag + 2, T.alag + 10], out: T.reply, y: 470, size: 150, color: "accent" },
  { say: "aaya hai!", in: [632, 640], out: T.table, y: 1152, size: 116 },
  { say: "Yeh time table", in: [652, 661, 670], out: T.name, y: 470, size: 132 },
  { say: "banata hai.", in: [705, 718], out: 727, y: 1044, size: 92 }, { say: "mailinfra.co", in: 729, out: T.end, y: 1044, size: 92 },
  { say: "Free mein start karo.", in: [728, 734, 740, 749], out: T.end, y: 1146, size: 74 }, { say: "Paise tab, jab kaam kare.", in: 760, out: T.end, y: 1232, size: 74 },
].map((s) => ({ ...text, ...s }));
const room = roomFor(lines, face);
export const film: Film = {
  id: "255-hinglish-dot-field", frames: T.end, rest_from: 760, face, dots: COLS * ROWS,
  look: { ground: "#F4B721", dot: "#1E1B2E", accent: "#1748D8" },
  start: live(board(grid({ cols: COLS, rows: ROWS, gap: GAP, dot: LOW }), [
    { at: 0, state: announce },
    { at: T.go - 2, by: sweep({ at: T.go - 2, len: 13 }), state: depart },
    { at: T.yard, state: (x, y, f) => over(points(x, y, f), yard(x, y, f)) },
    { at: T.nayi, by: sweep({ at: T.nayi, len: 17, soft: 60 }), state: calm },
    { at: T.teen - 2, state: three },
    { at: T.reply, by: lightSource({ x: HERE[0], y: HERE[1], r: (f) => (f - T.reply) * 90, soft: 130 }), state: answer },
    { at: T.table, by: sweep({ at: T.table, len: 15 }), state: table },
    { at: T.name, by: sweep({ at: T.name, len: 17 }), state: name },
  ]), (d, _, f) => ({ ...d, r: d.r * (d.c === "accent" ? 1.06 : 1) * (1 - room(d.x, d.y, f)) })),
  turns: [],
  says: lines,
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
    { f: SET + 1, s: "rim", db: -21 }, { f: T.yeh + 12, s: "air", len: 26, db: -27 }, ...[0, 1, 2, 3].map((k) => ({ f: cut(k) + 2, s: "thud", note: ["D3", "C3", "A2", "D2"][k], db: -19 + (k === 3 ? 3 : 0) })),
    { f: 391, s: "tap", note: "A3", db: -24 }, ...[0, 1, 2].map((k) => ({ f: T.drain + k * 4 + 2, s: "tick", note: "D4", db: -25 })), { f: T.drain + 17, s: "tom", note: "D2", db: -20 },
    { f: T.nayi + 8, s: "air", len: 20, db: -27 }, ...[0, 11, 23].map((d, k) => ({ f: T.teen + d + 8, s: "tap", note: ["D4", "F#4", "A4"][k], db: -23 })),
    ...[0, 7, 15].map((d, k) => ({ f: T.track + d + 18, s: "tick", note: ["D4", "F#4", "A4"][k], db: -27 })),
    { f: T.dock, s: "tap", note: "D4", db: -20 }, { f: T.dock, s: "tap", note: "F#4", db: -23 }, { f: T.dock, s: "tap", note: "A4", db: -23 }, { f: T.home, s: "pluck", note: "D5", db: -22 },
    { f: T.reply, s: "pluck", note: "D4", db: -24 }, { f: T.reply + 13, s: "pluck", note: "A4", db: -22 },
    { f: T.table + 7, s: "air", len: 18, db: -29 }, ...[0, 8, 16, 24].map((d) => ({ f: T.table + 5 + d, s: "tick", note: "D4", db: -29 })), { f: T.name + 10, s: "tap", note: "D3", db: -20 },
    { f: T.url - 24, s: "tap", note: "A3", db: -26 }, { f: T.works, s: "pluck", note: "D5", db: -25 }, { f: T.works + 9, s: "tick", note: "A4", db: -29 },
  ],
};
