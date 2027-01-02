import { Film, fitSize } from "../kits/one-slot";

/** You chose today. One sentence from the first frame to the last; what is chosen in it is also what comes of it. Frames from voice_onsets.py. */
const T = {
  today: 41, gone: 88, emails: 95, spam: 121, invoices: 167, clear: 226, end: 235, flood: 263, lets: 278, back: 313, backLen: 25,
  o: 350, right: 371, domains: 399, slow: 449, limit: 506, later: 545, got: 557, reply: 585,
  name: 620, easy: 647, free: 700, address: 720, co: 748, pay: 764, again: 808, over: 840,
};
const S = 281, site = fitSize("Mailinfra.co", 924, "dmsans", -0.03);
const GROUND = "#CDD9E2", CORAL = "#DB3A24";
export const film: Film = {
  id: "308-english-one-slot", frames: T.over,
  look: { ground: GROUND, ink: "#131A22", slot: CORAL, pale: "#A3B7C6", face: "dmsans", track: -0.03 },
  sentences: [
    {
      id: "a", text: "{you:You}\n{verb:chose}\n{pick}.{co}", x: 72, y: 500, size: S, leading: 0.94,
      slots: {
        you: [
          { at: T.emails, word: "Your emails", how: "keep", len: 14 },
          { at: T.invoices, word: "Your invoices", how: "keep", len: 12 },
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.free, word: "Start", how: "roll" },
          { at: T.pay, word: "Only pay", how: "roll", fit: 924 },
        ],
        verb: [
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.o, word: "choose", how: "keep", mark: 18 },
          { at: T.got, word: "got", how: "roll" },
          { at: T.name, word: "choose", how: "roll" },
          { at: T.free + 3, word: "free at", how: "roll" },
          { at: T.pay + 3, word: "when it works.", how: "roll", fit: 924 },
        ],
        pick: [
          { at: -14, how: "wheel", list: ["later", "the setup", "today", "never", "maybe"], start: -1, stops: [[-5, 1, 17], [T.today, 2, 11]], below: 3, close: T.today + 15 },
          { at: T.gone, how: "empty" },
          { at: T.spam, word: "spam", how: "drop", fit: 930 },
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.end, word: "The end", how: "roll", fit: 930, len: 10 },
          { at: T.right, word: "the setup", how: "roll", fit: 924, len: 8 },
          { at: T.domains, word: "separate\ndomains", how: "lift", apart: true, fit: 924, len: 18 },
          { at: T.slow, word: "a slow\nwarm-up", how: "lift", fit: 850, len: 28, step: 0.3 },
          { at: T.limit, word: "a daily\nlimit", how: "drop", fit: 850 },
          { at: T.later, how: "empty" },
          { at: T.reply, word: "a reply", how: "lift", fit: 920 },
          { at: T.name, word: "Mailinfra", how: "roll", fit: 924 },
          { at: T.easy, how: "wheel", list: ["Mailinfra", "Mailinfra", "Mailinfra", "Mailinfra", "Mailinfra"], start: 0, stops: [[T.easy + 16, 1, 12]], below: 3, fit: 924, close: T.free - 12 },
          { at: T.address, how: "size", size: site / S, len: 16 },
          { at: T.again, word: "today", how: "refuse", from: "below", len: 22, hold: 3 },
        ],
        co: [{ at: T.co, word: "co", how: "roll", size: site / S }],
      },
      accent: [{ at: -100, slot: "pick" }, { at: T.emails, slot: "you" }, { at: T.spam, slot: "pick" }, { at: T.invoices, slot: "you" }, { at: T.clear + 8, slot: "pick" }],
      place: [
        { at: T.emails, size: 166, y: 600, len: 16 }, { at: T.clear, y: 900, len: 10 },
        { at: T.domains, size: 200, y: 430, len: 14 }, { at: T.later + 6, size: S, y: 640, len: 20 }, { at: T.name, y: 500, len: 18 }, { at: T.pay, y: 690, len: 18 },
      ],
    },
    { id: "back", text: "Let's go\n{b:back}.", x: 72, y: 760, size: 254, leading: 0.94, ink: GROUND, slot: GROUND, in: { at: T.lets, len: 9 }, out: { at: T.back + 1, len: 2 } },
  ],
  floods: [{ at: T.flood, len: 16, from: "a.stop", ink: CORAL }],
  back: [{ at: T.back, len: T.backLen, to: T.gone - 4 }],
  rest_from: T.pay,
  bed: [
    { from: 0, to: T.end + 8, chord: ["D2", "A2", "F3"], db: -40, fade: 24, fall: 6 },
    { from: T.o, to: T.later + 10, chord: ["F2", "C3", "A3"], db: -40, fade: 24, fall: 14 },
    { from: T.reply, to: T.over, chord: ["F2", "C3", "A3", "G4"], db: -39, fade: 20, fall: 30 },
  ],
};
