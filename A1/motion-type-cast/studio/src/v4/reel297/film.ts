import { Film } from "../kits/type-cast";

/** Word starts from the voice, in frames. */
const T = {
  myth: -4, ya: 15, fact: 22, cold: 45, spam: 67, mein: 74, jaata: 79, hai: 90, kyunki: 102, copy: 114, kharab: 124, hai2: 133, no: 146,
  filter: 182, filter2: 196, sabse: 210, pehle: 221, dekhta: 230, hai3: 240, email2: 255, bheja: 268, kisne: 278,
  main: 298, domain: 308, se: 317, bhejo: 320, trust: 340, zyada: 351, milega: 359, yeh: 384, sabse2: 395, mehenga: 410, myth2: 425, hai4: 437,
  toh: 448, fact2: 455, kya: 464, hai5: 468, cold2: 490, email3: 499, ke: 508, liye: 512, alag: 521, domains: 528, dheere: 555, dheere2: 566, warm: 578,
  mail: 602, yehsab: 629, sab: 639, set: 646, kar: 652, deta: 656, hai6: 664, knock: 671, sink: 698, free: 707, mein2: 715, start: 722, karo: 729, paise: 749, tab: 759, jab: 776, kaam: 781, kare: 790, agree: 783, lift: 807, end: 840,
};
const WHITE = "#FFFFFF", BLACK = "#111111", BLUE = "#1B3FE0";
/** Height of the floor. */
const FLOOR = 1290, PLATE = 1098;
/** Every claim starts at the same edge, every verdict comes from the same side at the same height. */
const CLAIM = { role: "claims", x: 80, width: 920, block: true } as const;
export const film: Film = {
  id: "297-hinglish-type-cast",
  frames: T.end,
  cast: {
    claims: { face: "shrikhand", colour: BLACK, side: "l", enter: "grow", tempo: 4 },
    answers: { face: "archivo", colour: BLUE, side: "l", enter: "rise", tempo: 4 },
    claimsw: { face: "shrikhand", colour: WHITE, side: "l", enter: "grow", tempo: 4 },
    answersw: { face: "archivo", colour: WHITE, side: "l", enter: "rise", tempo: 4 },
  },
  // the blue floor is there all the time: claims stand on it, answers grow out of it, and once it takes the whole frame
  grounds: [
    { at: 0, colour: WHITE }, { at: 0, colour: BLUE, top: FLOOR }, { at: T.yeh - 7, colour: BLUE, how: "right", len: 15 }, { at: T.cold2 - 8, colour: WHITE, how: "down", bottom: FLOOR, len: 12 },
    { at: T.lift, colour: BLUE, how: "up", from: FLOOR, top: PLATE, len: 13 },
  ],
  lines: [
    { ...CLAIM, id: "q1", say: "Myth", at: T.myth, y: 690, out: T.cold - 1 },
    { id: "ya", role: "claims", say: "ya", at: T.ya, size: 78, align: "c", x: 540, y: 878, enterLen: 6, out: T.cold - 1 },
    { id: "q2", deep: true, role: "answers", say: "fact?", at: T.fact - 3, enterLen: 10, width: 920, x: 80, y: FLOOR, out: T.cold - 4, exit: "sink", exitLen: 6 },
    // claim one: piles up, leans, is touched once
    // (taller than the reading zone on purpose: every word was read on the floor, then it is carried up)
    { ...CLAIM, id: "c1", width: 910, set: true, say: "Cold email\nspam mein\njaata hai\u2026\nkyunki\ncopy\nkharab hai.", beats: [T.cold, T.cold + 4, T.spam, T.mein, T.jaata, T.hai, T.kyunki, T.copy, T.kharab, T.hai2], at: T.cold, enterLen: 7, gap: 22, y: FLOOR - 12, climb: FLOOR - 12, tip: [{ at: T.kharab, len: 16, rot: 1.3 }], out: T.no, exit: "topple" },
    { id: "myth", role: "answers", say: "Myth.", at: T.no - 5, enter: "knock", width: 760, x: 80, y: 860, shove: "c1", over: true, out: T.filter - 2, exit: "up", exitLen: 9 },
    // the answer comes up out of the ground like a lift; whatever comes next sends the rest away
    { id: "filter", role: "answers", deep: true, say: "Spam filter\nsabse pehle", beats: [T.filter, T.filter2, T.sabse, T.pehle].map((v) => v - 3), at: T.filter - 3, enterLen: 10, width: 920, block: true, gap: 34, x: 80, y: FLOOR - 50, climb: FLOOR - 50, push: [{ by: "looks", dy: -1900, len: 14 }], out: T.dekhta + 8 },
    // it looks: from one side to the other, and only then asks
    { id: "looks", role: "answers", deep: true, say: "dekhta hai\u2026", beats: [T.dekhta - 3, T.hai3 - 3], at: T.dekhta - 3, enterLen: 10, width: 740, x: 80, y: FLOOR - 50, moves: [{ at: T.hai3 + 2, len: 13, x: 260, curve: "hand" }, { at: T.email2 - 6, len: 12, y: FLOOR - 280, curve: "soft" }, { at: T.kisne - 5, len: 14, y: -900, curve: "soft" }], out: T.kisne + 8 },
    { id: "bheja", role: "answers", deep: true, say: "email bheja", beats: [T.email2 - 3, T.bheja - 3], at: T.email2 - 3, enterLen: 10, width: 920, x: 80, y: FLOOR - 50, moves: [{ at: T.kisne - 5, len: 14, y: -670, curve: "soft" }], out: T.kisne + 8 },
    { id: "kisne", deep: true, role: "answers", say: "kisne.", at: T.kisne - 2, enterLen: 9, width: 920, x: 80, y: FLOOR, out: T.main - 1 },
    // claim two takes the word out of his mouth
    { ...CLAIM, id: "c2", say: "Main\ndomain\nse bhejo,", beats: [T.main, T.domain, T.se, T.bhejo], at: T.main, enterLen: 7, gap: 40, y: FLOOR - 12, climb: FLOOR - 50, out: T.trust - 1 },
    { ...CLAIM, id: "c3", say: "trust\nzyada\nmilega?", beats: [T.trust, T.zyada, T.milega], at: T.trust, enterLen: 7, gap: 40, y: FLOOR - 12, climb: FLOOR - 54, out: T.yeh - 7, exit: "shoved" },
    { id: "yeh", role: "answersw", say: "Yeh sabse", beats: [T.yeh + 1, T.sabse2 - 1], at: T.yeh + 1, size: 100, x: 80, y: 730, moves: [{ at: T.mehenga + 1, len: 24, y: 622, size: 0.66, curve: "hand" }], out: T.toh - 1 },
    // what is dear gets dearer
    { id: "mehenga", role: "answersw", say: "mehenga", at: T.mehenga - 2, enterLen: 8, width: 368, x: 80, y: 860, moves: [{ at: T.mehenga + 1, len: 24, size: 2.5, curve: "hand" }], out: T.toh - 1 },
    { id: "mythhai", role: "answersw", say: "myth hai.", beats: [T.myth2 - 3, T.hai4 - 5], at: T.myth2 - 3, size: 66, x: 80, y: 1036, out: T.toh - 1 },
    { id: "toh", role: "claimsw", say: "Toh", at: T.toh, enterLen: 6, size: 84, x: 80, y: 700, out: T.cold2 + 4 },
    { id: "tohfact", role: "claimsw", say: "fact", at: T.fact2, enterLen: 8, width: 920, x: 80, y: 1060, out: T.cold2 + 4 },
    { id: "kya", role: "claimsw", say: "kya hai?", beats: [T.kya, T.hai5], at: T.kya, enterLen: 6, size: 84, align: "r", x: 1000, y: 1250, out: T.cold2 + 4 },
    { id: "liye", role: "answers", say: "Cold email\nke liye", beats: [T.cold2, T.email3, T.ke, T.liye].map((v) => v - 3), at: T.cold2 - 3, size: 104, x: 80, y: 480, out: T.dheere - 5 },
    { id: "alag", role: "answers", say: "alag", at: T.alag - 3, enterLen: 8, size: 150, x: 80, y: 960, open: [{ at: T.alag + 3, len: 16, px: 151 }], out: T.dheere - 5 },
    { id: "domains", deep: true, role: "answers", say: "domains.", at: T.domains - 4, enterLen: 8, width: 920, x: 80, y: FLOOR, out: T.dheere - 8, exit: "sink", exitLen: 6 },
    // slowly is slow: two words take their time to come up, and the third warms up letter by letter
    { id: "dheere", role: "answers", say: "Dheere\ndheere", beats: [T.dheere - 5, T.dheere - 5], at: T.dheere - 5, enter: "cut", size: 124, x: 80, y: FLOOR + 165, moves: [{ at: T.dheere - 5, len: 26, y: FLOOR - 286, curve: "even" }, { at: T.warm - 5, len: 14, y: FLOOR - 616, curve: "soft" }], out: T.mail - 1 },
    { id: "warm", deep: true, role: "answers", say: "[*0.5:w][*0.6:a][*0.75:r][*0.95:m][*1.15:-][*1.4:u][*1.75:p.]", beats: [0, 2, 4, 6, 8, 10, 12].map((v) => T.warm - 3 + v), at: T.warm - 3, enterLen: 8, width: 920, x: 80, y: FLOOR - 70, out: T.mail - 1 },
    // the last claim. It is touched like the others, and it stands: the fact goes under it
    { ...CLAIM, id: "name", say: "Mailinfra\nyeh sab set\nkar deta hai.", beats: [T.mail, T.yehsab, T.sab, T.set, T.kar, T.deta, T.hai6], at: T.mail, enterLen: 7, gap: 34, y: FLOOR - 12, climb: FLOOR - 12,
      tip: [{ at: T.hai6, len: 12, rot: 1.3 }, { at: T.knock, len: 8, rot: 10, curve: "glide" }, { at: T.knock + 10, len: 8, rot: 0, curve: "fall" }],
      moves: [{ at: T.knock, len: 8, y: 436, curve: "glide" }, { at: T.knock + 10, len: 8, y: 498, curve: "fall" }, { at: T.sink, len: 16, y: FLOOR, curve: "hand" }],
      recast: [{ at: T.knock + 12, word: "*", to: "answers", how: "blend", len: 10 }], out: T.sink + 16 },
    { id: "fact", role: "answers", say: "Fact.", at: T.knock - 5, enter: "knock", width: 920, x: -846, y: FLOOR, moves: [{ at: T.knock + 2, len: 13, x: 80, curve: "glide" }, { at: T.sink, len: 16, y: FLOOR + 792, curve: "hand" }], over: true, out: T.sink + 16 },
    // all that was said has gone into the ground; the name is what stands on it
    { id: "url", role: "answers", say: "Mailinfra", at: T.sink + 16, enter: "cut", width: 920, x: 80, y: FLOOR, recast: [{ at: T.sink + 22, word: 0, to: "answers", say: "Mailinfra.co", how: "blend", len: 10 }], under: { at: T.lift, colour: WHITE } },
    { id: "free", role: "answers", say: "Free mein start karo.", beats: [T.free, T.mein2, T.start, T.karo].map((v) => v - 2), at: T.free - 2, size: 62, x: 80, y: 480, moves: [{ at: T.lift + 4, len: 9, y: 576, curve: "fall" }] },
    { id: "pay", role: "answers", say: "[claims:Paise tab,]\njab kaam kare.", beats: [T.paise, T.tab, T.jab, T.kaam, T.kare].map((v) => v - 3), at: T.paise - 3, width: 920, block: true, gap: 40, x: 80, y: 790, moves: [{ at: T.lift + 4, len: 9, y: 886, curve: "fall" }],
      recast: [{ at: T.agree, word: 0, to: "answers", how: "blend", len: 8 }, { at: T.agree + 5, word: 1, to: "answers", how: "blend", len: 8 }] },
  ],
  rest_from: 752,
  // claims puff themselves up on soft skin, answers are a dry key; a knock is wood on wood, and what falls lands below
  bed: [
    { from: 0, to: 142, chord: ["E2", "B2", "G3"], db: -38, fade: 16, fall: 4 }, { from: 172, to: 361, chord: ["E2", "B2", "G3"], db: -39, fade: 24, fall: 3 },
    { from: 379, to: 432, chord: ["C2", "G2", "E3"], db: -37, fade: 8, fall: 6 }, { from: 478, to: 655, chord: ["A2", "E3", "C4"], db: -39, fade: 24, fall: 5 }, { from: 686, to: 840, chord: ["G2", "D3", "B3"], db: -37, fade: 14, fall: 30 },
  ],
  sounds: [
    ...([[T.myth, "E3", -15], [T.ya, "B3", -24], [T.cold, "E3", -21], [T.spam, "B3", -20], [T.mein, "E3", -25], [T.jaata, "G3", -24], [T.hai, "G3", -25], [T.kyunki, "B2", -20], [T.copy, "E2", -15], [T.kharab, "G2", -19], [T.hai2, "G2", -22],
      [T.main, "E2", -15], [T.domain, "G2", -19], [T.se, "B2", -24], [T.bhejo, "B2", -20], [T.trust, "E3", -17], [T.zyada, "G3", -15], [T.milega, "B3", -18], [T.toh, "E4", -27], [T.fact2, "E4", -27], [T.kya, "G4", -29], [T.hai5, "B4", -28],
      [T.mail, "E2", -14], [T.yehsab, "G2", -21], [T.sab, "G2", -23], [T.set, "B2", -21], [T.kar, "B2", -24], [T.deta, "E3", -23], [T.hai6, "E3", -21]] as [number, string, number][]).map(([f, note, db]) => ({ f: Math.max(0, f + 4), s: "tom", note, db })),
    ...[T.fact, T.filter, T.filter2, T.sabse, T.pehle, T.dekhta, T.hai3, T.email2, T.bheja, T.yeh + 2, T.sabse2, T.myth2, T.hai4, T.cold2, T.email3, T.ke, T.liye, T.domains, T.free, T.mein2, T.start, T.karo, T.jab, T.kaam].map((f) => ({ f: f - 1, s: "key", db: -25 })),
    { f: T.fact - 1, s: "pluck", note: "E4", db: -20 }, { f: T.kisne - 3, s: "air", len: 8, db: -27 }, { f: T.kisne - 1, s: "key", db: -19 }, { f: T.kisne - 1, s: "pluck", note: "B3", db: -18 },
    { f: T.no - 1, s: "rim", note: "E4", db: -12 }, { f: T.no + 2, s: "air", len: 14, db: -27 }, { f: T.no + 19, s: "land", note: "E2", db: -12 }, { f: T.no + 19, s: "deep", note: "E1", db: -16 },
    { f: T.yeh - 7, s: "rim", note: "E4", db: -14 }, { f: T.yeh - 7, s: "drag", len: 12, db: -22 }, { f: T.yeh + 3, s: "land", note: "C2", db: -13 },
    { f: T.mehenga, s: "stretch", note: "C3", to: "G3", len: 24, db: -23 }, { f: T.mehenga + 24, s: "pluck", note: "G4", db: -22 },
    { f: T.cold2 - 8, s: "air", len: 12, db: -30 }, { f: T.cold2 + 1, s: "pat", note: "A2", db: -22 },
    ...["A4", "C5", "E5", "A5"].map((note, i) => ({ f: T.alag - 1 + i * 4, s: "pluck", note, db: -25 - i })), { f: T.domains - 1, s: "pluck", note: "A3", db: -21 },
    { f: T.dheere, s: "pluck", note: "A3", db: -27 }, { f: T.dheere2, s: "pluck", note: "C4", db: -26 }, ...["A3", "C4", "D4", "E4", "G4", "A4", "C5"].map((note, i) => ({ f: T.warm - 1 + i * 2, s: "pluck", note, db: -29 + i * 1.3 })),
    // the same knock; this time it does not fall
    { f: T.knock - 1, s: "rim", note: "E4", db: -12 }, { f: T.knock + 1, s: "drag", len: 12, db: -23 }, { f: T.knock + 18, s: "land", note: "G2", db: -11 }, { f: T.knock + 18, s: "deep", note: "G1", db: -16 },
    ...["G3", "B3", "D4", "G4"].map((note, i) => ({ f: T.knock + 18 + i * 2, s: "pluck", note, db: -18 - i })),
    { f: T.sink + 1, s: "drag", len: 15, db: -25 }, { f: T.sink + 15, s: "deep", note: "G1", db: -17 }, { f: T.sink + 15, s: "pat", note: "G2", db: -20 }, { f: T.sink + 24, s: "pluck", note: "D5", db: -24 },
    { f: T.paise + 3, s: "tom", note: "G2", db: -20 }, { f: T.tab + 3, s: "tom", note: "B2", db: -22 }, { f: T.kare - 1, s: "key", db: -22 }, { f: T.kare - 1, s: "pluck", note: "D4", db: -23 },
    { f: T.lift, s: "drag", len: 12, db: -28 }, { f: T.agree + 4, s: "pluck", note: "B4", db: -22 }, { f: T.lift + 12, s: "land", note: "G2", db: -13 }, { f: T.lift + 12, s: "deep", note: "G1", db: -18 }, { f: T.lift + 12, s: "pluck", note: "G4", db: -18 }, { f: T.lift + 14, s: "pluck", note: "D5", db: -21 },
  ],
};
