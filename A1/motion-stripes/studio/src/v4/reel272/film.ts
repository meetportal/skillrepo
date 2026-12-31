import { Film, LayoutKey, Say, Style, Move, bundle, dots, fit, layout, startX, stems } from "../kits/stripes";

// One line carries everything until it is stuck; two new ones open beside it. In the end the three lines are the i, l, i of the name.
const font = "archivo", wght = 850, track = -0.03;
/** frames from the waveform of the cut voice */
const T = { service: 22, announce: 31, all: 57, one: 101, turn: 121, col: 135, sales: 134, billing: 162, hiring: 186, cold: 215, everyone: 276, shut: 320, held: 335, spam: 356, knock: 380, may: 399, please: 449, lines: 474, separate: 499, only: 550, open: 590, next: 606, inbox: 632, rise: 659, name: 679, free: 690, at: 704, pay: 753, works: 787 };
const X = 70, FULL = 940;
const wide = (text: string, wdth = 100) => fit(text, FULL, { font, wght, wdth, track });

const brand: Style = { font, wght, wdth: 100, track, size: wide("Mailinfra") };
const NY = 640, up = stems("Mailinfra", brand, X, NY), [i1, l1, i2] = up.filter((s) => "il".includes(s.ch)) as [typeof up[0], typeof up[0], typeof up[0]];
const dot = dots("Mailinfra", brand, X, NY) as [typeof up[0], typeof up[0]];
const nx = layout("Mailinfra", brand).glyphs[5]!, before = startX(layout("Mailinfra", brand), X, "l");
/** four lines beside the lines, all as wide as the space there */
const SX = i2.x + i2.w + 44, SLIM: Record<string, number> = { "Start free at": 66, "mailinfra.co": 62, "Only pay": 88, "when it": 108, "works.": 108 }, small = (say: string) => fit(say, 1010 - SX, { font, wght: 780, wdth: SLIM[say]!, track: -0.012 }), cap = 0.69;
const ENDY = ["Start free at", "mailinfra.co", "Only pay", "when it", "works."].reduce<number[]>((ys, say, i) => [...ys, (ys[i - 1] ?? 60) + [0, 34, 72, 34, 34][i]! + small(say) * cap], []);
/** a gap that runs up a line and stops where the line becomes an i */
const gap = (k: 0 | 1, from: number, to: number) => { const y = dot[k].y + dot[k].h, h = [i1, i2][k]!.y - y; return { kind: "rect" as const, x: [i1, i2][k]!.x - 2, y: 1960, w: i1.w + 4, h: 60, color: "cocoa", act: "name", in: from, keys: [{ at: from, y, len: to - from, curve: "brake" as const }, { at: to - 16, h, len: 16 }] }; };

/** Sales, Billing, Hiring live in the sky band from their first word to the inbox: pressed flat, pushed down by the shutter, wide again, on their way. */
const JAM = 1420, STEP = 208;
const knocks = (y: number): Move[] => [[T.knock, 70], [T.may + 27, 34]].flatMap(([at, by]) => [{ at: at!, y: y - by!, len: 6, curve: "start" as const }, { at: at! + 8, y, len: 16, curve: "hand" as const }]);
const word = (say: string, i: number, at: number): Say => ({ say, fill: "main", pad: 56, squeeze: true, y: 2300, size: 236, track: -0.012, in: T.col, out: T.open + 6, act: "*", keys: [
  { at, y: 580 + i * 280, len: 13, curve: "soft" }, { at: at + 13, y: 520 + i * 280, len: T.cold - at - 13, curve: "even" },
  { at: T.shut, y: JAM + i * STEP, len: 16 }, ...knocks(JAM + i * STEP),
  { at: T.separate + 1 + i * 2, y: 640 + i * 244, len: 18, curve: "soft" }, { at: T.separate + 21, y: 560 + i * 244, len: T.open - T.separate - 21, curve: "even" }] });
const nw: LayoutKey["w"] = { g0: i1.x, a: i1.w, g1: l1.x - i1.x - i1.w, main: l1.w, g2: i2.x - l1.x - l1.w, b: i2.w, g3: 1080 - i2.x - i2.w };

/** the inbox: a wide upright band the lines run into, the only large light ground of the film */
const WALL = 380;

export const film: Film = {
  id: "272-english-stripes", frames: 830,
  look: { font, wght, track, wdth: 100, gap: "cocoa", shade: 0, colors: { cocoa: "#3B211A", sky: "#9BCBEB", lemon: "#F4DF4A", milk: "#F5EFE3" }, on: { cocoa: "milk", sky: "cocoa", lemon: "cocoa", milk: "cocoa" } },
  acts: [
    { name: "say", axis: "h", bands: [{ id: "top", color: "cocoa" }, { id: "mid", color: "milk" }, { id: "line", color: "sky" }, { id: "low", color: "cocoa" }],
      keys: [
        { at: 0, w: { top: 700, mid: 60, line: 1160 } },
        { at: 3, w: { top: 750, mid: 60, line: 1110 }, len: 14 },
        { at: T.service - 5, w: { top: 750, mid: 330, line: 840 }, len: 15 },
        { at: T.all - 4, w: { line: 1920 }, len: 16, stagger: 1 },
        { at: T.one, w: { top: 790, line: 340, low: 790 }, len: 16 },
        { at: T.turn + 3, w: { top: 285, line: 1350, low: 285 }, len: 18 },
      ], turns: [{ at: T.turn, to: 0, len: 14 }] },
    { name: "one", bands: [{ id: "left", color: "cocoa" }, { id: "main", color: "sky" }, { id: "cold", color: "lemon" }, { id: "right", color: "cocoa" }],
      keys: [
        { at: 0, w: { left: 160, main: 760, right: 160 } },
        { at: T.cold, w: { left: 60, main: 340, cold: 620, right: 60 }, len: 13 },
        { at: T.cold + 14, w: { left: 30, main: 290, cold: 730, right: 30 }, len: 44, curve: "even" },
        { at: T.everyone, w: { main: 96, cold: 984 }, len: 20 },
      ] },
    { name: "new", bands: [["g0", "cocoa"], ["a", "lemon"], ["g1", "cocoa"], ["main", "sky"], ["g2", "cocoa"], ["b", "lemon"], ["g3", "cocoa"]].map(([id, color]) => ({ id: id!, color: color! })),
      keys: [
        { at: 0, w: { main: 96, b: 984 } },
        { at: T.please, w: { main: 860, b: 220 }, len: 18 },
        { at: T.lines, w: { a: 230, main: 620, b: 230 }, len: 15 },
        { at: T.separate, w: { g0: 70, a: 200, g1: 50, main: 440, g2: 50, b: 200, g3: 70 }, len: 16 },
        { at: T.open, w: { g0: 70, a: 130, g1: 40, main: 130, g2: 40, b: 130, g3: 540 }, len: 15 },
      ] },
    { name: "stop", bands: [{ id: "field", color: "cocoa" }], keys: [{ at: 0, w: { field: 1080 } }] },
    { name: "name", bands: [["g0", "cocoa"], ["a", "lemon"], ["g1", "cocoa"], ["main", "sky"], ["g2", "cocoa"], ["b", "lemon"], ["g3", "cocoa"], ["wall", "milk"]].map(([id, color]) => ({ id: id!, color: color!, under: "cocoa" })),
      keys: [{ at: 0, w: { g0: 70, a: 130, g1: 40, main: 130, g2: 40, b: 130, g3: 540 - WALL, wall: WALL } }, { at: T.name, w: nw, len: 16 }],
      spans: [{ band: "a", at: T.name + 4, from: dot[0].y, to: 1920, len: 16 }, { band: "main", at: T.name + 2, from: l1.y, to: 1920, len: 16 }, { band: "b", at: T.name + 6, from: dot[1].y, to: 1920, len: 16 }] },
  ],
  blinds: [
    { at: T.col, to: "one", cut: true },
    { at: T.shut, to: "new", cut: true },
    { at: T.next - 1, to: "stop", cut: true },
    { at: T.name - 1, to: "name", cut: true },
  ],
  sheets: [{ id: "wall", act: "stop", color: "milk", keys: [{ at: T.next, x: 1080, y: 0, w: WALL, h: 1920 }, { at: T.next, x: 1080 - WALL, len: 16 }] }, { id: "shut", act: "new", color: "cocoa", keys: [{ at: T.shut, x: 0, y: 0, w: 1080, h: 0 }, { at: T.shut, h: 1200, len: 16 }, { at: T.knock + 5, h: 1186, len: 3 }, { at: T.knock + 9, h: 1200, len: 9 }, { at: T.please, h: 0, len: 13 }] }],
  // the same three lines: straight, round the corner to the inbox, up again
  runs: bundle({ id: "bow", act: "stop", colors: ["lemon", "sky", "lemon"], w: 130, gap: 40, pts: [[305, 2000], [305, 1330], [305, -100]], r: 330, keys: [{ at: 0, head: 1 }],
    swing: [{ at: T.next, to: 90, reach: 775 - WALL + 20, len: 24, curve: "glide" }, { at: T.rise, to: 0, reach: 1430, len: 20, curve: "glide" }] }),
  says: [
    { say: "This is a", on: "top", x: X, y: 700, size: wide("This is a"), in: 0, out: T.all + 14, act: "say" },
    { say: "service", on: "mid", x: X, y: 262, size: wide("service", 110), wdth: 110, in: 0, out: T.all + 14 },
    { say: "announcement.", on: "line", x: X, y: 176, size: wide("announcement.", 82), wdth: 82, in: T.announce, how: "rise", out: T.all - 1, leave: "drop" },
    { say: "All", x: X, y: 1070, size: wide("All", 76), wdth: 76, in: T.all, out: T.one + 12, act: "say" },
    { say: "of your mail", x: X, y: 1262, size: wide("of your mail"), in: T.all + 9, words: [T.all + 9, T.all + 14, T.all + 21], out: T.one + 6, act: "say" },
    { say: "one line.", on: "line", side: "mid", x: 540, y: 84, size: wide("one line.") * 0.96, in: T.one + 8, how: "wipe", words: [T.one + 8, T.one + 13], out: T.col },
    word("Sales", 0, T.sales), word("Billing", 1, T.billing), word("Hiring", 2, T.hiring),
    { say: "cold\nemail", fill: "cold", pad: 60, squeeze: true, y: 760, size: 370, lead: 0.86, in: T.cold, out: T.shut + 30, act: "one", keys: [{ at: T.shut, y: 1540, len: 16 }] },
    { say: "cold\nemail", fill: "b", pad: 60, squeeze: true, y: 1540, size: 370, lead: 0.86, in: T.shut, out: T.please + 24, act: "new", set: true, keys: [{ at: T.shut, y: 760 }, { at: T.shut, y: 1540, len: 16 }, ...knocks(1540), { at: T.please, y: 2500, len: 13, curve: "start" }] },
    { say: "Held at", x: X, y: 520, size: 150, in: T.held, out: T.please + 2, act: "new" },
    { say: "Spam.", x: X, y: 830, size: wide("Spam."), in: T.spam, out: T.please + 2, act: "new" },
    { say: "We may be here\na while.", x: X, y: 990, size: 92, wght: 700, track: -0.015, lead: 1.1, in: T.may, words: [T.may, T.may + 6, T.may + 10, T.may + 14, T.may + 21, T.may + 25], out: T.please + 2, act: "new" },
    { say: "Please use", x: X, y: 460, size: wide("Please use"), in: T.please, words: [T.please + 3, T.please + 11], out: T.separate, act: "new" },
    { say: "the new", x: X, y: 685, size: wide("the new"), in: T.please + 18, words: [T.please + 18, T.please + 23], out: T.separate + 1, act: "new" },
    { say: "lines.", x: X, y: 1000, size: wide("lines."), in: T.lines + 2, out: T.separate + 2, act: "new" },
    ...(["a", "b"] as const).map((on, i): Say => ({ say: "separate domain", on, side: "mid", align: "l", x: 57, y: 3200, rot: -90, size: 166, wdth: 64, track: -0.01, in: T.separate + [2, 17][i]!, out: T.only + 14, act: "new", keys: [{ at: T.separate + [2, 17][i]!, y: 1270, len: 14, curve: "soft" }, { at: T.only - 6 + i * 6, y: -100, len: 13, curve: "start" }] })),
    ...(["a", "b"] as const).map((on, i): Say => ({ say: "cold email only.", on, side: "mid", align: "l", x: 57, y: 3200, rot: -90, size: 166, wdth: 64, track: -0.01, in: T.only + 3 + i * 6, out: T.open + 6, act: "new", keys: [{ at: T.only + 3 + i * 6, y: 1270, len: 14, curve: "soft" }] })),
    { say: "Next stop,", x: X, y: 480, size: fit("Next stop,", 1080 - WALL - 2 * X, { font, wght, wdth: 90, track }), wdth: 90, in: T.next + 5, words: [T.next + 5, T.next + 11], act: "stop", out: T.rise + 6 },
    { say: "Inbox.", on: "wall", side: "mid", align: "l", x: 112, y: 2700, rot: -90, size: fit("Inbox.", 950, { font, wght, wdth: 100, track }), in: T.inbox - 6, act: "stop", keys: [{ at: T.inbox - 6, y: 1270, len: 13, curve: "soft" }, { at: T.rise - 1, y: -200, len: 13, curve: "start" }] },
    { say: "cold email", on: "bow0", ride: 0, size: 104, in: T.next + 6, out: T.rise - 2, act: "stop", keys: [{ at: T.next + 6, ride: 1900, len: 42, curve: "even" }] },
    { say: "cold email", on: "bow2", ride: -500, size: 104, in: T.next + 6, out: T.rise - 2, act: "stop", keys: [{ at: T.next + 6, ride: 1650, len: 45, curve: "even" }] },
    { say: "Billing", on: "bow1", ride: -350, size: 104, in: T.next + 6, out: T.rise - 2, act: "stop", keys: [{ at: T.next + 6, ride: 1750, len: 44, curve: "even" }] },
    { say: "Ma", x: X, y: NY, size: brand.size, how: "stems", in: T.name + 11, act: "name" },
    { say: "nfra", x: before + nx.x + nx.x0 - nx.x, y: NY, size: brand.size, how: "stems", in: T.name + 12, act: "name" },
    ...([["Start free at", 0, T.free], ["mailinfra.co", 1, T.at], ["Only pay", 2, T.pay], ["when it", 3, T.pay + 9], ["works.", 4, T.pay + 16]] as const).map(([say, i, at]): Say => ({ say, act: "name", x: SX, y: NY + ENDY[i]!, size: small(say), wdth: SLIM[say]!, wght: 780, track: -0.012, in: at })),
  ],
  marks: [{ ...gap(0, T.at + 30, T.at + 30), x: l1.x - 2, keys: [{ at: T.at + 30, y: l1.y - 70, len: 78, curve: "even" }] }, gap(0, T.free, T.at + 20), gap(1, T.free + 24, T.works)],
  rest_from: T.pay + 2,
  bed: [
    { from: 0, to: 120, chord: ["D2", "A2", "F#3"], db: -36 }, { from: 112, to: T.shut + 10, chord: ["G2", "D3", "B3"], db: -36, fall: 8 },
    { from: T.please, to: T.open + 14, chord: ["A2", "E3", "C#4"], db: -36 }, { from: T.open, to: 830, chord: ["D2", "A2", "F#3", "A3"], db: -35 },
  ],
  sounds: [
    { f: 0, s: "gong", note: "A4", db: -21 }, { f: 9, s: "gong", note: "F#4", db: -23 },
    { f: T.service - 5, s: "slide", note: "D3", len: 14, db: -27 }, { f: T.service + 8, s: "stop", note: "D3", db: -25 }, { f: T.announce, s: "tick", note: "A4", db: -30 },
    { f: T.all - 4, s: "slide", note: "D3", len: 16, db: -23 }, { f: T.all + 9, s: "stop", note: "D3", db: -21 },
    { f: T.one, s: "slide", note: "G3", len: 14, db: -23 }, { f: T.one + 13, s: "stop", note: "G3", db: -21 }, { f: T.turn, s: "slide", note: "B3", len: 18, db: -25 },
    ...[T.sales, T.billing, T.hiring].map((f, i) => ({ f: f + 7, s: "stop", note: ["G3", "B3", "D4"][i]!, db: -23 })),
    { f: 144, s: "run", note: "G2", len: 72, db: -31 },
    { f: T.cold, s: "slide", note: "D3", len: 13, db: -19 }, { f: T.cold + 8, s: "thud", note: "D2", db: -17 },
    { f: T.everyone, s: "slide", note: "A2", len: 20, db: -20 }, { f: T.everyone, s: "stretch", note: "D3", to: "A3", len: 18, db: -30 }, { f: T.everyone + 15, s: "thud", note: "D2", db: -15 },
    { f: T.shut, s: "slide", note: "D3", len: 15, db: -19 }, { f: T.shut + 11, s: "thud", note: "D2", db: -15 },
    ...[T.knock + 5, T.may + 32].map((f, i) => ({ f, s: "thud", note: "D3", db: -19 - i * 5 })),
    { f: T.please, s: "gong", note: "A4", db: -24 }, { f: T.please + 9, s: "gong", note: "F#4", db: -26 }, { f: T.please, s: "slide", note: "A3", len: 15, db: -25 },
    { f: T.lines, s: "slide", note: "C#4", len: 15, db: -25 }, { f: T.lines + 11, s: "stop", note: "A3", db: -23 },
    { f: T.separate, s: "slide", note: "E3", len: 16, db: -24 }, { f: T.separate + 12, s: "stop", note: "E3", db: -22 },
    { f: T.only + 7, s: "stop", note: "A3", db: -25, pan: -0.4 }, { f: T.only + 16, s: "stop", note: "C#4", db: -25, pan: 0.4 }, { f: 560, s: "run", note: "A2", len: 30, db: -33 },
    { f: T.open, s: "slide", note: "D3", len: 15, db: -23 }, { f: T.open + 11, s: "stop", note: "D3", db: -22 },
    { f: T.next, s: "run", note: "D3", len: 20, db: -27 }, { f: T.inbox + 2, s: "pluck", note: "D4", db: -22 },
    { f: T.next + 17, s: "thud", note: "D3", db: -20 }, { f: T.rise, s: "slide", note: "A3", len: 18, db: -23 },
    { f: T.name, s: "slide", note: "A3", len: 16, db: -25 }, { f: T.at + 14, s: "pluck", note: "A4", db: -23 },
    { f: T.works - 6, s: "gong", note: "A4", db: -21 }, { f: T.works + 3, s: "gong", note: "F#4", db: -22 }, { f: T.works + 14, s: "gong", note: "D4", db: -22 },
  ],
};
