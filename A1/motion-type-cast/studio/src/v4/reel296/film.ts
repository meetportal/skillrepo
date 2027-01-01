import { Film } from "../kits/type-cast";

/** Word starts from the voice, in frames. */
const T = {
  okay: -5, ill: 21, just: 32, send: 39, every: 45, from: 56, my: 59, main: 64, domain: 71, what: 93, could: 102, go: 106, wrong: 110,
  oh: 142, no: 152, spam: 175, and: 206, it: 214, took: 220, mine: 228, invoices: 232, taken: 246, fine: 265, wait: 294, you: 315, can: 325, pick: 331, different: 336, domains: 349,
  ones: 370, just2: 382, for: 390, cold: 396, email: 403, warm: 441, first: 464, slow: 482, slow2: 517, okay2: 544, this: 556, is: 561, actually: 570, working: 578,
  reply: 602, so: 630, that: 638, whats: 645, mail: 652, infra: 659, does: 670, start: 684, free: 698, at: 708, co: 723, pay: 763, told: 806, end: 840,
};
const BUTTER = "#F6DE8C", BLACK = "#17130D", BRICK = "#A5321B";
/** Spam and the answer come from the same place: same face, same spot, same ground. */
const VERDICT = { role: "world", width: 900, x: 90, y: 800, align: "l" } as const;

export const film: Film = {
  id: "296-english-type-cast",
  frames: T.end,
  cast: {
    sure: { face: "dela", colour: BLACK, side: "l", enter: "drop", tempo: 4 },
    faint: { face: "antonio", colour: BLACK, side: "l", enter: "cut", tempo: 4 },
    learns: { face: "newsreader", colour: BLACK, side: "l", enter: "rise", tempo: 4 },
    clerk: { face: "courier", colour: BLACK, side: "l", enter: "cut" },
    world: { face: "courier", colour: BUTTER, side: "l", enter: "cut" },
  },
  grounds: [
    { at: 0, colour: BUTTER }, { at: T.spam - 1, colour: BRICK }, { at: T.fine - 3, colour: BUTTER },
    { at: T.slow - 6, colour: BLACK, how: "down", len: 12 }, { at: T.okay2 - 14, colour: BUTTER, how: "up", len: 12 }, { at: T.reply - 1, colour: BRICK }, { at: T.so - 3, colour: BUTTER },
  ],
  lines: [
    { id: "plan", role: "sure", say: "Okay.\nI'll just\nsend\nevery\nthing\nfrom my\nmain\ndomain.", beats: [T.okay, T.ill, T.just, T.send, T.every, T.every + 5, T.from, T.my, T.main, T.domain], at: T.okay, width: 920, block: true, gap: 30, y: 860, climb: 1285, out: 88, exit: "up", exitLen: 7, set: true },
    { id: "question", role: "sure", say: "What\ncould\ngo\nwrong?", beats: [T.what, T.could, T.go, T.wrong], at: T.what, width: 800, block: true, gap: 28, x: 80, y: 520, out: 124, exit: "drain" },
    { id: "ohno", role: "faint", say: "Oh\nno.", beats: [T.oh, T.no], at: T.oh, size: 462, lead: 1.13, x: 540, align: "c", y: 790, from: { line: "question", len: 14 }, out: T.spam - 1, shiver: [{ at: T.no + 2, len: 18, px: 9 }], set: true },
    { id: "spam", ...VERDICT, say: "Spam.", at: T.spam - 1, out: T.fine - 3 },
    { id: "took", role: "faint", say: "And it took my", beats: [T.and, T.it, T.took, T.mine], at: T.and, colour: BUTTER, size: 84, x: 90, y: 1000, out: T.fine - 3 },
    { id: "invoices", role: "faint", say: "invoices.", at: T.invoices, colour: BUTTER, width: 900, x: 90, y: 1270, recast: [{ at: T.taken, word: 0, to: "world", how: "blend", len: 7 }], out: T.fine - 3 },
    { id: "fine", role: "sure", say: "Fine.", at: T.fine - 5, size: 56, x: 80, y: 1290, out: T.pick, exit: "down" },
    { id: "wait", role: "learns", say: "Wait\u2026", at: T.wait - 3, size: 128, x: 1000, align: "r", y: 560, out: T.you - 2 },
    { id: "pick", role: "learns", say: "you can pick", beats: [T.you - 2, T.can - 2, T.pick - 2], at: T.you - 2, size: 70, x: 80, y: 620, out: T.ones - 2 },
    { id: "different", role: "learns", say: "different", at: T.different - 1, width: 920, x: 80, y: 880, enter: "cut", recast: [{ at: T.different + 2, word: 0, to: "learns", how: "run", via: ["sure", "faint", "clerk"], len: 12 }], out: T.ones - 2 },
    { id: "domains", role: "learns", say: "domains?", at: T.domains - 2, size: 70, x: 1000, align: "r", y: 1070, out: T.ones - 2 },
    { id: "ones", role: "learns", say: "Ones just for", beats: [T.ones - 2, T.just2 - 2, T.for - 2], at: T.ones - 2, size: 62, x: 80, y: 380, out: T.warm - 6, exit: "up" },
    { id: "cold", role: "faint", say: "cold", at: T.cold - 1, width: 900, x: 90, y: 970, recast: [{ at: T.warm - 4, word: 0, to: "sure", say: "warm", how: "blend", len: 9 }], out: T.slow - 2 },
    { id: "email", role: "learns", say: "email", at: T.email - 2, size: 118, x: 80, y: 1180, out: T.slow - 2 },
    { id: "first", role: "learns", say: "first.", at: T.first - 3, size: 62, x: 1000, align: "r", y: 1290, out: T.slow - 2 },
    { id: "slow", role: "sure", say: "Slow\u2026", at: T.slow - 2, colour: BUTTER, width: 900, x: 90, y: 860, enter: "rise", enterLen: 24, recast: [{ at: T.slow2 - 3, word: 0, to: "calm", how: "blend", len: 20 }], out: T.okay2 - 2 },
    { id: "okay", role: "learns", say: "Okay,", at: T.okay2 - 1, width: 920, x: 80, y: 860, enter: "cut", moves: [{ at: T.this - 6, len: 14, y: 620 }], out: T.reply - 1 },
    { id: "works", role: "learns", say: "this is actually\n[*1.9:working.]", beats: [T.this - 2, T.is - 2, T.actually - 2, T.working - 2], at: T.this - 2, size: 70, x: 80, y: 960, out: T.reply - 1 },
    { id: "reply", ...VERDICT, say: "Reply!", at: T.reply - 1, out: T.so - 3 },
    { id: "so", role: "learns", say: "So that's what", beats: [T.so - 3, T.that - 2, T.whats - 2], at: T.so - 3, size: 62, x: 80, y: 600, out: T.start - 3 },
    { id: "name", role: "sure", say: "Mail[learns:infra]", beats: [T.mail - 4, T.infra - 3], at: T.mail - 4, width: 920, x: 80, y: 830, recast: [{ at: T.co - 4, word: 1, to: "learns", say: "infra.co", how: "blend", len: 12 }] },
    { id: "does", role: "learns", say: "does.", at: T.does - 2, size: 62, x: 80, y: 990, out: T.start - 3 },
    { id: "start", role: "learns", say: "Start free at", beats: [T.start - 2, T.free - 2, T.at - 2], at: T.start - 2, size: 62, x: 80, y: 600 },
    { id: "pay", role: "learns", say: "Pay only\nwhen it works.", beats: [T.pay - 2, 768, 772, 777, 783], at: T.pay - 2, size: 62, x: 80, y: 990 },
    { id: "told", role: "sure", say: "Told you.", beats: [T.told, T.told + 6], at: T.told, size: 40, x: 1000, align: "r", y: 1290 },
  ],
  rest_from: T.pay,
  bed: [], sounds: [],
};
film.cast.calm = { ...film.cast.learns!, colour: BUTTER };
