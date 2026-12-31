import { Film, LayoutKey, Say, Style, Move, bundle, dots, fit, layout, startX, stems } from "../kits/stripes";

// One line carries everything until it is stuck; two new ones open beside it. In the end the three lines are the i, l, i of the name.
const font = "archivo", wght = 850, track = -0.03;
/** frames from the waveform of the cut voice */
const T = { service: 22, announce: 31, all: 57, one: 101, turn: 121, col: 135, sales: 134, billing: 162, hiring: 186, cold: 215, everyone: 276, shut: 332, held: 346, spam: 356, knock: 380, may: 399, please: 449, lines: 474, separate: 499, only: 550, open: 590, next: 606, inbox: 632, rise: 654, name: 676, free: 690, at: 704, pay: 753, works: 787 };
const X = 70, FULL = 940;
const wide = (text: string, wdth = 100) => fit(text, FULL, { font, wght, wdth, track });

const brand: Style = { font, wght, wdth: 100, track, size: wide("Mailinfra") };
const NY = 640, up = stems("Mailinfra", brand, X, NY), [i1, l1, i2] = up.filter((s) => "il".includes(s.ch)) as [typeof up[0], typeof up[0], typeof up[0]];
const dot = dots("Mailinfra", brand, X, NY) as [typeof up[0], typeof up[0]];
const nx = layout("Mailinfra", brand).glyphs[5]!, before = startX(layout("Mailinfra", brand), X, "l");
/** a gap that runs up a line and stops where the line becomes an i */
const gap = (k: 0 | 1, from: number, to: number) => { const y = dot[k].y + dot[k].h, h = [i1, i2][k]!.y - y; return { kind: "rect" as const, x: [i1, i2][k]!.x - 2, y: 1960, w: i1.w + 4, h: 60, color: "cocoa", act: "name", in: from, keys: [{ at: from, y, len: to - from, curve: "brake" as const }, { at: to - 16, h, len: 16 }] }; };

/** Sales, Billing, Hiring live in the sky band from their first word to the inbox: pressed flat, pushed down by the shutter, wide again, on their way. */
const JAM = 1390, STEP = 226;
const knocks = (y: number): Move[] => [T.knock, T.may + 25].flatMap((at) => [{ at, y: y - 26, len: 6, curve: "start" as const }, { at: at + 6, y, len: 12, curve: "soft" as const }]);
const word = (say: string, i: number, at: number): Say => ({ say, fill: "main", pad: 56, squeeze: true, y: 2300, size: 236, track: -0.012, in: T.col, out: T.open + 30, act: "*", keys: [
  { at, y: 580 + i * 280, len: 13, curve: "soft" }, { at: at + 13, y: 520 + i * 280, len: T.cold - at - 13, curve: "even" },
  { at: T.shut + 2, y: JAM + i * STEP, len: 16 }, ...knocks(JAM + i * STEP),
  { at: T.only - 2 + i * 2, y: 560 + i * STEP, len: 18, curve: "soft" }, { at: T.only + 16, y: 520 + i * STEP, len: 60, curve: "even" }] });
const nw: LayoutKey["w"] = { g0: i1.x, a: i1.w, g1: l1.x - i1.x - i1.w, main: l1.w, g2: i2.x - l1.x - l1.w, b: i2.w, g3: 1080 - i2.x - i2.w };

export const film: Film = {
  id: "272-english-stripes", frames: 830,
  look: { font, wght, track, wdth: 100, gap: "cocoa", shade: 0.12, colors: { cocoa: "#3B211A", sky: "#9BCBEB", lemon: "#F4DF4A", milk: "#F5EFE3" }, on: { cocoa: "milk", sky: "cocoa", lemon: "cocoa", milk: "cocoa" } },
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
        { at: T.cold, w: { left: 60, main: 330, cold: 630, right: 60 }, len: 13 },
        { at: T.everyone, w: { main: 96, cold: 984 }, len: 20 },
      ] },
    { name: "new", bands: [{ id: "g0", color: "cocoa" }, { id: "a", color: "lemon" }, { id: "g1", color: "cocoa" }, { id: "main", color: "sky" }, { id: "g2", color: "cocoa" }, { id: "b", color: "lemon" }, { id: "g3", color: "cocoa" }],
      keys: [
        { at: 0, w: { main: 96, b: 984 } },
        { at: T.please, w: { main: 860, b: 220 }, len: 18 },
        { at: T.lines, w: { a: 220, main: 640, b: 220 }, len: 15 },
        { at: T.separate, w: { g0: 70, a: 140, g1: 60, main: 540, g2: 60, b: 140, g3: 70 }, len: 16 },
      ] },
    { name: "stop", bands: [{ id: "field", color: "milk" }], keys: [{ at: 0, w: { field: 1080 } }] },
    { name: "name", bands: [{ id: "g0", color: "cocoa" }, { id: "m0", color: "milk" }, { id: "a", color: "lemon", under: "cocoa" }, { id: "g1", color: "cocoa" }, { id: "main", color: "sky", under: "cocoa" }, { id: "g2", color: "cocoa" }, { id: "b", color: "lemon", under: "cocoa" }, { id: "m3", color: "milk" }, { id: "g3", color: "cocoa" }],
      keys: [{ at: 0, w: { m0: 70, a: 150, main: 150, b: 150, m3: 560 } }, { at: T.name, w: nw, len: 18 }],
      spans: [{ band: "a", at: T.name + 4, from: dot[0].y, to: 1920, len: 16 }, { band: "main", at: T.name + 2, from: l1.y, to: 1920, len: 16 }, { band: "b", at: T.name + 6, from: dot[1].y, to: 1920, len: 16 }] },
  ],
  blinds: [
    { at: T.col, to: "one", cut: true },
    { at: T.shut, to: "new", axis: "h", n: 8, slats: [0, 1, 2, 3, 4], len: 11, stagger: 2 },
    { at: T.open, to: "stop", n: 6, len: 12, stagger: 2 },
    { at: T.name - 1, to: "name", cut: true },
  ],
  sheets: [{ id: "shut", act: "new", color: "cocoa", keys: [{ at: T.shut, x: 0, y: 0, w: 1080, h: 1200 }, { at: T.please, h: 0, len: 13 }] }],
  runs: [
    ...bundle({ id: "bow", act: "stop", colors: ["lemon", "sky", "lemon"], w: 150, pts: [[295, 2000], [295, 1330], [1010, 1330]], r: 400, stagger: 2, keys: [{ at: T.next - 4, head: 0 }, { at: T.next - 4, head: 1, len: 30, curve: "brake" }, { at: T.rise, head: 0.12, len: 12, curve: "hand" }] }),
    ...bundle({ id: "up", act: "stop", colors: ["lemon", "sky", "lemon"], w: 150, pts: [[295, 2000], [295, -20]], r: 400, stagger: 2, keys: [{ at: T.rise + 6, head: 0 }, { at: T.rise + 6, head: 1, len: 13, curve: "soft" }] }),
  ],
  says: [
    { say: "This is a", on: "top", x: X, y: 700, size: wide("This is a"), in: 0, out: T.all + 14, act: "say" },
    { say: "service", on: "mid", x: X, y: 262, size: wide("service", 110), wdth: 110, in: 0, out: T.all + 14 },
    { say: "announcement.", on: "line", x: X, y: 176, size: wide("announcement.", 82), wdth: 82, in: T.announce, how: "rise", out: T.all - 1, leave: "drop" },
    { say: "All", x: X, y: 1070, size: wide("All", 76), wdth: 76, in: T.all, out: T.one + 12, act: "say" },
    { say: "of your mail", x: X, y: 1262, size: wide("of your mail"), in: T.all + 9, words: [T.all + 9, T.all + 14, T.all + 21], out: T.one + 6, act: "say" },
    { say: "one line.", on: "line", side: "mid", x: 540, y: 84, size: wide("one line.") * 0.96, in: T.one + 8, how: "wipe", words: [T.one + 8, T.one + 13], out: T.col },
    word("Sales", 0, T.sales), word("Billing", 1, T.billing), word("Hiring", 2, T.hiring),
    { say: "cold\nemail", fill: "cold", pad: 60, squeeze: true, y: 760, size: 370, lead: 0.86, in: T.cold, out: T.shut + 30, act: "one", keys: [{ at: T.shut + 2, y: 1500, len: 16 }] },
    { say: "cold\nemail", fill: "b", pad: 60, squeeze: true, y: 1500, size: 370, lead: 0.86, in: T.shut, out: T.please + 24, act: "new", set: true, keys: [{ at: T.shut, y: 760 }, { at: T.shut + 2, y: 1500, len: 16 }, ...knocks(1500), { at: T.please + 4, y: 2700, len: 18, curve: "leave" }] },
    { say: "Held at", x: X, y: 470, size: 150, in: T.held, out: T.please + 2, act: "new" },
    { say: "Spam.", x: X, y: 770, size: wide("Spam."), in: T.spam, out: T.please + 2, act: "new" },
    { say: "We may be here\na while.", x: X, y: 930, size: 92, wght: 700, track: -0.015, lead: 1.1, in: T.may, words: [T.may, T.may + 6, T.may + 10, T.may + 14, T.may + 21, T.may + 25], out: T.please + 2, act: "new" },
    { say: "Please use", x: X, y: 460, size: wide("Please use"), in: T.please, words: [T.please + 3, T.please + 11], out: T.separate, act: "new" },
    { say: "the new", x: X, y: 685, size: wide("the new"), in: T.please + 18, words: [T.please + 18, T.please + 23], out: T.separate + 1, act: "new" },
    { say: "lines.", x: X, y: 1000, size: wide("lines."), in: T.lines + 2, out: T.separate + 2, act: "new" },
    { say: "Separate", x: X, y: 620, size: wide("Separate"), in: T.separate + 2, out: T.only - 4, act: "new" },
    { say: "domains", x: X, y: 850, size: wide("domains"), in: T.separate + 19, out: T.only - 3, act: "new" },
    ...(["a", "b"] as const).map((on, i): Say => ({ say: "cold email only.", on, side: "mid", align: "l", x: 41, y: 3000, rot: -90, size: 118, wdth: 96, in: T.only - 2 + i * 9, out: T.open + 30, act: "new", keys: [{ at: T.only - 2 + i * 9, y: 1270, len: 15, curve: "soft" }] })),
    { say: "Next stop,", x: X, y: 480, size: 150, in: T.next, words: [T.next, T.next + 10], act: "stop", out: T.rise + 6 },
    { say: "Inbox.", x: X, y: 800, size: wide("Inbox."), in: T.inbox, act: "stop", out: T.rise + 7 },
    { say: "Ma", x: X, y: NY, size: brand.size, how: "stems", in: T.name + 8, act: "name" },
    { say: "nfra", x: before + nx.x + nx.x0 - nx.x, y: NY, size: brand.size, how: "stems", in: T.name + 11, act: "name" },
    { say: "Start free at\nmailinfra.co", act: "name", x: i2.x + i2.w + 40, y: NY + 150, size: 78, wdth: 70, wght: 750, track: -0.005, lead: 1.1, in: T.free, words: [T.free - 4, T.free, T.free + 11, T.at] },
    { say: "Pay only\nwhen it works.", act: "name", x: i2.x + i2.w + 40, y: NY + 380, size: 78, wdth: 70, wght: 750, track: -0.005, lead: 1.1, in: T.pay },
  ],
  marks: [{ ...gap(1, T.works + 4, T.works + 4), x: l1.x - 2, keys: [{ at: T.works + 4, y: 1500, len: 92, curve: "even" }] }, gap(0, T.free, T.at + 20), gap(1, T.free + 24, T.works)],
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
    ...[0, 1, 2, 3, 4].map((i) => ({ f: T.shut + 8 + i * 2, s: "slat", note: ["D5", "B4", "A4", "F#4", "D4", "B3", "A3", "D3"][i]!, db: -21 + i * 0.3 })),
    { f: T.shut + 17, s: "thud", note: "D2", db: -19 },
    ...[T.knock + 5, T.may + 30].flatMap((f) => [{ f, s: "thud", note: "D3", db: -22 }]),
    { f: T.please, s: "gong", note: "A4", db: -24 }, { f: T.please + 9, s: "gong", note: "F#4", db: -26 }, { f: T.please, s: "slide", note: "A3", len: 15, db: -25 },
    { f: T.lines, s: "slide", note: "C#4", len: 15, db: -25 }, { f: T.lines + 11, s: "stop", note: "A3", db: -23 },
    { f: T.separate, s: "slide", note: "E3", len: 16, db: -24 }, { f: T.separate + 12, s: "stop", note: "E3", db: -22 },
    { f: T.only + 7, s: "stop", note: "A3", db: -25, pan: -0.4 }, { f: T.only + 16, s: "stop", note: "C#4", db: -25, pan: 0.4 }, { f: 560, s: "run", note: "A2", len: 30, db: -33 },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: T.open + 9 + i * 2, s: "slat", note: ["D4", "E4", "F#4", "A4", "B4", "D5"][i]!, db: -24, pan: -0.5 + i * 0.2 })),
    { f: T.next, s: "run", note: "D3", len: 34, db: -27 }, { f: T.inbox + 2, s: "pluck", note: "D4", db: -22 },
    { f: T.next + 27, s: "stop", note: "D3", db: -22 }, { f: T.rise, s: "slide", note: "D3", len: 11, db: -26 }, { f: T.rise + 6, s: "slide", note: "A3", len: 14, db: -22 },
    { f: T.name, s: "slide", note: "A3", len: 16, db: -25 }, { f: T.at + 14, s: "pluck", note: "A4", db: -23 },
    { f: T.works - 6, s: "gong", note: "A4", db: -21 }, { f: T.works + 3, s: "gong", note: "F#4", db: -22 }, { f: T.works + 14, s: "gong", note: "D4", db: -22 },
  ],
};
