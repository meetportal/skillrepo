import { Film, fitSize } from "../kits/one-slot";

/** You chose today. One sentence from the first frame to the last; what is chosen in it is also what comes of it. Frames from voice_onsets.py. */
const T = {
  setup: 8, today: 40, gone: 91, spam: 120, invoices: 166, clear: 231, end: 240, flood: 268, back: 299, backLen: 30,
  try: 334, o: 362, right: 378, domains: 414, slow: 455, limit: 508, later: 549, reply: 583,
  name: 622, easy: 646, free: 700, address: 720, co: 748, pay: 765, again: 808, over: 840,
};
const S = 281, site = fitSize("Mailinfra.co", 924);
export const film: Film = {
  id: "308-english-one-slot", frames: T.over,
  look: { ground: "#CDD9E2", ink: "#131A22", slot: "#DB3A24", pale: "#AEBFCC", face: "dmsans", track: -0.03 },
  sentences: [
    {
      id: "a", text: "{you:You}\n{verb:chose}\n{pick}.{co}", x: 72, y: 500, size: S, leading: 0.94,
      slots: {
        you: [
          { at: T.invoices, word: "Your invoices", how: "keep", fit: 924, len: 14 },
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.free, word: "Start", how: "roll" },
        ],
        verb: [
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.o, word: "choose", how: "keep" },
          { at: T.free + 3, word: "free at", how: "roll" },
        ],
        pick: [
          { at: -12, how: "wheel", list: ["later", "the setup", "today", "never", "maybe"], start: -1, stops: [[T.setup, 1, 14], [T.today, 2, 11]], below: 3, close: T.today + 15 },
          { at: T.gone, how: "empty" },
          { at: T.spam, word: "spam", how: "drop", fit: 930 },
          { at: T.clear, how: "empty", len: 10, step: 0.2 },
          { at: T.end, word: "The end", how: "roll", fit: 930, len: 10 },
          { at: T.try, word: "today", how: "refuse", from: "below", depth: 0.55, len: 24, hold: 5 },
          { at: T.right, word: "the setup", how: "roll", fit: 930 },
          { at: T.domains - 4, word: "separate domains", how: "roll", fit: 924 },
          { at: T.slow, word: "a slow warm-up", how: "add", fit: 924, len: 20 },
          { at: T.limit, word: "a daily limit", how: "add", fit: 924 },
          { at: T.later, how: "empty" },
          { at: T.reply, word: "a reply", how: "lift", fit: 920 },
          { at: T.name, word: "Mailinfra", how: "roll", fit: 924 },
          { at: T.easy, how: "wheel", list: ["Mailinfra", "Mailinfra", "Mailinfra", "Mailinfra", "Mailinfra"], start: 0, stops: [[T.easy + 16, 1, 12]], below: 3, fit: 924, close: T.free - 12 },
          { at: T.address, how: "size", size: site / S, len: 16 },
        ],
        co: [{ at: T.co, word: "co", how: "roll", size: site / S }],
      },
      accent: [{ at: -100, slot: "pick" }, { at: T.invoices, slot: "you" }, { at: T.end, slot: "pick" }],
      place: [
        { at: T.clear, y: 900, len: 10 }, { at: T.domains - 4, size: 150, v: "mid", y: 800, len: 16 }, { at: T.later + 6, size: S, v: "top", y: 640, len: 20 }, { at: T.name, y: 500, len: 18 },
      ],
    },
    { id: "b", text: "Only pay\n{when:when it works}.", x: 72, y: 1142, size: 132, leading: 0.98, in: { at: T.pay }, slots: { when: [{ at: T.again, word: "today", how: "refuse", from: "below", len: 22, hold: 3 }] } },
  ],
  floods: [{ at: T.flood, len: 18, from: "a.stop", ink: "#DB3A24" }],
  back: [{ at: T.back, len: T.backLen, to: T.gone + 15 }],
  rest_from: T.pay,
  bed: [
    { from: 0, to: T.end + 8, chord: ["D2", "A2", "F3"], db: -40, fade: 24, fall: 6 },
    { from: T.try, to: T.later + 10, chord: ["F2", "C3", "A3"], db: -40, fade: 24, fall: 14 },
    { from: T.reply, to: T.over, chord: ["F2", "C3", "A3", "G4"], db: -39, fade: 20, fall: 30 },
  ],
};
