import { Film, Ring, XY, layout, partAfter, startX } from "../kits/type-rings";

// Ring closed. The whole list turns round one centre until the spam filter shuts on it. Then: three separate centres, small rounds, closed one by one.
export const T = {
  day: 53, fast: 85, main: 122, iris: 157, stop: 182, hurt: 231, open: 250, sep: 263, send: 282, dom: 292,
  today: 330, more: 380, rest: 420, level: 446, a: 486, b: 526, c: 566, wide: 592, reply: 623, off: 676, free: 682, name: 706, pay: 783, end: 838,
};
const look = { ground: "#C6B8EC", ink: "#0F3A2E", quiet: "#A797D6", accent: "#FF7A33", pale: "#F1EBFF", dim: "#34594C", font: "archivo", wght: 760, wdth: 100 };

// first half: rings that grow by the same factor
const R = [360, 466, 604, 782, 1012, 1310], S = [62, 80, 104, 135, 175, 226];
const openers = ["hi there", "quick question", "just circling back", "did you see this?", "one more thing", "hello again"];
const spins = [1, -1, 1, -1, 1, -1];
const loud: Ring[] = R.map((r, i) => ({ name: `l${i}`, r, size: S[i]!, items: [openers[i]!], copies: "fit", spread: "fill", sep: "·", part: i ? 0 : 1, reads: false, z: 6, show: [0, 118] }));
const spam: Ring[] = R.map((r, i) => ({ name: `s${i}`, r, size: S[i]!, items: ["spam", openers[i]!], copies: "fit", spread: "fill", sep: "·", quiet: "ink", reads: i < 1, z: 6, show: [118, T.open + 12] }));

// second half: three centres, each with its own small ring
export const AT: Record<"A" | "B" | "C", XY> = { A: [-220, -430], B: [220, -10], C: [-190, 440] };
const small = (name: string, items: string[]): Ring => ({ name, at: AT.A, r: 248, size: 62, items, spread: "fill", part: 0, gap: 0.34, wght: 680, reads: name === "a" ? "run" : false });
const a = { ...small("a", ["a few", "emails", "today,", "a few more", "tomorrow,", "and so on,"]), at: AT.A };
const b = { ...small("b", ["a few", "this week,", "a few more", "next week,", "and so on,"]), at: AT.B };
const c = { ...small("c", ["a few", "replies,", "a few more", "replies,", "and so on,"]), at: AT.C };
const upTo = (r: Ring, i: number) => partAfter({ look }, r, i);

// the name: three round dots are left open for the three discs
const Z = 0.52, C: XY = [540, 940], size = 174, base = 800;
const world = (x: number, y: number): XY => [(x - C[0]) / Z, (y - C[1]) / Z];
const line = layout("mailinfra.co", { size, font: look.font, wght: look.wght, wdth: 100, track: -0.03 }), x0 = startX(line, 540);
const dot = (i: number, up: number): XY => { const g = line.glyphs[i]!; return world(x0 + (g.x0 + g.x1) / 2, base - up); };
const DOT = 18.5;

export const film: Film = {
  id: "280-english-type-rings", frames: T.end, look,
  rings: [...loud, ...spam, a, b, c,
    { name: "answer", r: 880, size: 385, items: ["Go on."], at: [0, 40], flat: true, wght: 820, track: -0.035, show: [T.wide, T.off + 10] },
    { name: "on", r: 2100, size: 130, items: ["a few today,", "a few more tomorrow,"], copies: "fit", spread: "fill", at: [0, 3130], color: "quiet", reads: false, show: [T.free, T.end] }],
  discs: [
    { name: "core", r: 300, color: "pale", z: 5.5 },
    { name: "A", r: 0, color: "ink", at: [0, 0], z: 2.2, show: [T.sep - 6, T.end] },
    { name: "B", r: 0, color: "ink", at: [0, 0], z: 2.1, show: [T.send - 6, T.end] },
    { name: "C", r: 0, color: "ink", at: [0, 0], z: 2, show: [T.dom - 6, T.end] },
  ],
  covers: [{ name: "iris", r0: 1500, r1: 3000, hole: [0, 0], color: "ink", show: [T.iris - 2, T.open + 14] }],
  bands: [{ name: "path", r: 850, w: 11, at: [0, 40], part: 0, from: -180, show: [T.wide, T.off + 10] }],
  turns: [
    ...R.flatMap((_, i) => { const d = spins[i]!; return [
      { at: 0, ring: `l${i}`, speed: d * 0.7, len: 6 }, { at: 6, ring: `l${i}`, curve: "even" as const, len: 44 }, { at: 50, ring: `l${i}`, speed: d * (7.5 - i * 0.7), len: 40 }, { at: 90, ring: `l${i}`, curve: "even" as const, len: 28 },
      { at: 118, ring: `s${i}`, by: -d * (7.5 - i * 0.7) * (36 + 0.42 * (17 + i * 3)), curve: "cut" as const, len: 1 }, { at: 119, ring: `s${i}`, by: d * (7.5 - i * 0.7) * 36, curve: "even" as const, len: 36 }, { at: 155, ring: `s${i}`, to: "spam", curve: "brake" as const, len: 17 + i * 3 },
    ]; }),
    { at: T.hurt - 1, ring: "core", to: 15, len: 12 },
    { at: T.level - 4, ring: "core", to: 0, len: 24, curve: "hand" },
    { at: T.today + 2, ring: "a", to: "today,", len: 30, curve: "hand" },
    { at: T.more, ring: "a", to: "tomorrow,", len: 28, curve: "hand" },
    { at: T.a, ring: "a", to: "and so on,", len: 14 },
    { at: 300, ring: "b", to: "next week,", curve: "cut" }, { at: T.b, ring: "b", to: "and so on,", len: 14 },
    { at: 300, ring: "c", to: 3, curve: "cut" }, { at: T.c, ring: "c", to: "and so on,", len: 14 },
    { at: T.wide, ring: "answer", by: -160, curve: "cut", len: 1 }, { at: T.wide + 8, ring: "answer", to: 0, dir: 1, len: 30, curve: "glide" },
    { at: T.free, ring: "on", by: -20, curve: "even", len: T.end - T.free },
  ],
  changes: [
    ...R.slice(1).map((_, i) => ({ at: 6 + i * 7, ring: `l${i + 1}`, part: 1, len: 13, curve: "soft" as const })),
    { at: T.iris - 2, ring: "iris", r0: 296, len: 13, curve: "soft" },
    ...R.map((_, i) => ({ at: T.iris + 3 - i, ring: `s${i}`, color: "ground", quiet: "ground", len: 2, curve: "even" as const })),
    ...R.map((_, i) => ({ at: T.stop - 14 + i * 3, ring: `s${i}`, quiet: "dim", len: 14, curve: "hand" as const })),
    { at: T.hurt - 1, ring: "core", pos: [22, 30], len: 9, curve: "soft" },
    { at: T.open, ring: "iris", r0: 1600, len: 16, curve: "glide" },
    // one becomes three
    { at: T.open + 8, ring: "core", pos: [0, 1500], len: 30 },
    { at: T.sep - 5, ring: "A", r: 215, len: 12, curve: "soft" },
    { at: T.send - 6, ring: "B", r: 215, len: 6, curve: "soft" }, { at: T.dom - 6, ring: "C", r: 215, len: 6, curve: "soft" },
    { at: T.send - 6, ring: "A", pos: AT.A, len: 18 }, { at: T.send - 6, ring: "B", pos: AT.B, len: 18 }, { at: T.dom - 4, ring: "C", pos: AT.C, len: 18 },
    // small rounds
    { at: T.today - 1, ring: "a", part: upTo(a, 0), len: 5, curve: "even" }, { at: T.today + 2, ring: "a", part: upTo(a, 2), len: 30, curve: "hand" }, { at: T.more, ring: "a", part: upTo(a, 4), len: 28, curve: "hand" },
    { at: T.rest + 10, ring: "b", part: upTo(b, 3), len: 1, curve: "cut" }, { at: T.rest + 10, ring: "c", part: upTo(c, 3), len: 1, curve: "cut" },
    { at: T.a + 3, ring: "a", part: 1, len: 13, curve: "even" }, { at: T.b + 3, ring: "b", part: 1, len: 13, curve: "even" }, { at: T.c + 3, ring: "c", part: 1, len: 13, curve: "even" },
    { at: T.a + 16, ring: "A", color: "accent", len: 5, curve: "even" }, { at: T.b + 16, ring: "B", color: "accent", len: 5, curve: "even" }, { at: T.c + 16, ring: "C", color: "accent", len: 5, curve: "even" },
    // the answer comes round
    { at: T.wide + 8, ring: "path", part: 1, len: 30 },
    { at: T.off, ring: ["path", "answer"], part: 0, len: 9, curve: "even" }, { at: T.off, ring: ["a", "b", "c"], part: 0, len: 10, lag: 2, curve: "even" },
    // three rings, three dots
    { at: T.off - 1, ring: "A", pos: dot(2, 126 - 16.5), r: DOT / Z, len: 22 }, { at: T.off + 3, ring: "B", pos: dot(4, 126 - 16.5), r: DOT / Z, len: 22 }, { at: T.off + 7, ring: "C", pos: dot(9, 15.5), r: DOT / Z, len: 22 },
  ],
  views: [
    { at: 0, on: [0, 0], to: [540, 820], zoom: 1 },
    { at: T.iris - 4, on: [0, 0], to: [540, 1000], zoom: 1, len: 24 },
    { at: 198, on: [0, 0], to: [540, 900], zoom: 1.42, len: 30, curve: "hand" },
    { at: T.open + 2, on: [0, 0], to: [540, 760], zoom: 1.14, len: 26 },
    { at: 312, on: AT.A, to: [540, 840], zoom: 1.78, len: 24 },
    { at: T.rest - 4, on: [0, 1500], to: [540, 900], zoom: 1.2, len: 30 },
    { at: 468, on: AT.A, to: [540, 840], zoom: 1.78, len: 26 },
    { at: T.b - 16, on: [10, -200], to: [540, 800], zoom: 1.06, len: 24 },
    { at: T.c - 14, on: [0, 0], to: [540, 840], zoom: 0.78, len: 24 },
    { at: T.wide + 4, on: [0, 0], to: C, zoom: Z, len: 24 },
  ],
  says: [
    { say: "The whole\nlist.", x: 0, y: -14, size: 104, in: 0, out: T.day - 3, with: "core" },
    { say: "Day one.", x: 0, y: 40, size: 118, in: T.day - 3, out: T.fast - 2, with: "core" },
    { say: "Too fast.", x: 0, y: 40, size: 118, in: T.fast - 2, out: T.main, with: "core" },
    { say: "main\ndomain", x: 0, y: -18, size: 128, in: T.main, with: "core" },
    { say: "separate", x: 0, y: 30, size: 92, in: T.sep - 4, out: 318, with: "A", color: "ground", grow: 215 },
    { say: "sending", x: 0, y: 30, size: 92, in: T.send - 2, out: 318, with: "B", color: "ground", grow: 215 },
    { say: "domains", x: 0, y: 30, size: 92, in: T.dom - 2, out: 318, with: "C", color: "ground", grow: 215 },
    ...(["A", "B", "C"] as const).map((w, i) => ({ say: "sending\ndomain", x: 0, y: -8, size: 74, in: 318, set: i > 0, out: [T.a, T.b, T.c][i]! + 18, with: w, color: "ground", grow: 215 })),
    ...(["A", "B", "C"] as const).map((w, i) => ({ say: "sending\ndomain", x: 0, y: -8, size: 74, in: [T.a, T.b, T.c][i]! + 18, out: T.off, with: w, grow: 215, set: true })),
    { say: "First reply:", x: 540, y: 322, size: 68, in: T.reply, out: T.off, how: "rise", leave: "rise" },
    { say: "Start free.", x: 540, y: 990, size: 92, in: T.free + 4, how: "rise" },
    { say: "Pay when it works.", x: 540, y: 1110, size: 92, in: T.pay, how: "rise" },
  ],
  rest_from: T.name + 20, grounds: [[look.ground, 0]],
  bed: [
    { from: 0, to: 160, chord: ["B1", "F#2", "D3"], db: -40, bright: 0.3, fade: 20, fall: 6 },
    { from: 176, to: 258, chord: ["B1", "C2", "F#2"], db: -42, bright: 0.25, fade: 20, fall: 12 },
    { from: 258, to: 486, chord: ["D2", "A2", "E3"], db: -42, bright: 0.25, fade: 30, fall: 30 },
    { from: 470, to: 600, chord: ["G2", "D3", "A3"], db: -41, bright: 0.28, fade: 30, fall: 24 },
    { from: 632, to: 838, chord: ["D2", "A2", "F#3"], db: -40, bright: 0.3, fade: 24, fall: 30 },
  ],
  sounds: [
    { f: 0, s: "whirr", len: 40, note: "B2", db: -30 }, ...["B3", "D4", "F#4", "A4", "B4"].map((note, i) => ({ f: 14 + i * 7, s: "notch", note, db: -24, pan: i % 2 ? 0.3 : -0.3 })),
    { f: 52, s: "wheel", len: 103, rate: 6, end: 34, note: "F#4", db: -27 }, { f: 52, s: "whirr", len: 116, note: "B2", db: -30 },
    { f: 155, s: "wheel", len: 28, rate: 34, end: 4, note: "F#4", db: -25 }, { f: 160, s: "air", len: 16, db: -20 }, { f: 167, s: "deep", note: "B1", db: -12 },
    ...["F#4", "D4", "B3", "A3"].map((note, i) => ({ f: 171 + i * 3, s: "notch", note, db: -20 + i })),
    { f: T.hurt, s: "thud", note: "C2", db: -11 }, { f: T.hurt + 1, s: "rim", db: -24 }, { f: T.open + 4, s: "air", len: 18, db: -23 },
    { f: T.sep - 4, s: "pop", note: "D4", db: -20 }, { f: T.send - 4, s: "pop", note: "F#4", db: -20, pan: 0.3 }, { f: T.dom - 4, s: "pop", note: "A4", db: -20, pan: -0.2 },
    ...[[T.today + 2, 26, "D5"], [T.more, 24, "F#5"]].map(([f, len, note]) => ({ f: f as number, s: "wheel", len, rate: 14, end: 12, note, db: -31 })),
    { f: T.level + 13, s: "pluck", note: "D3", db: -20 },
    ...[[T.a, "D4"], [T.b, "F#4"], [T.c, "A4"]].flatMap(([f, note]) => [{ f: (f as number) + 3, s: "wheel", len: 12, rate: 14, end: 24, note: "A4", db: -30 }, { f: (f as number) + 16, s: "lock", note, db: -13 }]),
    { f: T.wide + 6, s: "whirr", len: 32, note: "D3", db: -24 }, { f: T.wide + 36, s: "lock", note: "D3", db: -13 }, { f: T.wide + 38, s: "glass", note: "D5", db: -22 },
    { f: T.off + 15, s: "tap", note: "A4", db: -20 }, { f: T.off + 19, s: "tap", note: "D5", db: -20 }, { f: T.off + 23, s: "tap", note: "F#5", db: -18 },
    { f: T.pay + 2, s: "pluck", note: "A3", db: -22 }, { f: 824, s: "lock", note: "D4", db: -19 },
  ],
};
export const NAME = { x: x0, y: base, size };
