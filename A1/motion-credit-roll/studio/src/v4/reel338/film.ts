import type { Film, Line } from "../kits/credit-roll/film";

/** In order of appearance. All frames stand in T; words of the voice are marked with what is said there. */
const T = { once: 188, slam: 307, invoice: 322, crush: 384, away: 403, act: 418, late: 464, hold: 586, not: 618, nod: 642, on: 662, reply: 674, start: 724, last: 768, end: 840 };
/** The three giants: one setting, one place. */
const giant = (id: string, text: string, more: Partial<Line> = {}): Line => ({ id, text, size: 372, lead: 0.88, track: -0.012, set_piece: true, ...more });
const TOP = 530;
/** What has gone by does not come back when the roll falls. */
const gone = [{ act: "hide" as const, at: T.slam + 10, len: 1 }];
const gateY = 486;

export const film: Film = {
  id: "338-english-credit-roll",
  frames: T.end,
  look: { ground: "#3B0D18", ink: "#F4E7D0", accent: "#D9B36C", face: "caslon", fade: [190, 260], size: 116, roleSize: 48, gap: 120 },
  rolls: [
    {
      id: "one", y: TOP,
      lines: [
        giant("end", "The\nEnd", { do: gone }),
        { text: "in order of appearance", size: 84, slope: "italic", color: "accent", gap: 110, do: gone },
        { id: "hero", role: "The hero", name: "a cold email", size: 204, gap: 280, do: gone },
        { id: "brothers", role: "His five hundred brothers", names: ["the first", "the second", "the third", "and the rest"], gap: 340, do: gone },
        { id: "gate", role: "The gatekeeper of the inbox", name: "is not impressed", size: 150, gap: 190, do: [{ act: "stay", at: 0, y: gateY }, { act: "show", at: T.slam, len: 5, part: "name" }] },
        { id: "bar", rule: 1200, thick: 8, open: 520, gap: 54, do: [{ act: "gate", at: 0, y: gateY + 62, press: 0.25 }, { act: "close", at: T.slam - 3, len: 4 }] },
        { id: "crowd", crowd: ["another cold email", "his twin", "one more cold email", "the other twin", "a cold email, again", "a cousin, somehow"], rows: 13, size: 78, widen: [430, 2000], gap: 50 },
        { id: "invoice", role: "An innocent bystander", name: "one invoice", size: 150, gap: 400 },
      ],
      keys: [
        { at: 0, v: 8 },
        { at: T.once, v: 30, len: 8 },
        { at: T.once + 14, v: 4, len: 12 },
        { at: T.once + 30, to: "gate", y: gateY, len: T.slam - 2 - T.once - 30, even: true },
        { at: T.slam - 2, v: 96, len: 5 },
        { at: T.slam + 9, v: 0, len: 0, give: 18 },
        { at: T.invoice, to: "invoice", y: 1276, len: 28, v: 1 },
        { at: T.crush, v: 64, len: 3 },
        { at: T.crush + 9, v: 0, len: 0, give: 12 },
        { at: T.away, v: -175, len: 11 },
      ],
    },
    {
      id: "two", y: 2700,
      lines: [
        giant("act", "Act\nTwo"),
        { id: "place", role: "Filmed at", name: "our main domain", size: 130, gap: 120, do: [{ act: "strike", at: T.late }, { act: "late", at: T.late + 8, text: "separate domains", size: 138 }] },
        { id: "maker", role: "Built for cold email by", name: "Mailinfra", size: 262, gap: 330 },
        { id: "gate2", role: "The gatekeeper", name: "is not impressed", size: 150, gap: 390, do: [{ act: "drop", at: T.not, part: "not " }, { act: "nod", at: T.nod }] },
        { id: "bar2", rule: 1200, thick: 8, gap: 54, do: [{ act: "open", at: T.nod + 6, len: 20 }] },
        { id: "today", role: "Today", gap: 80 },
        { id: "few", cols: ["a letter", "a letter", "a letter"], size: 88, spread: 320, gap: 36 },
        { id: "tomorrow", role: "Tomorrow", gap: 80 },
        { id: "more", cols: ["a letter", "a letter", "a letter"], size: 88, spread: 320, gap: 36 },
        { id: "more2", cols: ["and one", "and one", "and one"], size: 88, spread: 320, gap: 44 },
        { id: "reply", empty: 640, size: 340, gap: 900, do: [{ act: "fill", at: T.reply, text: "a reply", from: "top", len: 34 }] },
        { text: "special guest appearance", size: 86, slope: "italic", color: "accent", gap: 120 },
        giant("start", "Start\nfree", { gap: 1100 }),
        { id: "address", text: "mailinfra.co", size: 180, color: "accent", gap: 64 },
        { id: "pay", text: "Pay only when it works.", size: 78, gap: 48 },
      ],
      keys: [
        { at: 0, v: 0 },
        { at: T.act, to: "act", y: TOP, len: 21, v: 12 },
        { at: T.hold - 10, to: "gate2", y: gateY },
        { at: T.on, to: "reply", y: 800, len: 32 },
        { at: T.start, to: "start", y: TOP, len: 32 },
      ],
    },
    {
      id: "small", y: 2240,
      lines: [
        { id: "harm", text: "No invoices were harmed.", size: 78, slope: "italic", color: "accent" },
      ],
      keys: [{ at: 0, v: 0 }, { at: T.last, to: "harm", y: 1298, len: 32 }],
    },
    {
      id: "flat", y: 2240, lines: [{ id: "pressed", text: "one invoice", size: 200, flat: 0.25, set_piece: true }],
      keys: [{ at: 0, v: 0 }, { at: T.end - 42, to: "pressed", y: 1450, len: 28 }],
    },
  ],
  rest_from: 760,
  bed: [{ from: 0, to: T.slam, chord: ["D2", "A2", "F3"], db: -40, fade: 30, fall: 3 }, { from: T.act, to: T.nod, chord: ["A#1", "F2", "D3"], db: -40, fade: 30 }, { from: T.reply + 30, to: T.end, chord: ["D2", "A2", "F#3"], db: -38, fade: 24 }],
  ticks: [{ roll: "one", y: 1560, s: "tick", notes: ["D4", "A3", "F4", "A3"], db: -37, to: T.slam + 10 }, { roll: "two", y: 1560, s: "tick", notes: ["D4", "A3", "F4", "A3"], db: -37, from: T.act + 26, to: T.on }],
  sounds: [
    { f: T.slam - 6, s: "drag", len: 12, db: -24 }, { f: T.slam, s: "deep", note: "D2", db: -9 }, { f: T.slam, s: "stamp", note: "D3", db: -15 }, { f: T.slam + 5, s: "crease", note: "A3", db: -20 }, { f: T.slam + 9, s: "crease", note: "F3", db: -22 }, { f: T.slam + 13, s: "thud", note: "A2", db: -16 },
    { f: T.crush + 2, s: "crease", note: "A4", db: -19 }, { f: T.crush + 3, s: "pat", note: "D4", db: -20 }, { f: T.crush + 6, s: "glass", note: "A4", db: -27 },
    { f: T.away + 8, s: "air", len: 20, db: -21 }, { f: T.act + 20, s: "thud", note: "A#1", db: -15 }, { f: T.act + 20, s: "pluck", note: "D4", db: -25 },
    { f: T.late, s: "drag", len: 9, db: -24 }, { f: T.late + 12, s: "tap", note: "F4", db: -24 }, { f: 508, s: "pluck", note: "D4", db: -25 }, { f: 511, s: "pluck", note: "A#4", db: -28 },
    { f: T.not, s: "pop", note: "A3", db: -23 }, { f: T.not + 2, s: "stretch", note: "F4", to: "A#2", len: 26, db: -29 }, { f: T.nod + 8, s: "draw", note: "D4", to: "A4", len: 18, db: -28 }, { f: T.nod + 5, s: "tap", note: "D3", db: -20 }, { f: T.nod + 6, s: "glass", note: "F4", db: -27 },
    { f: T.on + 14, s: "air", len: 24, db: -25 }, { f: T.reply, s: "draw", note: "A5", to: "D5", len: 30, db: -31 }, { f: T.reply + 29, s: "land", note: "D3", db: -18 }, { f: T.reply + 30, s: "glass", note: "D5", db: -24 }, { f: T.reply + 33, s: "glass", note: "F#5", db: -27 },
    { f: T.start + 26, s: "thud", note: "D2", db: -13 }, { f: T.start + 26, s: "pluck", note: "D4", db: -23 }, { f: T.start + 28, s: "pluck", note: "F#4", db: -25 }, { f: T.start + 30, s: "pluck", note: "A4", db: -26 },
    { f: T.last + 30, s: "pat", note: "D4", db: -25 }, { f: T.end - 16, s: "crease", note: "A4", db: -21 }, { f: T.end - 15, s: "glass", note: "A4", db: -25 },
  ],
};
