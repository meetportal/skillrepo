import { Film } from "../kits/type-cast";

/** Word starts from the voice, in frames. */
const T = {
  okay: -5, ill: 21, just: 32, send: 39, every: 45, from: 56, my: 59, main: 64, domain: 71, what: 93, could: 102, go: 106, wrong: 110,
  oh: 142, no: 152, spam: 175, and: 206, it: 214, took: 220, mine: 228, invoices: 232, taken: 240, fine: 265, wait: 294, you: 315, can: 325, pick: 331, different: 336, domains: 349, picked: 351,
  ones: 370, just2: 382, for: 390, cold: 396, email: 403, have: 426, warm: 441, them: 446, up: 451, first: 464, slow: 482, slow2: 517, okay2: 544, this: 556, is: 561, actually: 570, working: 578,
  reply: 602, so: 630, that: 638, whats: 645, mail: 652, infra: 659, does: 670, start: 684, free: 698, at: 708, co: 723, pay: 763, told: 801, end: 840,
};
const BUTTER = "#F6DE8C", BLACK = "#17130D", BRICK = "#A5321B";
/** Spam and the answer come from the same place: same face, same spot, same ground. */
const VERDICT = { role: "world", width: 920, x: 80, y: 770, align: "l" } as const;
export const film: Film = {
  id: "296-english-type-cast",
  frames: T.end,
  cast: {
    sure: { face: "dela", colour: BLACK, side: "l", enter: "push", tempo: 4 },
    faint: { face: "antonio", colour: BLACK, side: "l", enter: "cut", tempo: 4 },
    learns: { face: "newsreader", colour: BLACK, side: "l", enter: "rise", tempo: 4 },
    clerk: { face: "courier", colour: BLACK, side: "l", enter: "cut" },
    world: { face: "courier", colour: BUTTER, side: "l", enter: "cut" },
  },
  grounds: [
    { at: 0, colour: BUTTER }, { at: T.spam - 1, colour: BRICK }, { at: T.fine - 3, colour: BUTTER },
    { at: T.slow - 3, colour: BLACK, how: "down", len: 12 }, { at: T.okay2 - 10, colour: BUTTER, how: "up", len: 10 }, { at: T.reply - 1, colour: BLACK }, { at: T.mail - 2, colour: BUTTER },
  ],
  lines: [
    { id: "plan", role: "sure", say: "Okay.\nI'll just\nsend\nevery\nthing\nfrom my\nmain\ndomain.", beats: [T.okay, T.ill, T.just, T.send, T.every, T.every + 5, T.from, T.my, T.main, T.domain], at: T.okay, width: 920, block: true, gap: 34, y: 860, climb: 1232, out: 88, exit: "up", exitLen: 7, set: true },
    { id: "question", role: "sure", say: "What\ncould\ngo\nwrong?", beats: [T.what, T.could, T.go, T.wrong], at: T.what, width: 690, block: true, gap: 46, x: 80, y: 454, out: 124, exit: "drain" },
    { id: "ohno", role: "faint", say: "Oh\nno.", beats: [T.oh, T.no], at: T.oh, size: 462, lead: 1.13, x: 80, y: 790, from: { line: "question", len: 14 }, out: T.spam - 1, shiver: [{ at: T.no + 2, len: 18, px: 9 }], set: true },
    { id: "spam", ...VERDICT, say: "Spam.", at: T.spam - 1, out: T.fine - 3 },
    { id: "took", role: "faint", say: "And it took my", beats: [T.and, T.it, T.took, T.mine], at: T.and, colour: BUTTER, size: 84, x: 80, y: 960, out: T.fine - 3 },
    { id: "invoices", role: "faint", say: "invoices.", at: T.invoices, colour: BUTTER, width: 920, x: 80, y: 1288, moves: [{ at: T.taken, len: 12, y: 1130, curve: "soft" }], recast: [{ at: T.taken, word: 0, to: "world", how: "spread", len: 11 }], out: T.fine - 3 },
    { id: "fine", role: "sure", say: "Fine.", at: T.fine - 3, enterLen: 6, size: 56, x: 80, y: 1290, out: T.pick, exit: "down" },
    { id: "wait", role: "learns", say: "Wait\u2026", at: T.wait - 4, size: 128, x: 1000, align: "r", y: 560, out: T.you - 2 },
    { id: "pick", role: "learns", say: "you can pick", beats: [T.you - 2, T.can - 2, T.pick - 2], at: T.you - 2, size: 70, x: 80, y: 402, moves: [{ at: T.picked, len: 9, y: 640, curve: "soft" }], out: T.ones - 2 },
    // the same word in three faces, all equally wide; then the one that is picked
    { id: "dif1", role: "sure", say: "different", at: T.different - 1, enter: "cut", width: 920, x: 80, y: 596, out: T.picked, quick: true },
    { id: "dif2", role: "faint", say: "different", at: T.different + 4, width: 920, x: 80, y: 912, out: T.picked, quick: true },
    { id: "dif3", role: "clerk", say: "different", at: T.different + 9, width: 920, x: 80, y: 1076, out: T.picked, quick: true },
    { id: "different", role: "learns", say: "different", at: T.picked, enter: "cut", width: 920, x: 80, y: 880, out: T.ones - 2 },
    { id: "domains", role: "learns", say: "domains?", at: T.picked, enter: "cut", width: 920, x: 80, y: 1110, out: T.ones - 2 },
    { id: "ones", role: "learns", say: "Ones just for", beats: [T.ones - 2, T.just2 - 2, T.for - 2], at: T.ones - 2, size: 62, x: 80, y: 366, out: T.have },
    { id: "have", role: "learns", say: "And you have to", at: T.have, enter: "cut", beats: [T.have, T.have, T.have, T.have], size: 62, x: 80, y: 366, moves: [{ at: T.warm - 4, len: 11, y: 804, curve: "soft" }], out: T.slow },
    { id: "cold", role: "faint", say: "cold", at: T.cold - 1, width: 920, x: 80, y: 1024, recast: [{ at: T.warm - 6, word: 0, to: "sure", say: "warm", how: "spread", len: 9 }], out: T.slow },
    { id: "email", role: "learns", say: "email.", at: T.email - 2, size: 118, x: 80, y: 1246, out: T.have },
    { id: "first", role: "learns", say: "them up\nfirst.", beats: [T.them - 2, T.up - 2, T.first - 5], at: T.them - 2, enterLen: 8, size: 100, x: 80, y: 1214, out: T.slow, set: true },
    { id: "slow", role: "sure", say: "Slow\u2026", at: T.slow, colour: BUTTER, size: 76, x: 80, y: 1290, enter: "rise", enterLen: 20, out: T.okay2 - 6 },
    { id: "slower", role: "calm", say: "slow\u2026", at: T.slow2 - 2, width: 920, x: 80, y: 900, enter: "spell", enterLen: 4, out: T.okay2 - 1, set: true },
    // black on black until the light comes up under it
    { id: "okay", role: "learns", say: "Okay,", at: T.okay2 - 10, over: true, width: 920, x: 80, y: 640, enter: "cut", out: T.reply - 1, set: true },
    { id: "works", role: "learns", say: "this is actually", beats: [T.this - 2, T.is - 2, T.actually - 2], at: T.this - 2, size: 50, x: 80, y: 860, out: T.reply - 1 },
    { id: "working", role: "learns", say: "working.", at: T.working - 2, width: 920, x: 80, y: 1080, out: T.reply - 1 },
    // the same judge on the same spot, but this one arrives
    { id: "reply", ...VERDICT, say: "Reply!", at: T.reply - 1, enter: "push", out: T.mail - 2 },
    // the answer is still there while it is understood; the name comes with the cut
    { id: "so", role: "learns", say: "So that's what", beats: [T.so - 3, T.that - 2, T.whats - 3], at: T.so - 3, enter: "cut", width: 920, colour: BUTTER, x: 80, y: 980, out: T.mail - 2 },
    { id: "name", role: "sure", say: "Mail\n[learns:infra]", beats: [T.mail - 2, T.infra - 2], at: T.mail - 2, width: 920, block: true, gap: 50, x: 80, y: 690, recast: [{ at: T.co - 4, word: 1, to: "learns", say: "infra.co", how: "blend", len: 12 }] },
    { id: "does", role: "learns", say: "does.", at: T.does - 4, enterLen: 4, size: 70, x: 1000, align: "r", y: 1250, out: 684 },
    { id: "start", role: "learns", say: "Start free at", beats: [T.start + 4, T.free, T.at - 2], at: T.start + 4, size: 46, x: 80, y: 345 },
    { id: "pay", role: "learns", say: "Pay only when it works.", beats: [T.pay - 2, 767, 771, 777, 783], at: T.pay - 2, width: 920, x: 80, y: 1052 },
    // low, small and on the other side: the one of "Fine." has the last word, and is already growing again
    { id: "told", role: "sure", say: "Told you.", beats: [T.told, T.told + 6], at: T.told, size: 62, x: 1000, align: "r", y: 1266, drift: 1.1 },
  ],
  rest_from: T.pay,
  // every voice has its own sound: the sure one lands with weight, the faint one is glass, the one who learns is plucked, the world is a key that is struck
  bed: [
    { from: 0, to: 126, chord: ["D2", "A2", "D3"], db: -37, fade: 20, fall: 5 }, { from: 176, to: 262, chord: ["D2", "Bb2", "E3"], db: -37, fade: 10, fall: 10 },
    { from: 300, to: 480, chord: ["G2", "D3", "B3"], db: -39, fade: 30 }, { from: 478, to: 600, chord: ["Bb2", "F3", "D4"], db: -39, fade: 30, fall: 6 }, { from: 630, to: 840, chord: ["D3", "A3", "F#4"], db: -37, fade: 26, fall: 30 },
  ],
  sounds: [
    ...[[T.okay, "D3", -15], [T.ill, "D3", -21], [T.just, "D3", -23], [T.send, "A2", -19], [T.every, "D3", -19], [T.every + 5, "A2", -18], [T.from, "D3", -23], [T.my, "D3", -24], [T.main, "G2", -17], [T.domain, "D2", -14],
      [T.what, "D3", -19], [T.could, "D3", -19], [T.go, "A2", -15], [T.wrong, "D2", -14]].map(([f, note, db]) => ({ f: (f as number) + 7, s: "thud", note, db })),
    { f: 128, s: "air", len: 20, db: -30 }, { f: T.oh, s: "glass", note: "A5", db: -22 }, { f: T.no, s: "glass", note: "F5", db: -20 },
    { f: T.spam - 1, s: "stamp", note: "D2", db: -10 }, ...[0, 1, 2, 3].map((i) => ({ f: T.spam + 1 + i * 2, s: "key", db: -27 })),
    ...Array.from({ length: 9 }, (_, i) => ({ f: Math.round(T.taken + (i * 11) / 9), s: "key", db: -24, pan: -0.4 + i * 0.1 })),
    { f: T.fine + 3, s: "thud", note: "D3", db: -20 }, { f: T.wait - 3, s: "pluck", note: "B4", db: -25 },
    { f: T.different - 1, s: "thud", note: "D3", db: -19 }, { f: T.different + 4, s: "glass", note: "D5", db: -23 }, { f: T.different + 9, s: "key", db: -18 }, { f: T.picked, s: "pluck", note: "G4", db: -19 },
    { f: T.cold - 1, s: "glass", note: "G5", db: -24 }, { f: T.email - 2, s: "pluck", note: "D4", db: -28 }, ...[["G3", 0], ["B3", 2], ["D4", 5], ["G4", 7]].map(([note, k]) => ({ f: T.warm - 4 + (k as number), s: "pluck", note, db: -21 })), { f: T.warm + 3, s: "thud", note: "G2", db: -17 }, { f: T.first - 2, s: "pluck", note: "B4", db: -28 },
    { f: T.slow - 2, s: "air", len: 18, db: -32 }, { f: T.slow + 4, s: "thud", note: "Bb2", db: -23 }, { f: T.slow2 - 2, s: "pluck", note: "D4", db: -23 }, { f: T.slow2 + 6, s: "pluck", note: "F4", db: -26 },
    { f: T.okay2 - 1, s: "pluck", note: "D4", db: -20 }, { f: T.okay2 - 1, s: "pluck", note: "F4", db: -24 }, { f: T.working - 2, s: "pluck", note: "Bb4", db: -24 },
    { f: T.reply + 6, s: "stamp", note: "D2", db: -12 }, { f: T.reply + 9, s: "pluck", note: "D5", db: -18 }, { f: T.reply + 12, s: "pluck", note: "F#5", db: -18 }, { f: T.reply + 15, s: "pluck", note: "A5", db: -19 },
    { f: T.mail + 5, s: "thud", note: "D3", db: -16 }, { f: T.infra + 2, s: "pluck", note: "A4", db: -21 }, { f: T.co, s: "pluck", note: "D5", db: -23 }, { f: T.pay, s: "pluck", note: "F#4", db: -28 }, { f: 783, s: "pluck", note: "A4", db: -28 },
    { f: T.told + 7, s: "thud", note: "D3", db: -18 }, { f: T.told + 13, s: "thud", note: "D2", db: -15 },
  ],
};
film.cast.calm = { ...film.cast.learns!, colour: BUTTER };
