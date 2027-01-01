// Some assembly required: an @ of equal circles, one small part left over, and the i that was waiting for it.
import { arcband, bar, bounds, box, CURVES, cut, disc, Film, Item, P, rails, ring, scaffold, setLine, Shape, solids, widthOf, word } from "../kits/guide-lines";

// word starts, from the waveform
const T = { some: 28, assembly: 42, doNot: 81, main: 111, people: 139, fit: 191, first: 233, next: 254, small: 303, parts: 316, easy: 338, now: 376, slowly: 411, bored: 448, right: 498, only: 512, press: 547, send: 559, or: 610, skip: 618, mail: 650, arrives: 672, assembled: 685, start: 711, co: 749 };

const LEFT = 84;
const size = (say: string, width: number) => (1000 * width) / setLine(say, "spartan", 1000).width;

// ---- cold email, and the tray its parts lie in
const H = 180;
const cold = word("cold", { x: LEFT - 6, y: 800, height: H }), email = word("email", { x: LEFT - 6, y: 1130, height: H });
const all = [...cold.parts.map((p) => ({ ...p, key: `c.${p.id}` })), ...email.parts.map((p) => ({ ...p, key: `e.${p.id}` }))];
const tall = (s: Shape) => { const b = bounds(s); return b[3] - b[1]; };
const O = all.find((p) => p.key === "c.2.bowl")!, L = all.find((p) => p.key === "c.3.stem")!;
const round = ["c.1.bow", "c.2.bowl", "c.4.bowl", "e.1.bow", "e.3.bowl"], arch = ["e.2.arch1", "e.2.arch2"];
const bars = all.filter((p) => p.kind === "bar" && p.name !== "bar").sort((a, b) => tall(b.shape) - tall(a.shape));
const STEP = 95;
const SHELF = [850, 1120, 1530];
const spot = (key: string): P => {
  const p = all.find((q) => q.key === key)!, b = bounds(p.shape), w = b[2] - b[0], h = b[3] - b[1];
  const r = round.indexOf(key), a = arch.indexOf(key), n = bars.findIndex((q) => q.key === key);
  if (r >= 0 && r < 3) return [LEFT + w / 2 + r * 244, SHELF[0]! - h / 2];
  if (r >= 3) return [LEFT + H / 2 + (r - 3) * 244, SHELF[1]! - h / 2];
  if (a >= 0) return [LEFT + 2 * 244 + w / 2 + a * (w + 24), SHELF[1]! - h / 2 - (a ? 0 : 0)];
  if (n >= 0) return [LEFT + w / 2 + n * STEP, SHELF[2]! - h / 2];
  if (p.name === "bar") return [LEFT + bars.length * STEP + w / 2, SHELF[2]! - h / 2];
  return [LEFT + bars.length * STEP + w / 2, SHELF[2]! - 120];
};
const FALL = T.some + 2, order = [...all].sort((a, b) => spot(a.key)[1] - spot(b.key)[1] || spot(a.key)[0] - spot(b.key)[0]).reverse();
const OFF = T.doNot - 9;
const tray: Item[] = all.filter((p) => p !== O && p !== L).map((p) => {
  const to = spot(p.key), k = order.indexOf(p), at = FALL + Math.round(k * 0.7), n = Math.round(((to[0] - LEFT) / 900) * 5), dx = to[0] - p.shape.mid[0], b = bounds(p.shape), dy = to[1] - (b[1] + b[3]) / 2, mx = (b[0] + b[2]) / 2;
  return { id: p.key, solid: p.shape, at: -6 + p.letter, len: 12, fill: p.kind === "dot" ? "grow" : p.kind === "bar" ? "wipe" : "sweep", from: p.from, to: p.to, about: p.shape.mid, pivot: [mx, (b[1] + b[3]) / 2], move: [{ at, len: 20, x: dx + p.shape.mid[0] - mx, y: dy, curve: "glide" }, { at: OFF + n, len: 11, y: dy + 1500, curve: "fall" }], out: { at: OFF + n + 11, how: "cut" } };
});

// ---- do not
const S: P = [540, 884], SR = 396, SW = 74;

// ---- the at sign: everything is the measure U
const U = 112, G = 2 * U / 0.76, W = G * 0.24, X = 540, Y = 800, PIN = 22, FLOOR = 1276;
const hole = disc(X + 3 * U, Y, PIN);
const outerAll = cut(arcband(X, Y, 3 * U, W, 50 - 360, 0), hole), hookAll = cut(arcband(X + 2 * U, Y, U, W, -0.4, 180), hole);
const UP = Y - 184;
const TAG = Y + 380 / 1.72;
const DROP = FLOOR - (Y + 3 * U + W / 2);

// ---- the name
const NAME = 900, probe = word("Mailinfra.co", { x: 0, y: 0, height: 100 }), h = (100 * NAME) / probe.right;
const name = word("Mailinfra.co", { x: LEFT, y: FLOOR, height: h });
const DOT = name.parts.find((p) => p.id === "5.dot")!;
const dotR = h * 0.24 * 0.6;
const REST: P = [789, FLOOR - PIN];
const AIM = DOT.shape.mid;
// two lines set so that a word space of each stands exactly over the i that has no dot: the part falls through both
const gapAt = (say: string, left: string, share = 0.5) => { const g = setLine(say, "spartan", 1000), n = left.split(" ").length, mid = g.words[n - 1]!.x1 + (g.words[n]!.x0 - g.words[n - 1]!.x1) * share; return (1000 * (AIM[0] - LEFT)) / mid; };
const FREE = gapAt("Start free", "Start"), PAY = gapAt("Pay only when it works", "Pay only", 0.66);
const DROPAT = 779

// three places of the camera; text is given in pixels of the picture and put where that camera shows it so
type Cam = [number, number, number];
const PAGE: Cam = [540, 960, 1], NEAR: Cam = [540, Y, 456 / (3 * U)], WHOLE: Cam = PAGE, CLOSE: Cam = [X + U, Y + 130 / 1.72, 1.72];
const head = (id: string, say: string, at: number, out: number, { cam = PAGE, ...o }: Partial<Item> & { cam?: Cam } = {}): Item => { const [x, y, z] = cam, q = { x: o.align === "r" ? 996 : LEFT, y: 400, size: 130, ...o }; return { id, say, len: 8, at, out: { at: out, len: 5 }, ...q, x: x + (q.x - 540) / z, y: y + (q.y - 960) / z, size: q.size / z }; };
// a line that stands on the floor with the lost part as its full stop
const floorLine = (id: string, say: string, px: number, at: number, out: number, len = 5): Item => ({ id, say, x: REST[0] - PIN - 14, y: FLOOR, size: px, align: "r", len: 8, at, out: { at: out, len }, with: "man" });
const SEND = T.send + 7, LAND = SEND + 28, DOCK = T.co + 12, IN = T.mail + 7, HALT = IN + 16;
// pressed, then it takes off; the ring is not pinned and comes down
const leap = (y = 0, at = SEND + 14): NonNullable<Item["move"]> => [{ at: SEND, len: 3, y: 18, curve: "soft" }, { at: SEND + 3, len: 9, y: -1240, curve: "fall" }, { at, len: 10, y, curve: "fall" }];
// the frame on which the arriving block meets the lost part
const KICK = Array.from({ length: 16 }, (_, i) => IN + i).find((f) => LEFT + 1150 * (1 - CURVES.glide(f, IN, HALT - IN)) < REST[0] + PIN)!;
const SKIP1 = T.people, SKIP2 = 184, SKIP3 = T.skip + 4;
const block = (id: string, letters: number[], from: number, at: number, len: number, g: string): Item[] => [{ id: g, group: true, move: [{ at: 0, len: 0, x: from }, { at, len, x: 0, curve: "fall" }], with: "name" }, ...solids(name, { id, at, step: 0, fill: "cut", only: letters, with: g, set: true }).filter((i) => i.id !== `${id}.3.dot`)];

export const film: Film = {
  id: "300-english-guide-lines", frames: 840,
  look: { ground: "#E4E0D6", line: "#85827B", ink: "#2F3036", solid: "#1E34C4", font: "spartan" },
  vars: {
    wide: [{ at: 0, v: U - 5 }, { at: T.first - 2, v: U + W / 2, len: 13, curve: "hand" }],
    open: [{ at: 0, v: 0 }, { at: T.first - 2, v: U - W / 2, len: 13, curve: "hand" }],
    // the ring and the bar that are taken out of the tray
    ox: [{ at: 0, v: O.shape.mid[0] }, { at: FALL + 4, v: spot(O.key)[0], len: 20, curve: "glide" }, { at: OFF, v: S[0], len: 18, curve: "glide" }],
    oy: [{ at: 0, v: O.shape.mid[1] }, { at: FALL + 4, v: spot(O.key)[1], len: 20, curve: "glide" }, { at: OFF, v: S[1], len: 18, curve: "glide" }],
    or: [{ at: 0, v: (H * 0.76) / 2 }, { at: OFF, v: SR, len: 18, curve: "glide" }],
    ow: [{ at: 0, v: H * 0.24 }, { at: OFF, v: SW, len: 18, curve: "glide" }],
  },
  items: [
    // 1 the title page
    ...rails(cold, { id: "r1", at: -20, from: -10, to: 1090, only: ["base", "x"], out: { at: FALL - 2 } }), ...rails(email, { id: "r2", at: -16, from: -10, to: 1090, only: ["base", "x"], out: { at: FALL - 2 } }),
    ...scaffold(cold, { id: "g1", at: -14, step: 2, len: 14, over: 60, out: { at: FALL - 4, len: 6 } }), ...scaffold(email, { id: "g2", at: -12, step: 2, len: 14, over: 60, out: { at: FALL - 2, len: 6 } }),
    head("thanks", "Thanks for choosing", -12, T.some, { size: 96, y: 420 }),
    ...SHELF.map((y, n): Item => ({ id: `shelf${n}`, line: [[LEFT, y], [996, y]], at: FALL + 4 + n * 3, over: 0, out: { at: OFF + 1 } })),
    ...tray,
    { ...head("some", "Some assembly\nrequired.", T.some, OFF, { size: 134, y: 410, lead: 0.98 }), beats: [T.some, T.assembly - 2, 57] },

    // 2 do not use
    { id: "page1", group: true, move: [{ at: SKIP1, len: 10, x: -1180, curve: "glide" }] },
    { id: "signc", circle: [S[0], S[1], SR + SW / 2], start: -45, at: OFF - 2, len: 14, over: undefined, with: "page1", out: { at: T.doNot + 16 } },
    { id: "signd", line: [[S[0] - 280, S[1] - 280], [S[0] + 280, S[1] + 280]], over: 190, at: OFF + 4, len: 10, with: "page1" },
    { id: "O", solid: (v) => ring(v.ox!, v.oy!, v.or!, v.ow!), fill: "sweep", at: -3, len: 12, set: true, with: "page1", out: { at: SKIP1 + 10, how: "cut" } },
    { id: "L", solid: L.shape, fill: "wipe", at: -2, len: 12, out: { at: OFF + 4, how: "cut" }, pivot: L.shape.mid, move: [{ at: FALL + 1, len: 20, x: spot(L.key)[0] - L.shape.mid[0], y: spot(L.key)[1] - L.shape.mid[1] }, { at: OFF - 2, len: 8, y: -1500, curve: "fall" }] },
    { id: "slash", solid: bar([S[0] - 274, S[1] - 274], [S[0] + 274, S[1] + 274], SW), fill: "wipe", from: 45, at: T.doNot + 8, len: 7, with: "page1" },
    head("use", "Do not use", T.doNot, 840, { size: 150, y: 376, with: "page1", beats: [T.doNot, T.doNot + 7, 96] }),
    { id: "main", say: "main", x: S[0] + 134, y: S[1] - 108, size: 96, align: "c", at: T.main - 4, with: "page1" },
    { id: "domain", say: "domain", x: S[0] - 132, y: S[1] + 176, size: 96, align: "c", at: T.main + 8, with: "page1" },

    // 3 people skip this page
    { id: "page2", group: true, move: [{ at: 0, len: 0, x: 1180 }, { at: SKIP1, len: 10, x: 0, curve: "glide" }, { at: SKIP2, len: 8, x: -1180, curve: "fall" }] },
    { id: "edge2", line: [[-50, -40], [-50, 1960]], at: 0, with: "page2" },
    { id: "margin", line: [[LEFT, -40], [LEFT, 1960]], at: 0, with: "page2" },
    ...[0, 1, 2, 3].map((n): Item => ({ id: `lay${n}`, line: [[-50, 560 + n * 216], [1100, 560 + n * 216]], at: 0, with: "page2" })),
    { id: "people", say: "People\nskip\nthis\npage.", x: LEFT, y: 560, size: 250, lead: 216 / 250, how: "cut", at: SKIP1, with: "page2", out: { at: SKIP2 + 8, how: "cut" } },
    ...[0, 1, 2].map((n): Item => ({ id: `flick${n}`, line: [[1130, -40], [1130, 1960]], at: SKIP2, len: 1, move: [{ at: SKIP2 + n * 3, len: 8, x: -1200, curve: "even" }], out: { at: SKIP2 + 8 + n * 3, how: "cut" } })),

    // 4 the manual: three equal circles on one axis
    { id: "man", group: true, move: [{ at: SKIP3, len: 11, x: -1180, curve: "glide" }] },
    { id: "axis", line: [[X - 3 * U, Y], [X + 3 * U, Y]], over: 220, grow: "mid", at: T.fit + 1, len: 10, with: "man", trim: { at: T.now - 4, len: 14, over: 60 } },
    ...[-2, 0, 2].map((n, i): Item => ({ id: `eq${i}`, circle: [X + n * U, Y, U], start: 180, compass: true, at: [T.fit + 1, 197, 203][i]!, len: 12, with: "man", out: n === -2 ? { at: T.next - 4 } : undefined })),
    ...[-1, 1].map((n): Item => ({ id: `in${n}`, circle: [X, Y, U + (n * W) / 2], start: 180, at: 228 + n * 2, len: 12, with: "man", out: { at: T.next + 2 } })),
    // three domains, solid, equal, apart; the middle one opens and is the bowl of the letter
    ...[-2, 2].map((n, i): Item => ({ id: `ball${i}`, solid: disc(X + n * U, Y, U - 5), fill: "flood", at: [199, 211][i]!, len: 10, set: true, with: "man", out: { at: T.first - 1, len: 8, how: "grow" } })),
    { id: "ball", solid: (v) => (v.open! < 1 ? disc(X, Y, v.wide!) : ring(X, Y, (v.wide! + v.open!) / 2, v.wide! - v.open!)), fill: "flood", at: 205, len: 10, set: true, with: "man", out: { at: T.first + 12, how: "cut" } },
    ...[-2, 0, 2].map((n, i): Item => ({ id: `dom${i}`, say: "domain", x: X + n * U, y: Y + 21 / NEAR[2], size: 78 / NEAR[2], align: "c", how: "cut", tone: "ground", at: [205, 211, 217][i]!, with: "man", set: true, out: { at: T.first - 2, how: "cut" } })),
    head("fit", "Fit the\nsending domains\nfirst.", T.fit, T.next - 5, { cam: NEAR, size: 128, y: 372, lead: 0.96, with: "man", beats: [T.fit, 200, 207, 216, T.first - 1] }),
    { id: "bowl", solid: ring(X, Y, U, W), fill: "cut", with: "hop", at: T.first + 12 },
    { id: "stem", solid: bar([X + U, Y - U - W / 2], [X + U, Y + 0.6], W), fill: "wipe", from: -90, at: 246, len: 9, with: "hop" },
    { id: "foot", solid: bar([X + U, Y], [X + U, Y + U + W / 2], W), fill: "wipe", from: 90, at: 250, len: 7, with: "hop", out: { at: T.only + 8, len: 10, how: "wipe" } },
    ...[-1, 1].map((n): Item => ({ id: `st${n}`, line: [[X + U + (n * W) / 2, Y + U + W / 2], [X + U + (n * W) / 2, Y - U - W / 2]], over: 70, at: 241, len: 8, with: "man", out: { at: T.next + 2 } })),


    // 5 small parts
    { ...head("next", "Next, the records.", T.next, T.small - 7, { cam: CLOSE, size: 118, y: 372 }), with: "man", beats: [T.next, 274, 278] },
    ...[-1, 1, 3].map((n, i): Item => ({ id: `drop${n}`, line: [[X + n * U, UP], [X + n * U, TAG - 50 / 1.72]], over: 0, at: 277 + i * 3, len: 12, with: "man", out: { at: n === 3 ? 360 : 325 } })),
    { id: "drop4", line: [[X + 3 * U, TAG + 14 / 1.72], [X + 3 * U, FLOOR]], over: 0, at: 291, len: 10, with: "man", out: { at: 363 } },
    ...[-1, 1].map((n): Item => ({ id: `hole${n}`, solid: disc(X + n * U, Y, PIN - 1.5), tone: "ground", fill: "grow", at: 281 + n * 2, len: 7, set: true, with: "man", out: { at: 340, how: "cut" } })),
    { id: "hole3", circle: [X + 3 * U, Y, PIN], at: 285, len: 8, with: "man", weight: 3, out: { at: T.bored } },
    ...[[-1, T.small - 6], [1, T.parts - 8]].map(([n, at]): Item => ({ id: `pin${n}`, solid: disc(X + n! * U, UP, PIN), fill: "grow", at: 287 + n! * 2, len: 8, set: true, with: "man", move: [{ at: at!, len: 9, y: Y - UP, curve: "fall" }], out: { at: 341, how: "cut" } })),
    ...(["SPF", "DKIM", "DMARC"] as const).map((say, i): Item => ({ id: `rec${i}`, say, x: X + (i * 2 - 1) * U, y: TAG, align: "c", size: 54 / 1.72, at: 283 + i * 3, len: 8, with: "man", out: { at: T.easy - 7, len: 5 } })),
    { ...head("small", "Small parts.", T.small, T.easy - 6, { cam: CLOSE, size: 118, y: 372 }), with: "man", beats: [T.small, T.parts] },
    { ...head("easy", "Easy to lose.", T.easy, T.now - 12, { cam: CLOSE, size: 118, y: 1250 }), with: "man", beats: [T.easy, 346, 350] },
    { id: "floor", line: [[-120, FLOOR], [1200, FLOOR]], at: 331, len: 16, grow: "mid", out: { at: HALT, len: 14 } },
    // the one that gets lost: it falls past its place, jumps twice, rolls off and lies there
    { id: "lost", solid: disc(X + 3 * U, UP, PIN), fill: "grow", at: 291, len: 8, set: true, pivot: [X + 3 * U, UP],
      along: [
        { at: T.easy, len: 15, curve: "fall", path: [[0, UP], [0, FLOOR - PIN]] },
        { at: T.easy + 15, len: 10, arc: [0, 0, 15, 0, -180] }, { at: T.easy + 25, len: 6, arc: [0, 0, 6, 0, -180] },
        { at: T.easy + 31, len: 34, curve: "roll", path: [[X + 3 * U - 42, 0], [REST[0], 0]] },
        // bored
        { at: 474, len: 28, curve: "hand", path: [[0, 0], [-58, 0]] }, { at: 506, len: 24, curve: "hand", path: [[0, 0], [58, 0]] },
        // kicked out of the picture, and back
        { at: KICK, len: 15, curve: "even", path: [REST, [REST[0] - 90, -60]] }, { at: KICK + 16, len: 0, path: [[REST[0] - 90, 0], [AIM[0], 0]] }, { at: DROPAT, len: 18, curve: "fall", path: [[0, -60], [0, AIM[1]]] }, { at: DROPAT + 18, len: 8, curve: "even", path: [[0, 0], [0, -13], [0, 0]] },
      ],
      move: [{ at: KICK + 16, len: 0, s: dotR / PIN }] },

    // 6 warm it up, slowly
    { id: "big", circle: [X, Y, 3 * U], start: 0, turn: "left", compass: true, at: T.now - 6, len: 24, with: "man" },
    head("warm", "Now warm it up.", T.now, T.slowly - 2, { size: 118, y: 376, with: "man", beats: [T.now, 385, 392, 395] }),
    { id: "fall", group: true, pivot: [X, Y], with: "man", move: [...leap(DROP, LAND - 10), { at: LAND, len: 4, y: DROP - 14, curve: "soft" }, { at: LAND + 4, len: 4, y: DROP, curve: "fall" }, { at: LAND + 5, len: 21, x: -960, rot: (-960 / (3 * U + W / 2)) * (180 / Math.PI), curve: "even" }] },
    { id: "hop", group: true, with: "man", move: leap() },
    { id: "outer", solid: outerAll, fill: "sweep", from: 0, to: -310, about: [X, Y], at: T.slowly - 11, len: 134, curve: "even", with: "fall" },
    { ...floorLine("slowly", "Slowly", 114, T.slowly, T.bored - 3), how: "wipe", len: 20 },
    { ...head("bored", "If you're bored,", T.bored, 474, { size: size("you're doing it right.", 906), y: 376 }), with: "man", beats: [T.bored, 453, 459] },
    { ...head("right", "you're doing it right.", 478, T.only - 4, { size: size("you're doing it right.", 906), y: 376 }), with: "man", beats: [478, 484, 491, T.right - 1] },

    // 7 press send
    { ...head("only", "Only then", T.only, T.press - 5, { size: 118, y: 376 }), with: "man", beats: [T.only, 525] },
    ...[-1, 1].map((n): Item => ({ id: `hk${n}`, circle: [X + 2 * U, Y, U + (n * W) / 2], start: 180, turn: "left", at: T.only + 8 + n * 2, len: 16, with: "man", out: { at: T.send + 10 } })),
    { ...head("press", "Press send.", T.press, SEND + 1, { size: 118, y: 376 }), with: "man", beats: [T.press, T.send - 1] },
    { id: "hook", solid: hookAll, fill: "sweep", from: 180, to: -0.4, about: [X + 2 * U, Y], at: T.send - 2, len: 8, with: "hop" },
    { ...head("left", "One left over.", LAND, 840, { size: 118, y: 376, how: "cut" }), with: "man" },
    { id: "see", circle: [REST[0], REST[1], 46], at: LAND + 2, len: 12, with: "man" },

    // 8 skip the manual
    { id: "page3", group: true, move: [{ at: 0, len: 0, x: 1180 }, { at: SKIP3, len: 11, x: 0, curve: "glide" }] },
    { id: "edge3", line: [[-50, -40], [-50, 1960]], at: 0, with: "page3", out: { at: SKIP3 + 12, how: "cut" } },
    { id: "margin3", line: [[LEFT, -40], [LEFT, FLOOR]], at: 0, with: "page3", out: { at: IN - 2, len: 6 } },
    ...[0, 1, 2].map((n): Item => ({ id: `lay3${n}`, line: [[-50, 560 + n * 216], [1100, 560 + n * 216]], at: 0, with: "page3", out: { at: IN - 2 + n, len: 6 } })),
    { id: "skip", say: "Skip\nthe\nmanual.", x: LEFT, y: 560, size: 250, lead: 216 / 250, how: "cut", at: SKIP3, with: "page3", out: { at: IN - 1, len: 4, how: "rise" } },

    // 9 arrives assembled: the name on its own ground, in one piece, with one place free for the a
    { id: "name", group: true, move: [{ at: DOCK, len: 3, x: -7, curve: "soft" }, { at: DOCK + 3, len: 9, x: 0, curve: "hand" }] },
    { id: "slab", group: true, with: "name", move: [{ at: 0, len: 0, x: 1150 }, { at: IN, len: HALT - IN, x: 0, curve: "glide" }] },
    { id: "ground", solid: box(-60, FLOOR + 24, 1400, 760), fill: "cut", at: IN, with: "slab", set: true },
    ...solids(name, { id: "nm", at: IN, step: 0, fill: "cut", only: [1, 2, 3, 4, 5, 6, 7, 8, 9], with: "slab", set: true }).filter((i) => i.id !== "nm.5.dot"),
    { id: "co", group: true, with: "name", move: [{ at: 0, len: 0, x: 420 }, { at: T.co + 2, len: 10, x: 0, curve: "fall" }] },
    ...solids(name, { id: "no", at: T.co + 2, step: 0, fill: "cut", only: [10, 11, 12], with: "co", set: true }),
    head("arrives", "Arrives assembled.", T.arrives - 1, T.start - 5, { size: size("Arrives assembled.", 906), y: 700, beats: [T.arrives - 1, T.assembled - 1] }),
    { id: "wait", with: "name", circle: [AIM[0], AIM[1], dotR], at: T.start + 8, len: 14, weight: 3, out: { at: DROPAT + 18, how: "cut" } },
    head("start", "Start free", T.start, 840, { size: FREE, y: 700, beats: [T.start, 727] }),
    head("pay", "Pay only when it works", 737, 840, { size: PAY, y: 850 }),
    // the plumb line, and down it
    { id: "plumb", line: [[AIM[0], 0], [AIM[0], AIM[1]]], at: DROPAT - 15, len: 13, out: { at: DROPAT + 23, len: 26 } },
  ],
  camera: [{ at: 0, v: PAGE }, { at: T.fit + 1, v: NEAR, curve: "cut" }, { at: T.next - 7, v: CLOSE, len: 20, curve: "hand" }, { at: 364, v: WHOLE, len: 26, curve: "hand" }],
  reads: [{ say: "cold", ids: "c.", from: 8, to: FALL }, { say: "email", ids: "e.", from: 10, to: FALL }, { say: "Mailinfra", ids: "n", from: HALT, to: 840 }],
  rest_from: 763,
  bed: [
    { from: 0, to: 190, chord: ["D2", "A2", "F#3"], db: -38, fade: 24 }, { from: 191, to: 376, chord: ["B1", "F#2", "D3"], db: -39, fade: 20 },
    { from: 376, to: 556, chord: ["G1", "D2", "B2", "F#3"], db: -37, fade: 26, fall: 5 }, { from: 655, to: 840, chord: ["D2", "A2", "E3", "F#3"], db: -36, fade: 26 },
  ],
  pencil: -36, fx_db: 9,
  sounds: [
    { f: 1, s: "tick", note: "D4", db: -28 }, { f: 9, s: "tap", note: "A3", db: -26 }, { f: 30, s: "pop", note: "D4", db: -28 },
    ...[46, 48, 50, 51, 53, 54, 56, 57, 59].map((f, n) => ({ f, s: n % 3 ? "key" : "click", db: -27 - (n % 2) * 3, pan: -0.5 + n * 0.12 })),
    { f: OFF + 1, s: "air", len: 12, db: -30 }, { f: OFF + 12, s: "tap", note: "D3", db: -24 }, { f: T.doNot + 13, s: "thud", note: "D2", db: -18 },
    { f: SKIP1 + 4, s: "sheet", len: 12, db: -22 }, { f: SKIP2 + 3, s: "sheet", len: 9, db: -22 }, { f: SKIP2 + 6, s: "sheet", len: 8, db: -25 }, { f: SKIP2 + 9, s: "sheet", len: 8, db: -28 },
    { f: 205, s: "tap", note: "D4", db: -25 }, { f: 211, s: "tap", note: "F#4", db: -25 }, { f: 217, s: "tap", note: "A4", db: -25 }, { f: T.first + 10, s: "tap", note: "D3", db: -22 }, { f: 253, s: "tap", note: "A3", db: -24 },
    { f: T.small + 2, s: "click", db: -20 }, { f: T.parts, s: "click", db: -20 }, { f: T.easy + 15, s: "rim", db: -19 }, { f: T.easy + 25, s: "rim", db: -25 }, { f: T.easy + 31, s: "rim", db: -30 }, { f: T.easy + 33, s: "drag", len: 20, db: -37 },
    { f: 393, s: "tick", note: "D5", db: -30 }, { f: 405, s: "draw", note: "D3", to: "A3", len: 128, db: -34 }, { f: 478, s: "drag", len: 18, db: -38 }, { f: 510, s: "drag", len: 18, db: -38 },
    { f: T.send + 5, s: "click", db: -19 }, { f: SEND + 2, s: "stamp", note: "D2", db: -18 }, { f: SEND + 8, s: "air", len: 14, db: -22 }, { f: SEND + 23, s: "tap", note: "A3", db: -22 }, { f: LAND, s: "thud", note: "D2", db: -14 }, { f: LAND + 8, s: "land", note: "D3", db: -22 }, { f: LAND + 6, s: "drag", len: 22, db: -29 }, { f: LAND + 6, s: "pluck", note: "F#4", db: -27 }, { f: SKIP3 + 4, s: "sheet", len: 12, db: -19 },
    { f: IN + 6, s: "drag", len: 16, db: -27 }, { f: KICK, s: "rim", db: -17 }, { f: HALT - 2, s: "deep", note: "D2", db: -18 }, { f: HALT, s: "stamp", note: "D3", db: -18 }, { f: DOCK, s: "click", db: -19 },
    { f: DROPAT - 15, s: "draw", note: "D5", to: "A4", len: 16, db: -35 }, { f: DROPAT + 18, s: "click", db: -16 }, { f: DROPAT + 18, s: "glass", note: "D5", db: -22 },
  ],
};
