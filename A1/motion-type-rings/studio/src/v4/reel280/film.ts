import { Film, Ring, XY, layout, partAfter, settingOf, startX } from "../kits/type-rings";

// Ring closed. The whole list turns round one centre until the spam filter shuts on it. Then: three separate centres, small rounds, closed one by one.
export const T = {
  day: 53, fast: 85, main: 122, iris: 157, stop: 182, hurt: 231, open: 250, sep: 263, send: 282, dom: 292,
  today: 330, more: 380, rest: 420, level: 446, a: 486, b: 526, c: 566, wide: 610, reply: 632, off: 676, free: 682, name: 706, pay: 783, end: 838,
};
const look = { ground: "#C6B8EC", ink: "#0F3A2E", quiet: "#A797D6", accent: "#FF7A33", pale: "#F1EBFF", dim: "#34594C", font: "archivo", wght: 760, wdth: 100 };

/** The filter comes in three steps: frame, radius that is left. */
const STEP: [number, number][] = [[136, 1070], [147, 690], [159, 296]];

// first half: rings that grow by the same factor
const R = [360, 466, 604, 782, 1012, 1310], S = [62, 80, 104, 135, 175, 226];
const openers = ["hi there", "quick question", "just circling back", "did you see this?", "one more thing", "hello again"];
const spins = [1, -1, 1, -1, 1, -1];
const loud: Ring[] = R.map((r, i) => ({ name: `l${i}`, r, size: S[i]!, items: [openers[i]!], copies: "fit", spread: "fill", sep: "·", part: i ? 0 : 1, reads: false, z: 6, show: [0, 118] }));
const spam: Ring[] = R.map((r, i) => ({ name: `s${i}`, r, size: S[i]!, items: ["spam", openers[i]!], copies: "fit", spread: "fill", sep: "·", quiet: "ink", reads: i < 1, z: 6, show: [118, T.open + 12] }));

// second half: three centres, each with its own small ring
export const AT: Record<"A" | "B" | "C", XY> = { A: [-215, -430], B: [215, 0], C: [-215, 430] };
const small = (name: string, items: string[]): Ring => ({ name, at: AT.A, r: 248, size: 62, items, spread: "fill", part: 0, gap: 0.34, wght: 680, reads: name === "a" ? "run" : false });
const a = { ...small("a", ["a few", "emails", "today,", "a few more", "tomorrow,", "and so on,"]), at: AT.A };
const b = { ...small("b", ["a few", "emails", "today,", "a few more", "tomorrow,", "and so on,"]), at: AT.B };
const c = { ...small("c", ["a few", "emails", "today,", "a few more", "tomorrow,", "and so on,"]), at: AT.C };
/** Degrees from the first word of a ring to its word i. */
const angleOf = (r: Ring, i: number) => settingOf({ look, rings: [r] } as unknown as Film, r).words[i]!.angle;
const upTo = (r: Ring, i: number) => partAfter({ look }, r, i);

// the name: three round dots are left open for the three discs
const Z = 0.98, C: XY = [540, 850], size = 174, base = 800;
const world = (x: number, y: number): XY => [(x - C[0]) / Z, (y - C[1]) / Z];
const line = layout("mailinfra.co", { size, font: look.font, wght: look.wght, wdth: 100, track: -0.03 }), x0 = startX(line, 540);
const dot = (i: number, up: number): XY => { const g = line.glyphs[i]!; return world(x0 + (g.x0 + g.x1) / 2, base - up); };
const DOT = 17, ROW: XY[] = [world(404, 850), world(540, 850), world(676, 850)], DOTS: XY[] = [dot(2, 123), dot(4, 123), dot(9, 15.5)];

const goSize = 560, big = (t: string) => layout(t, { size: goSize, font: look.font, wght: 820, wdth: 100, track: -0.035 });
const goL = big("Go"), onL = big("on."), onW = onL.glyphs[1]!.x1 - onL.x0, stopW = onL.x1 - onL.glyphs[1]!.x1;
const sag = (w: number, r: number) => Math.min((w * w) / (8 * r), goL.cap * 0.6) * 0.5;   // the flat word hangs a little lower than its ring
const BASE = [778, 1212], GO: XY = [0, world(0, BASE[0]!)[1] + 1530 - sag(goL.x1 - goL.x0, 1530)];
const RON = (() => { let r = 1000; for (let i = 0; i < 20; i++) r = GO[1] - world(0, BASE[1]!)[1] + sag(onW, r); return r; })();
const inGo = (l: typeof goL, i: number, line: number, up: number): XY => { const g = l.glyphs[i]!, w = world(540, BASE[line]! - up * Z); return [w[0] + (g.x0 + g.x1) / 2 - (l.x0 + l.x1) / 2, w[1]]; };
const INGO: [XY, number][] = [[inGo(goL, 1, 0, goL.xh / 2), goL.xh * 0.4], [inGo(onL, 0, 1, goL.xh / 2), goL.xh * 0.4], [inGo(onL, 2, 1, stopR()), stopR()]];
function stopR() { const g = onL.glyphs[2]!; return (g.x1 - g.x0) / 2; }

export const film: Film = {
  id: "280-english-type-rings", frames: T.end, look, voice: true,
  rings: [...loud, ...spam, a, b, c,
    { name: "go", r: 1530, size: goSize, items: ["Go"], at: GO, flat: true, wght: 820, track: -0.035, show: [T.wide + 16, T.off + 12] },
    { name: "answer", r: RON, size: goSize, items: ["on"], at: [GO[0] - (stopW * 0.5) , GO[1]], flat: true, wght: 820, track: -0.035, show: [T.wide + 16, T.off + 12] },
    { name: "quietly", r: 346, size: 66, items: ["do not disturb"], at: [0, 1500], part: 0, spread: "run", show: [T.level - 12, 500] },
    { name: "post", r: 690, size: 112, items: ["thank you", "see you on Monday", "invoice attached", "happy birthday"], sep: "·", spread: "fill", at: [0, 1500], reads: false, show: [T.off, T.end] },
  ],
  discs: [
    { name: "core", r: 300, color: "pale", z: 6.5 },
    { name: "A", r: 0, color: "ink", at: [0, 0], z: 2.2, show: [T.sep - 6, T.end] },
    { name: "B", r: 0, color: "ink", at: [0, 0], z: 2.1, show: [T.send - 6, T.end] },
    { name: "C", r: 0, color: "ink", at: [0, 0], z: 2, show: [T.dom - 6, T.end] },
  ],
  covers: [{ name: "iris", r0: 1500, r1: 3000, hole: [0, 0], color: "ink", show: [130, T.open + 14] }],
  turns: [
    ...R.flatMap((_, i) => { const d = spins[i]!, v = d * (6.5 - i * 0.6), w = d * (10 - i * 0.9), stop = 17 + i * 3; return [
      { at: 0, ring: `l${i}`, speed: d * 0.7, len: 6 }, { at: 6, ring: `l${i}`, curve: "even" as const, len: 42 }, { at: 48, ring: `l${i}`, speed: v, len: 70 },
      { at: 117, ring: `s${i}`, by: -18 * (v + w) - 0.42 * w * stop, curve: "cut" as const, len: 1 }, { at: 118, ring: `s${i}`, speed: v, len: 1 }, { at: 119, ring: `s${i}`, speed: w, len: 36 }, { at: 155, ring: `s${i}`, to: "spam", curve: "brake" as const, len: stop },
    ]; }),
    { at: T.hurt - 1, ring: "core", to: 19, len: 9 }, { at: T.hurt, ring: "s0", by: 9, len: 9 }, { at: T.hurt + 1, ring: "s1", by: -5, len: 9 },
    { at: T.level - 4, ring: "core", to: 0, len: 24, curve: "hand" },
    { at: T.today + 2, ring: "a", to: "emails", len: 30, curve: "hand" },
    { at: T.more, ring: "a", by: -(angleOf(a, 3) + angleOf(a, 4)) / 2 + angleOf(a, 1), len: 28, curve: "hand" },
    { at: T.a, ring: "a", to: "and so on,", len: 14 },
    { at: 300, ring: "b", to: "tomorrow,", curve: "cut" }, { at: T.b, ring: "b", to: "and so on,", len: 14 },
    { at: 300, ring: "c", to: "tomorrow,", curve: "cut" }, { at: T.c, ring: "c", to: "and so on,", len: 14 },
    { at: T.c + 25, ring: "c", by: 120, len: 22, curve: "glide" }, { at: T.c + 25, ring: "b", by: -120, len: 22, curve: "glide" }, { at: T.c + 25, ring: "a", by: 120, len: 22, curve: "glide" },
    { at: T.wide, ring: ["go", "answer"], by: -70, curve: "cut", len: 1 }, { at: T.reply - 7, ring: ["go", "answer"], to: 0, len: 23, lag: 2, curve: "glide" }, { at: T.off - 2, ring: ["go", "answer"], by: 70, len: 14, curve: "fall" },
    { at: T.off, ring: "post", by: 70, curve: "cut", len: 1 }, { at: T.off + 2, ring: "post", to: "thank you", len: T.end - T.off - 4, curve: "hand" },
  ],
  changes: [
    ...R.slice(1).map((_, i) => ({ at: 6 + i * 7, ring: `l${i + 1}`, part: 1, len: 13, curve: "soft" as const })),
    ...STEP.map(([at, r0]) => ({ at, ring: "iris", r0, len: 8, curve: "soft" as const })),
    ...R.map((r, i) => ({ at: STEP.find(([, r0]) => r0 < r)![0] + 2, ring: `s${i}`, color: "ground", quiet: "ground", len: 1, curve: "cut" as const })),
    ...R.map((_, i) => ({ at: T.stop - 14 + i * 3, ring: `s${i}`, quiet: "dim", len: 14, curve: "hand" as const })),
    { at: T.hurt - 1, ring: "core", pos: [92, 104], len: 6, curve: "soft" }, { at: T.hurt + 1, ring: "s1", pos: [16, 18], len: 8, curve: "soft" }, { at: T.hurt, ring: "s0", pos: [40, 46], len: 7, curve: "soft" }, { at: T.hurt - 2, ring: "iris", r0: 120, len: 1, curve: "cut" },
    { at: T.open, ring: "iris", r0: 1600, len: 18, curve: "glide" },
    // one becomes three
    { at: T.open + 8, ring: "core", pos: [0, 1500], len: 30 },
    { at: T.sep - 5, ring: "A", r: 215, len: 12, curve: "soft" },
    { at: T.send - 6, ring: "B", r: 215, len: 6, curve: "soft" }, { at: T.dom - 6, ring: "C", r: 215, len: 6, curve: "soft" },
    { at: T.send - 6, ring: "A", pos: AT.A, len: 18 }, { at: T.send - 6, ring: "B", pos: AT.B, len: 18 }, { at: T.dom - 4, ring: "C", pos: AT.C, len: 18 },
    // small rounds; the other two wait outside the picture
    { at: 312, ring: "B", pos: [760, 260], len: 24 }, { at: 312, ring: "C", pos: [-215, 900], len: 24 }, { at: T.level, ring: "B", pos: AT.B, len: 1, curve: "cut" }, { at: T.level, ring: "C", pos: AT.C, len: 1, curve: "cut" },
    { at: T.today - 1, ring: "a", part: upTo(a, 0), len: 5, curve: "even" }, { at: T.today + 2, ring: "a", part: upTo(a, 2), len: 30, curve: "hand" }, { at: T.more, ring: "a", part: upTo(a, 4), len: 28, curve: "hand" },
    { at: T.level, ring: "b", part: upTo(b, 4), len: 1, curve: "cut" }, { at: T.level, ring: "c", part: upTo(c, 4), len: 1, curve: "cut" },
    { at: T.a + 3, ring: "a", part: 1, len: 13, curve: "even" }, { at: T.b + 3, ring: "b", part: 1, len: 13, curve: "even" }, { at: T.c + 3, ring: "c", part: 1, len: 13, curve: "even" },
    { at: T.a + 16, ring: "A", color: "accent", len: 1, curve: "cut" }, { at: T.b + 16, ring: "B", color: "accent", len: 1, curve: "cut" }, { at: T.c + 16, ring: "C", color: "accent", len: 1, curve: "cut" },
    { at: T.level - 9, ring: "quietly", part: 1, len: 13, curve: "even" },
    // the three rounds become three dots that wait for an answer
    ...(["A", "C", "B"] as const).flatMap((w, i) => [
      { at: T.wide + i * 3, ring: w, pos: ROW[i]!, r: 36 / Z, len: 17 }, { at: T.wide + i * 3, ring: w.toLowerCase(), pos: ROW[i]!, r: 36, size: 9, len: 17 }, { at: T.wide + i * 3 + 7, ring: w.toLowerCase(), alpha: 0, len: 4, curve: "even" as const },
      { at: T.reply - 2 + i * 4, ring: w, r: 46 / Z, len: 4, curve: "soft" as const }, { at: T.reply + 2 + i * 4, ring: w, r: 36 / Z, len: 4, curve: "soft" as const },
      { at: T.reply + 10 + i * 2, ring: w, pos: INGO[i]![0], r: INGO[i]![1], len: 10, curve: "soft" as const },
      { at: T.off + 1 + i * 3, ring: w, pos: DOTS[i]!, r: DOT / Z, len: 22 },
    ]),
    { at: T.off, ring: ["core", "post"], pos: world(540, 2110), len: 36 }, { at: T.off - 1, ring: "core", r: 600, len: 1, curve: "cut" },
  ],
  views: [
    { at: 0, on: [0, 0], to: [540, 820], zoom: 1 },
    { at: T.iris - 4, on: [0, 0], to: [540, 1000], zoom: 1, len: 24 },
    { at: T.open + 2, on: [0, 0], to: [540, 780], zoom: 1.12, len: 26 },
    { at: 312, on: AT.A, to: [540, 880], zoom: 1.85, len: 24 },
    { at: T.rest - 4, on: [0, 1500], to: [540, 900], zoom: 1.2, len: 30 },
    { at: 472, on: AT.A, to: [540, 840], zoom: 1.78, len: 24 },
    { at: T.b - 13, on: AT.B, to: [540, 880], zoom: 2, len: 20 },
    { at: T.c - 11, on: AT.C, to: [540, 920], zoom: 2.25, len: 18 },
    { at: T.c + 25, on: [0, 0], to: C, zoom: Z, len: 18 },
  ],
  says: [
    { say: "The whole\nlist.", x: 0, y: -14, size: 104, in: 0, out: T.day - 3, with: "core" },
    { say: "Day one.", x: -8, y: 40, size: 118, in: T.day - 3, out: T.fast - 2, with: "core" },
    { say: "Too fast.", x: -8, y: 40, size: 118, in: T.fast - 2, out: T.main, with: "core" },
    { say: "main\ndomain", x: 0, y: -18, size: 128, in: T.main, out: T.off - 1, with: "core" },
    { say: "separate", x: 0, y: 30, size: 84, in: T.sep - 4, out: 318, with: "A", color: "ground", grow: 215 },
    { say: "sending", x: 0, y: 30, size: 84, in: T.send - 2, out: 318, with: "B", color: "ground", grow: 215 },
    { say: "domains", x: 0, y: 30, size: 84, in: T.dom - 2, out: 318, with: "C", color: "ground", grow: 215 },
    ...(["A", "B", "C"] as const).map((w, i) => ({ say: "sending\ndomain", x: 0, y: -8, size: 74, in: 318, set: i > 0, out: [T.a, T.b, T.c][i]! + 16, with: w, color: "ground", grow: 215 })),
    ...(["A", "B", "C"] as const).map((w, i) => ({ say: "ring\nclosed.", x: -4, y: -8, size: 84, in: [T.a, T.b, T.c][i]! + 16, out: T.wide + [0, 6, 3][i]! + 5, with: w, grow: 215, set: true })),
    { say: "main domain", x: 0, y: -468, size: 88, in: T.off, with: "core", grow: 600, set: true },
    { say: "First reply:", x: 540, y: 324, size: 72, in: T.reply, out: T.off, how: "rise", leave: "rise" },
    { say: "Start free.", x: 540, y: 1010, size: 136, in: T.name - 2, how: "rise" },
    { say: "Pay when it works.", x: 540, y: 1122, size: 76, in: T.pay, how: "rise" },
  ],
  rest_from: T.name + 20, grounds: [[look.ground, 0]],
  bed: [
    { from: 0, to: 160, chord: ["B1", "F#2", "D3"], db: -40, bright: 0.3, fade: 20, fall: 6 },
    { from: 176, to: 258, chord: ["B1", "C2", "F#2"], db: -42, bright: 0.25, fade: 20, fall: 12 },
    { from: 258, to: 486, chord: ["D2", "A2", "E3"], db: -42, bright: 0.25, fade: 30, fall: 30 },
    { from: 470, to: 600, chord: ["G2", "D3", "A3"], db: -41, bright: 0.28, fade: 30, fall: 24 },
    { from: 640, to: 838, chord: ["D2", "A2", "F#3"], db: -40, bright: 0.3, fade: 24, fall: 30 },
  ],
  sounds: [
    { f: 0, s: "whirr", len: 40, note: "B2", db: -30 }, ...["B3", "D4", "F#4", "A4", "B4"].map((note, i) => ({ f: 14 + i * 7, s: "notch", note, db: -24, pan: i % 2 ? 0.3 : -0.3 })),
    { f: 52, s: "wheel", len: 103, rate: 6, end: 34, note: "F#4", db: -27 }, { f: 52, s: "whirr", len: 116, note: "B2", db: -30 },
    { f: 155, s: "wheel", len: 28, rate: 34, end: 4, note: "F#4", db: -25 }, { f: 138, s: "thud", note: "B1", db: -20 }, { f: 149, s: "thud", note: "B1", db: -17 }, { f: 161, s: "deep", note: "B1", db: -10 },
    ...["F#4", "D4", "B3", "A3"].map((note, i) => ({ f: 171 + i * 3, s: "notch", note, db: -20 + i })),
    { f: T.hurt, s: "thud", note: "C2", db: -8 }, { f: T.hurt + 1, s: "rim", db: -24 }, { f: T.open + 4, s: "air", len: 18, db: -23 },
    { f: T.sep - 4, s: "pop", note: "D4", db: -20 }, { f: T.send - 4, s: "pop", note: "F#4", db: -20, pan: 0.3 }, { f: T.dom - 4, s: "pop", note: "A4", db: -20, pan: -0.2 },
    ...[[T.today + 2, 26, "D5"], [T.more, 24, "F#5"]].map(([f, len, note]) => ({ f: f as number, s: "wheel", len, rate: 14, end: 12, note, db: -31 })),
    { f: T.level + 13, s: "pluck", note: "D3", db: -20 },
    ...[[T.a, "D4"], [T.b, "F#4"], [T.c, "A4"]].flatMap(([f, note]) => [{ f: (f as number) + 3, s: "wheel", len: 12, rate: 14, end: 24, note: "A4", db: -30 }, { f: (f as number) + 16, s: "lock", note, db: -13 }]),
    ...["A4", "A4", "A4"].map((note, i) => ({ f: T.reply - 1 + i * 4, s: "pop", note, db: -25 })),
    { f: T.c + 26, s: "wheel", len: 20, rate: 24, end: 5, note: "A4", db: -25 },
    { f: T.reply - 6, s: "whirr", len: 24, note: "D3", db: -24 }, { f: T.reply + 14, s: "lock", note: "D3", db: -12 }, { f: T.reply + 15, s: "glass", note: "D5", db: -22 },
    { f: T.level - 9, s: "wheel", len: 13, rate: 18, end: 14, note: "D4", db: -32 },
    { f: T.off + 17, s: "tap", note: "A4", db: -20 }, { f: T.off + 20, s: "tap", note: "D5", db: -20 }, { f: T.off + 23, s: "tap", note: "F#5", db: -18 },
    { f: T.pay + 2, s: "pluck", note: "A3", db: -22 }, { f: 824, s: "lock", note: "D4", db: -19 },
  ],
};
export const NAME = { x: x0, y: base, size };
