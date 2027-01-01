import { Film } from "../kits/type-cast";

/** Word starts from the voice, in frames. */
const T = {
  myth: -4, ya: 15, fact: 22, cold: 40, email: 53, spam: 62, mein: 70, jaata: 74, hai: 85, kyunki: 103, copy: 115, kharab: 125, hai2: 134, no: 147,
  filter: 176, filter2: 190, sabse: 204, pehle: 215, dekhta: 224, hai3: 234, email2: 248, bheja: 262, kisne: 272,
  main: 292, domain: 302, se: 310, bhejo: 314, trust: 334, zyada: 344, milega: 353, yeh: 377, sabse2: 389, mehenga: 403, myth2: 418, hai4: 430,
  toh: 446, fact2: 453, kya: 462, hai5: 466, cold2: 489, email3: 497, ke: 506, liye: 510, alag: 518, domains: 527, dheere: 554, dheere2: 565, warm: 576,
  mail: 600, yehsab: 628, sab: 638, set: 644, kar: 650, deta: 654, hai6: 662, knock: 676, free: 714, mein2: 723, start: 730, karo: 737, paise: 757, tab: 766, jab: 783, kaam: 788, kare: 797, agree: 816, end: 840,
};
const WHITE = "#FFFFFF", BLACK = "#111111", BLUE = "#1B3FE0";
/** Height of the floor. */
const FLOOR = 1290;
/** Every claim starts at the same edge, every verdict comes from the same side at the same height. */
const CLAIM = { role: "claims", x: 80, width: 920, block: true } as const;
export const film: Film = {
  id: "297-hinglish-type-cast",
  frames: T.end,
  cast: {
    claims: { face: "shrikhand", colour: BLACK, side: "l", enter: "grow", tempo: 4 },
    answers: { face: "archivo", colour: BLUE, side: "l", enter: "cut", tempo: 4 },
    claimsw: { face: "shrikhand", colour: WHITE, side: "l", enter: "grow", tempo: 4 },
    answersw: { face: "archivo", colour: WHITE, side: "l", enter: "cut", tempo: 4 },
  },
  // the blue floor is there all the time: claims stand on it, answers grow out of it, and twice it takes the whole frame
  grounds: [
    { at: 0, colour: WHITE }, { at: 0, colour: BLUE, top: FLOOR }, { at: T.yeh - 7, colour: BLUE, how: "right", len: 15 }, { at: T.cold2 - 8, colour: WHITE, how: "down", bottom: FLOOR, len: 12 },
    { at: T.free - 11, colour: BLUE, how: "up", from: FLOOR, len: 14 },
  ],
  lines: [
    { ...CLAIM, id: "q1", say: "Myth", at: T.myth, y: 690, out: T.cold - 1 },
    { id: "ya", role: "claims", say: "ya", at: T.ya, size: 78, align: "c", x: 540, y: 878, enterLen: 6, out: T.cold - 1 },
    { id: "q2", role: "answers", say: "fact?", at: T.fact - 1, width: 920, x: 80, y: FLOOR, out: T.cold - 1 },
    // claim one: piles up, leans, is touched once
    { ...CLAIM, id: "c1", say: "Cold email spam\nmein jaata hai\u2026\nkyunki\ncopy\nkharab hai.", beats: [T.cold, T.email, T.spam, T.mein, T.jaata, T.hai, T.kyunki, T.copy, T.kharab, T.hai2], at: T.cold, enterLen: 7, gap: 26, y: 479, tip: [{ at: T.kharab, len: 16, rot: 2.2 }], out: T.no, exit: "topple" },
    { id: "myth", role: "answers", say: "Myth.", at: T.no - 5, enter: "knock", size: 124, x: -396, y: 667, moves: [{ at: T.no + 1, len: 20, x: 80, curve: "hand" }], over: true, out: T.filter - 1 },
    { id: "filter", role: "answers", say: "Spam filter\nsabse pehle\ndekhta hai\u2026", beats: [T.filter, T.filter2, T.sabse, T.pehle, T.dekhta, T.hai3].map((v) => v - 1), at: T.filter - 1, size: 84, x: 80, y: 400, out: T.main - 1 },
    { id: "bheja", role: "answers", say: "email bheja", beats: [T.email2 - 1, T.bheja - 1], at: T.email2 - 1, size: 84, x: 80, y: 945, out: T.main - 1 },
    { id: "kisne", role: "answers", say: "kisne.", at: T.kisne - 1, width: 920, x: 80, y: FLOOR, out: T.main - 1 },
    // claim two takes the word out of his mouth
    { ...CLAIM, id: "c2", say: "Main\ndomain\nse bhejo,", beats: [T.main, T.domain, T.se, T.bhejo], at: T.main, enterLen: 7, gap: 40, y: 839, out: T.trust - 1 },
    { ...CLAIM, id: "c3", say: "trust\nzyada\nmilega?", beats: [T.trust, T.zyada, T.milega], at: T.trust, enterLen: 7, gap: 40, y: 728, out: T.yeh - 7, exit: "shoved" },
    { id: "yeh", role: "answersw", say: "Yeh sabse", beats: [T.yeh + 1, T.sabse2 - 1], at: T.yeh + 1, size: 84, x: 80, y: 400, out: T.toh - 1 },
    // what is dear gets dearer
    { id: "mehenga", role: "answersw", say: "mehenga", at: T.mehenga - 1, width: 368, x: 80, y: 900, moves: [{ at: T.mehenga + 1, len: 24, size: 2.5, curve: "hand" }], out: T.toh - 1 },
    { id: "mythhai", role: "answersw", say: "myth hai.", beats: [T.myth2 - 1, T.hai4 - 1], at: T.myth2 - 1, size: 84, x: 80, y: 1230, out: T.toh - 1 },
    { id: "toh", role: "claimsw", say: "Toh fact kya hai?", beats: [T.toh, T.fact2, T.kya, T.hai5], at: T.toh, enterLen: 6, width: 620, align: "r", x: 1000, y: FLOOR - 4, out: T.cold2 - 8 },
    { id: "liye", role: "answers", say: "Cold email\nke liye", beats: [T.cold2, T.email3, T.ke, T.liye].map((v) => v - 1), at: T.cold2 - 1, size: 84, x: 80, y: 400, out: T.dheere - 2 },
    { id: "alag", role: "answers", say: "alag", at: T.alag - 1, size: 150, x: 80, y: 960, open: [{ at: T.alag + 3, len: 16, px: 144 }], out: T.dheere - 2 },
    { id: "domains", role: "answers", say: "domains.", at: T.domains - 1, width: 920, x: 80, y: FLOOR, out: T.dheere - 2 },
    { id: "dheere", role: "answers", say: "Dheere\ndheere", beats: [T.dheere - 2, T.dheere2 - 2], at: T.dheere - 2, enter: "rise", enterLen: 18, size: 84, x: 80, y: 700, out: T.mail - 1 },
    { id: "warm", role: "answers", say: "[*0.5:w][*0.6:a][*0.75:r][*0.95:m][*1.15:-][*1.4:u][*1.75:p.]", beats: [0, 2, 4, 6, 8, 10, 12].map((v) => T.warm - 1 + v), at: T.warm - 1, width: 920, x: 80, y: FLOOR - 76, out: T.mail - 1 },
    // the last claim. It is touched like the others, and it stands: the fact goes under it
    { ...CLAIM, id: "name", say: "Mailinfra\nyeh sab set\nkar deta hai.", beats: [T.mail, T.yehsab, T.sab, T.set, T.kar, T.deta, T.hai6], at: T.mail, enterLen: 7, gap: 34, y: 919,
      tip: [{ at: T.hai6, len: 12, rot: 2.2 }, { at: T.knock, len: 9, rot: 10, curve: "soft" }, { at: T.knock + 9, len: 9, rot: 0, curve: "fall" }],
      moves: [{ at: T.knock, len: 10, y: 440, curve: "soft" }, { at: T.knock + 10, len: 8, y: 498, curve: "fall" }],
      recast: [{ at: T.knock + 12, word: "*", to: "answers", how: "blend", len: 10 }], out: T.free - 1 },
    { id: "fact", role: "answers", say: "Fact.", at: T.knock - 5, enter: "knock", width: 920, x: -846, y: FLOOR, moves: [{ at: T.knock + 1, len: 13, x: 80, curve: "glide" }], over: true, out: T.free - 1 },
    { id: "url", role: "answersw", say: "Mailinfra.co", at: T.free - 1, width: 920, x: 80, y: 498 },
    { id: "free", role: "answersw", say: "Free mein start karo.", beats: [T.free, T.mein2, T.start, T.karo].map((v) => v - 1), at: T.free - 1, width: 920, x: 80, y: 640 },
    { id: "pay", role: "answersw", say: "[claimsw:Paise tab,]\njab kaam kare.", beats: [T.paise, T.tab, T.jab, T.kaam, T.kare].map((v) => v - 1), at: T.paise - 1, width: 920, block: true, gap: 50, x: 80, y: 1016,
      recast: [{ at: T.agree, word: 0, to: "answersw", how: "blend", len: 8 }, { at: T.agree + 8, word: 1, to: "answersw", how: "blend", len: 8 }] },
  ],
  rest_from: 764,
  // claims puff themselves up on soft skin, answers are a dry key; a knock is wood on wood, and what falls lands below
  bed: [
    { from: 0, to: 142, chord: ["E2", "B2", "G3"], db: -38, fade: 16, fall: 4 }, { from: 176, to: 366, chord: ["E2", "B2", "G3"], db: -39, fade: 24, fall: 3 },
    { from: 384, to: 440, chord: ["C2", "G2", "E3"], db: -37, fade: 8, fall: 6 }, { from: 486, to: 664, chord: ["A2", "E3", "C4"], db: -39, fade: 24, fall: 5 }, { from: 696, to: 840, chord: ["G2", "D3", "B3"], db: -37, fade: 14, fall: 26 },
  ],
  sounds: [
    ...([[T.myth, "E3", -15], [T.ya, "B3", -24], [T.cold, "E3", -21], [T.email, "G3", -23], [T.spam, "B3", -20], [T.mein, "E3", -25], [T.jaata, "G3", -24], [T.hai, "G3", -25], [T.kyunki, "B2", -20], [T.copy, "E2", -15], [T.kharab, "G2", -19], [T.hai2, "G2", -22],
      [T.main, "E2", -15], [T.domain, "G2", -19], [T.se, "B2", -24], [T.bhejo, "B2", -20], [T.trust, "E3", -17], [T.zyada, "G3", -15], [T.milega, "B3", -18], [T.toh, "E4", -27], [T.fact2, "E4", -27], [T.kya, "G4", -29], [T.hai5, "B4", -28],
      [T.mail, "E2", -14], [T.yehsab, "G2", -21], [T.sab, "G2", -23], [T.set, "B2", -21], [T.kar, "B2", -24], [T.deta, "E3", -23], [T.hai6, "E3", -21]] as [number, string, number][]).map(([f, note, db]) => ({ f: Math.max(0, f + 4), s: "tom", note, db })),
    ...[T.fact, T.filter, T.filter2, T.sabse, T.pehle, T.dekhta, T.hai3, T.email2, T.bheja, T.yeh + 2, T.sabse2, T.myth2, T.hai4, T.cold2, T.email3, T.ke, T.liye, T.domains, T.free, T.mein2, T.start, T.karo, T.jab, T.kaam].map((f) => ({ f: f - 1, s: "key", db: -25 })),
    { f: T.fact - 1, s: "pluck", note: "E4", db: -20 }, { f: T.kisne - 1, s: "key", db: -19 }, { f: T.kisne - 1, s: "pluck", note: "B3", db: -18 },
    { f: T.no - 1, s: "rim", note: "E4", db: -12 }, { f: T.no + 2, s: "air", len: 14, db: -27 }, { f: T.no + 17, s: "land", note: "E2", db: -12 }, { f: T.no + 17, s: "deep", note: "E1", db: -16 },
    { f: T.yeh - 7, s: "rim", note: "E4", db: -14 }, { f: T.yeh - 7, s: "drag", len: 12, db: -22 }, { f: T.yeh + 3, s: "land", note: "C2", db: -13 },
    { f: T.mehenga, s: "stretch", note: "C3", to: "G3", len: 24, db: -23 }, { f: T.mehenga + 24, s: "pluck", note: "G4", db: -22 },
    { f: T.cold2 - 8, s: "air", len: 12, db: -30 }, { f: T.cold2 + 1, s: "pat", note: "A2", db: -22 },
    ...["A4", "C5", "E5", "A5"].map((note, i) => ({ f: T.alag - 1 + i * 4, s: "pluck", note, db: -25 - i })), { f: T.domains - 1, s: "pluck", note: "A3", db: -21 },
    { f: T.dheere, s: "pluck", note: "A3", db: -27 }, { f: T.dheere2, s: "pluck", note: "C4", db: -26 }, ...["A3", "C4", "D4", "E4", "G4", "A4", "C5"].map((note, i) => ({ f: T.warm - 1 + i * 2, s: "pluck", note, db: -29 + i * 1.3 })),
    // the same knock; this time it does not fall
    { f: T.knock - 1, s: "rim", note: "E4", db: -12 }, { f: T.knock + 1, s: "drag", len: 12, db: -23 }, { f: T.knock + 18, s: "land", note: "G2", db: -11 }, { f: T.knock + 18, s: "deep", note: "G1", db: -16 },
    ...["G3", "B3", "D4", "G4"].map((note, i) => ({ f: T.knock + 18 + i * 2, s: "pluck", note, db: -18 - i })),
    { f: T.free - 11, s: "air", len: 14, db: -28 }, { f: T.free, s: "pluck", note: "G3", db: -22 },
    { f: T.paise + 3, s: "tom", note: "G2", db: -20 }, { f: T.tab + 3, s: "tom", note: "B2", db: -22 }, { f: T.kare - 1, s: "key", db: -22 }, { f: T.kare - 1, s: "pluck", note: "D4", db: -23 },
    { f: T.agree + 5, s: "pluck", note: "B4", db: -20 }, { f: T.agree + 13, s: "pluck", note: "G4", db: -18 }, { f: T.agree + 13, s: "land", note: "G2", db: -18 },
  ],
};
