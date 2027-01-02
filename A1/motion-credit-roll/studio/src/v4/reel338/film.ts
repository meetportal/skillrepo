import type { Film, Line } from "../kits/credit-roll/film";

/** In order of appearance. All frames stand in T; words of the voice are marked with what is said there. */
const T = { brothers: 107, slam: 307, invoice: 328, away: 398, act: 414, late: 464, hold: 592, not: 612, nod: 638, on: 658, reply: 672, start: 724, last: 756, end: 840 };
/** The three giants: one setting, one place. */
const giant = (id: string, text: string, more: Partial<Line> = {}): Line => ({ id, text, size: 386, lead: 0.88, track: -0.012, set_piece: true, ...more });
const TOP = 540;
/** What has gone by does not come back when the roll falls. */
const gone = [{ act: "hide" as const, at: T.slam + 10, len: 1 }];

export const film: Film = {
  id: "338-english-credit-roll",
  frames: T.end,
  look: { ground: "#3B0D18", ink: "#F4E7D0", accent: "#D9B36C", face: "caslon", fade: [190, 260], size: 116, roleSize: 48, gap: 120 },
  rolls: [
    {
      id: "one", y: TOP,
      lines: [
        giant("end", "The\nEnd", { do: gone }),
        { text: "in order of appearance", size: 84, slope: "italic", color: "accent", gap: 120, do: gone },
        { id: "hero", role: "The hero", name: "a cold email", size: 200, gap: 290, do: gone },
        { id: "brothers", role: "His brothers", names: ["the first", "the second", "the third", "and the rest"], gap: 330, do: gone },
        { id: "gate", role: "The gatekeeper", name: "is not impressed", size: 150, gap: 150, do: [{ act: "gate", at: 0, y: 470, press: 0.27 }] },
        { id: "crowd", crowd: ["another brother", "a brother", "the twins", "one more brother", "the other twins", "a half brother", "also a brother", "a cousin, somehow"], rows: 15, size: 78, widen: [430, 2000], gap: 110 },
      ],
      keys: [
        { at: 0, v: 8 },
        { at: T.slam - 3, v: 96, len: 7 },
        { at: T.slam + 13, v: 0, len: 0, give: 16 },
        { at: T.away, v: -175, len: 11 },
      ],
    },
    {
      id: "late", y: 2240,
      lines: [{ id: "invoice", role: "An innocent bystander", name: "one invoice", size: 130 }],
      keys: [{ at: 0, v: 0 }, { at: T.invoice, to: "invoice", y: 1236, len: 48 }, { at: T.away, v: -150, len: 14 }],
    },
    {
      id: "two", y: 2500,
      lines: [
        giant("act", "Act\nTwo"),
        { id: "place", role: "Filmed at", name: "our main domain", size: 124, gap: 130, do: [{ act: "strike", at: T.late }, { act: "late", at: T.late + 8, text: "separate domains", size: 136 }] },
        { id: "maker", role: "Built for cold email by", name: "Mailinfra", size: 262, gap: 420 },
        { id: "gate2", role: "The gatekeeper", name: "is not impressed", size: 150, gap: 260, do: [{ act: "drop", at: T.not, part: "not " }, { act: "nod", at: T.nod }] },
        { id: "few", role: "Today", name: "a few letters", gap: 110 },
        { id: "more", role: "Tomorrow", name: "a few more", gap: 70 },
        { id: "reply", empty: 640, size: 340, gap: 760, do: [{ act: "fill", at: T.reply, text: "a reply", from: "top", len: 34 }] },
        { text: "special guest appearance", size: 86, slope: "italic", color: "accent", gap: 110 },
        giant("start", "Start\nfree", { gap: 1100 }),
        { id: "address", text: "mailinfra.co", size: 140, color: "accent", gap: 46 },
        { id: "pay", text: "Pay only when it works.", size: 74, gap: 40 },
      ],
      keys: [
        { at: 0, v: 0 },
        { at: T.act, to: "act", y: TOP, len: 23, v: 12 },
        { at: T.hold - 12, to: "gate2", y: 560 },
        { at: T.on, to: "reply", y: 790, len: 34 },
        { at: T.start, to: "start", y: TOP, len: 32 },
      ],
    },
    {
      id: "small", y: 2240,
      lines: [{ id: "harm", text: "No invoices were harmed.", size: 60, slope: "italic", color: "accent", do: [{ act: "late", side: "after", at: T.end - 34, text: "Well, one.", color: "ink" }] }],
      keys: [{ at: 0, v: 0 }, { at: T.last, to: "harm", y: 1262, len: 42 }],
    },
  ],
  rest_from: 760,
  bed: [{ from: 0, to: T.slam, chord: ["D2", "A2", "F3"], db: -40, fade: 30, fall: 3 }, { from: T.act, to: T.nod, chord: ["A#1", "F2", "D3"], db: -40, fade: 30 }, { from: T.reply + 30, to: T.end, chord: ["D2", "A2", "F#3"], db: -38, fade: 24 }],
  ticks: [{ roll: "one", y: 1560, s: "tick", notes: ["D4", "A3", "F4", "A3"], db: -37, to: T.slam + 10 }, { roll: "two", y: 1560, s: "tick", notes: ["D4", "A3", "F4", "A3"], db: -37, from: T.act + 26, to: T.on }],
  sounds: [
    { f: T.slam - 6, s: "drag", len: 12, db: -24 }, { f: T.slam, s: "deep", note: "D2", db: -9 }, { f: T.slam, s: "stamp", note: "D3", db: -15 }, { f: T.slam + 5, s: "crease", note: "A3", db: -20 }, { f: T.slam + 9, s: "crease", note: "F3", db: -22 }, { f: T.slam + 13, s: "thud", note: "A2", db: -16 },
    { f: T.invoice + 46, s: "pat", note: "D4", db: -24 }, { f: T.invoice + 46, s: "glass", note: "A4", db: -27 },
    { f: T.away + 8, s: "air", len: 20, db: -21 }, { f: T.act + 22, s: "thud", note: "A#1", db: -15 }, { f: T.act + 22, s: "pluck", note: "D4", db: -25 },
    { f: T.late, s: "drag", len: 9, db: -24 }, { f: T.late + 12, s: "tap", note: "F4", db: -24 }, { f: 512, s: "pluck", note: "D4", db: -25 }, { f: 515, s: "pluck", note: "A#4", db: -28 },
    { f: T.not, s: "pop", note: "A3", db: -23 }, { f: T.not + 2, s: "stretch", note: "F4", to: "A#2", len: 26, db: -29 }, { f: T.nod + 5, s: "tap", note: "D3", db: -20 }, { f: T.nod + 6, s: "glass", note: "F4", db: -27 },
    { f: T.on + 14, s: "air", len: 24, db: -25 }, { f: T.reply, s: "draw", note: "A5", to: "D5", len: 30, db: -31 }, { f: T.reply + 29, s: "land", note: "D3", db: -18 }, { f: T.reply + 30, s: "glass", note: "D5", db: -24 }, { f: T.reply + 33, s: "glass", note: "F#5", db: -27 },
    { f: T.start + 26, s: "thud", note: "D2", db: -13 }, { f: T.start + 26, s: "pluck", note: "D4", db: -23 }, { f: T.start + 28, s: "pluck", note: "F#4", db: -25 }, { f: T.start + 30, s: "pluck", note: "A4", db: -26 },
    { f: T.last + 40, s: "pat", note: "D4", db: -24 }, { f: T.end - 33, s: "tap", note: "D4", db: -21 }, { f: T.last + 40, s: "glass", note: "A4", db: -25 },
  ],
};
