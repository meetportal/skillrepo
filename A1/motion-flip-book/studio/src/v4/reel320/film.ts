import { clamp, draw, envelope, Film, fit, houseForm, Item, mix, Pt, run, shape, shot, slab, text, trail } from "../kits/flip-book";

/** A short story. The first chapter is all over the place and ends early; the pages that are left are the product. Shut, the book is the envelope from its first page. */
const W = 900, H = 700, book = { bound: "top" as const, w: W, h: H, blank: 0, thick: 2.8 };
const G = 462, LAB = 534;   // ground line of the drawings, base line of the names under it
const T = { open: 22, great: 76, kind: 117, fly: 156, report: 242, nobody: 300, end: 346, twist: 392, separate: 448, few: 501, more: 531, ready: 564, reply: 591, tbc: 638, offer: 702, shut: 750, lift: 806, last: 840 };

// the three places, the same in the whole book
const ground = () => draw(slab(W - 90, 9), { x: W / 2, y: G });
const names = () => [text("main domain", { x: 48, y: LAB, size: 50, align: "l" }), text("inbox", { x: W - 48, y: LAB, size: 50, align: "r" })];
const main = (shut = false) => draw(houseForm(210, 250, !shut), { x: 165, y: G, weight: 11, inside: shut ? "ink" : "paper" });
const mail = (x: number, y: number, s = 1, rot = 0, second = false) => draw(envelope(124, 82), { x, y, s, rot, weight: second ? 9 : 9, inside: second ? "second" : "paper" });
const wall = () => draw(slab(30, 400), { x: 655, y: G - 200 });
const BASE = [392, 492, 592];
const home = (i: number, u: number) => (u <= 0 ? [] : [draw(houseForm(84, 104 * u), { x: BASE[i]!, y: G, weight: 9, inside: "second" })]);
const stack = (n: number): Item[] => Array.from({ length: n }, (_, i) => mail(790, G - 46 - i * 30, 1, 0, true));

const along = (p: Pt[], u: number): Pt => { const k = clamp(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(k)); return [mix(p[i]![0], p[i + 1]![0], k - i), mix(p[i]![1], p[i + 1]![1], k - i)]; };
/** Out of the door, up, one loop for the joy of it, down at the inbox. */
const way: Pt[] = Array.from({ length: 61 }, (_, i) => { const u = i / 60, l = clamp((u - 0.28) / 0.46), a = l * l * (3 - 2 * l) * 2 * Math.PI, x = mix(190, 790, u) + 95 * Math.sin(a), y = G - 46 - 245 * Math.sin(Math.PI * Math.pow(u, 0.85)) - 52 * (1 - Math.cos(a)); return [x, y]; });
const flight = (u: number): Item[] => { const k = Math.round(u * 60), [x, y] = way[k]!, q = way[Math.min(60, k + 1)]!, o = way[Math.max(0, k - 1)]!, tilt = clamp(Math.atan2(q[1] - o[1], Math.abs(q[0] - o[0]) + 14) * 40, -26, 26); return [ground(), names(), k > 4 ? draw(trail(way.slice(0, k - 2), 14, 16), { x: 0, y: 0, weight: 6 }) : [], mail(x, y, mix(0.45, 1, clamp(u * 7)), u > 0.97 ? 0 : tilt), main()]; };
/** One after another they fly against the wall and fall on the heap. */
const HEAP: [number, number, number][] = [[560, G - 44, -5], [436, G - 46, 8], [500, G - 104, -12], [590, G - 122, 17], [420, G - 122, -20], [520, G - 176, 6]];
const refused = (i: number, n: number): Item[] => [ground(), names(), wall(), ...HEAP.flatMap(([hx, hy, r], k) => { const t = (i - k * ((n - 9) / 5)) / 8; if (t <= 0) return []; const a = clamp(t / 0.5), b = clamp((t - 0.5) / 0.5); return [b > 0 ? mail(mix(578, hx, b), mix(G - 300 + k * 18, hy, b * b), 1, r * b) : mail(mix(190, 578, a), mix(G - 60, G - 300 + k * 18, Math.pow(a, 0.6)), mix(0.45, 1, clamp(a * 3)), -10 * (1 - a))]; }), main()];
/** From the small houses, n of them, a little way out. */
const trains = (n: number, done: number): Item[] => [ground(), names(), main(), ...BASE.slice(0, n).map((x, i) => draw(trail(Array.from({ length: 21 }, (_, k) => [mix(x, mix(x, 740, 0.66), (k / 20) ** 1.3), mix(G - 125, G - 262 - (2 - i) * 54, Math.sin((k / 20) * Math.PI / 2))] as Pt), 12, 14), { x: 0, y: 0, weight: 6, ink: "second" })), ...BASE.slice(0, n).map((x, i) => mail(mix(x, 740, 0.78), G - 268 - (2 - i) * 54, 0.9, -6, true)), BASE.map((_, i) => home(i, 1)), stack(done)];
/** The answer comes out of the inbox and gets as large as the hero on the first page. */
const reply = (u: number): Item[] => { const v = u * u * (3 - 2 * u); return [u < 0.5 ? [ground(), names(), main(), BASE.map((_, i) => home(i, 1)), stack(3)] : [], draw(envelope(400, 262), { x: mix(790, W / 2, v), y: mix(G - 120, 350, v) - 150 * Math.sin(Math.PI * v), s: mix(0.28, 1, v), rot: 9 * Math.sin(Math.PI * v), weight: mix(8, 15, v), inside: "pale" })]; };
const LEAD = 1.1;
/** A word on a page of its own, as wide as the page allows, in the middle of the page whatever its length. */
const say = (a: string, width = 800, y = 366): Item[] => { const size = Math.min(210, fit(a, width, undefined, -8)), n = a.split("\n").length; return [text(a, { x: W / 2, y: y + size * (0.36 - ((n - 1) * LEAD) / 2), size, lead: LEAD, track: -8 })]; };

const FLY = 32, NO = 20, SEP = 15, REP = 14;
export const film: Film = {
  id: "320-english-flip-book", frames: T.last,
  look: { ground: "#BDD9EA", cover: "#F58220", paper: "#FCF1DC", ink: "#1C1815", second: "#F58220", pale: "#8FC4E2" },
  book,
  cover: { front: say("A short\nstory.", 790), inside: say("Our hero,", 790, 390), backInside: [say("Pay only\nwhen it\nworks.", 600, 290)], back: [draw(shape([[-460, 0], [0, 395], [460, 0]], false), { x: W / 2, y: -14, weight: 17 }), say("Mailinfra.co", 850, 560)] },
  leaves: [
    { front: [draw(envelope(400, 262), { x: W / 2, y: 245, weight: 15 }), text("a cold email.", { x: W / 2, y: 522, size: 98 })], back: say("Great\nsubject line.") },
    { front: [draw(shape([[-150, 130], [-150, -130], [150, -130], [150, 130]]), { x: W / 2, y: 290, weight: 15, inside: "paper" }), draw(slab(200, 26), { x: W / 2, y: 225 }), draw(envelope(400, 262, 0.5), { x: W / 2, y: 430, weight: 15, inside: "paper" })], back: say("Kind\nwords.", 700) },
    { front: [draw(shape([[-150, 200], [-150, -200], [150, -200], [150, 200]]), { x: W / 2, y: 250, weight: 15, inside: "paper" }), draw(slab(200, 26), { x: W / 2, y: 115 }), ...[175, 215, 255].map((y, i) => draw(slab([200, 200, 120][i]!, 9), { x: W / 2 - [0, 0, 40][i]!, y })), draw(envelope(400, 262, 0.5), { x: W / 2, y: 430, weight: 15, inside: "paper" })] },
    ...run(FLY, (u) => ({ front: flight(u) })),
    { front: flight(1), back: say("One spam\nreport later,") },
    ...run(NO, (_, i) => ({ front: refused(i, NO), ...(i < NO ? { back: say("nobody’s\nmail gets\nthrough.", 680) } : {}) })),
    { front: refused(99, NO) },
    { front: say("The end.", 790, 330), back: say("of chapter\none.") },
    ...run(SEP, (_, i) => ({ front: [ground(), names(), main(), BASE.map((_x, k) => home(k, clamp((i - 1 - k * 4) / 4)))], back: [text("Separate\ndomains,", { x: W / 2, y: 290, size: 136, lead: LEAD, track: -8 }), text("for cold email only.", { x: W / 2, y: 555, size: 64 })] })),
    { front: trains(0, 0), back: say("A few.", 560) },
    { front: trains(1, 0), back: say("A few\nmore.", 620) },
    { front: trains(2, 1), back: say("Ready.", 800) },
    { front: trains(3, 3) },
    ...run(REP, (u) => ({ front: reply(u) })),
    { front: [reply(1), text("a reply.", { x: W / 2, y: 610, size: 104 })], back: say("To be\ncontinued") },
    { front: say("on a call.", 790, 300), back: say("Start free.", 790, 390) },
  ],
  turns: [
    { at: T.open, how: "open", len: 20 }, { at: T.great, how: "turn", len: 13 }, { at: T.kind, how: "turn", len: 13 }, { at: T.fly, how: "turn", len: 11 },
    { at: T.fly + 9, how: "flick", n: FLY, len: 74 }, { at: T.report, how: "turn", len: 12 }, { at: T.nobody, how: "flick", n: NO, len: 44 },
    { at: T.end, how: "turn", len: 11 }, { at: T.twist, how: "peek", to: 0.24, len: 12, hold: 10, then: "over" },
    { at: T.separate, how: "flick", n: SEP, len: 30, run: "brake" }, { at: T.few, how: "turn", len: 15 }, { at: T.more, how: "turn", len: 15 }, { at: T.ready, how: "turn", len: 13 },
    { at: T.reply, how: "flick", n: REP + 1, len: 30, run: "brake" }, { at: T.tbc, how: "turn", len: 13 }, { at: T.offer, how: "turn", len: 12 }, { at: T.shut, how: "close", len: 18 }, { at: T.lift, how: "lift", to: 0.07, len: 9, hold: 3 },
  ],
  camera: [
    { at: 0, v: shot({ book }, "below", 0.86, 850), tilt: 16, rot: -6 }, { at: 0, v: shot({ book }, "spread", 0.93, 826), tilt: 18, rot: 0, len: 32, curve: "hand" },
    { at: T.fly + 2, v: [-205, 320, 1.62], tilt: 10, rot: 0, len: 22, curve: "hand" }, { at: T.fly + 26, v: [170, 320, 1.5], len: 46, curve: "hand" }, { at: T.report - 6, v: shot({ book }, "spread", 0.93, 826), tilt: 18, rot: 0, len: 24, curve: "hand" },
    { at: T.end + 2, v: shot({ book }, "below", 0.98, 800), tilt: 38, rot: 4, len: 30, curve: "hand" }, { at: T.end + 28, v: shot({ book }, "below", 1.02, 790), len: 22, curve: "even" }, { at: T.twist + 14, v: shot({ book }, "spread", 0.93, 826), tilt: 18, rot: 0, len: 26, curve: "hand" },
    { at: T.reply - 4, v: shot({ book }, "below", 1.06, 860), tilt: 14, rot: 0, len: 22, curve: "hand" }, { at: T.tbc - 4, v: shot({ book }, "spread", 0.93, 826), tilt: 18, rot: -3, len: 24, curve: "hand" },
    { at: T.shut, v: shot({ book }, "above", 0.92, 820), tilt: 14, rot: 0, len: 24, curve: "hand" }, { at: T.shut + 24, v: shot({ book }, "above", 0.97, 820), len: 66, curve: "even" },
  ],
  rest_from: T.shut + 15,
  bed: [{ from: 0, to: T.report + 4, chord: ["D3", "A3", "F#4"], db: -40, fade: 24, fall: 10 }, { from: T.report, to: T.end + 6, chord: ["B2", "F#3", "D4"], db: -41, fade: 14, fall: 8 }, { from: T.separate - 4, to: T.reply + 8, chord: ["G2", "D3", "B3"], db: -40, fade: 24, fall: 20 }, { from: T.reply - 4, to: T.last, chord: ["D3", "A3", "F#4", "A4"], db: -40, fade: 24 }],
  sounds: [
    ...[0, 1, 2, 3, 4, 5].map((k) => ({ f: T.nobody + 12 + k * 4.6, s: "tap", note: ["D4", "B3", "A3", "F#3", "E3", "D3"][k]!, db: -24 })),
    { f: T.end + 9, s: "deep", note: "D2", db: -18 }, { f: T.twist, s: "stretch", note: "A3", to: "D4", len: 14, db: -34 },
    ...[0, 1, 2].map((k) => ({ f: T.separate + 7 + k * 6, s: "pop", note: ["D4", "F#4", "A4"][k]!, db: -25 })),
    { f: T.few + 13, s: "pluck", note: "D4", db: -28 }, { f: T.more + 13, s: "pluck", note: "F#4", db: -28 }, { f: T.ready + 11, s: "pluck", note: "A4", db: -27 }, { f: T.reply + 25, s: "glass", note: "D5", db: -24 },
  ],
};
