import { Block, FaceName, Film, Page, run, sum } from "../kits/marked-word";

/** Bhejne wale ko. Every letter ends with "Aapka" and a name. The word stays; who stands behind it decides everything. */
const T = { stop: 72, only: 110, cold: 185, name: 194, bill: 249, spam: 281, run: 289, sorry: 316, filter: 367, grow: 375, bare: 428, alag: 446, warm: 489, full: 541, read: 549, ok: 575, inbox: 610, mail: 644, leave: 684, free: 694, paise: 731, addr: 744, line: 754, over: 774, fin: 781, hand: 788, end: 840 };
const PINK = "#F9E0DD", BLUSH = "#FBE9E3", CREAM = "#FBF1DF";
const first = [6, 7, 8, 9, 11, 13];      // the run of letters slows down
const B = 0.64;                   // text of a letter beside its signature
const sign = (words: string, face: FaceName, gap = 0.55) => ({ text: `[Aapka] ${words}`, face, width: 1200, gap });
type Face = { f: FaceName; lead: number; size?: number };
/** A letter: head, text, signature, postscript. */
const letter = (paper: string, { f, lead, size = B }: Face, head: string, hf: FaceName, hs: number, text: string, who: string, ps: string): Page => ({ paper, place: false as const, blocks: [
  { text: head, face: hf, size: hs, width: 1000, leading: 1.05 }, { text, face: f, size, width: 860, leading: lead, gap: 0.25 }, sign(who, f), { text: ps, face: f, size, width: 860, leading: lead, gap: 0.6 }] });
const bask: Face = { f: "baskerville", lead: 1.46 }, rok: Face = { f: "rokkitt", lead: 1.4 }, arch: Face = { f: "archivonarrow", lead: 1.34, size: 0.72 }, work: Face = { f: "worksans", lead: 1.46, size: 0.6 }, ale: Face = { f: "alegreya", lead: 1.38, size: 0.72 }, spec: Face = { f: "spectral", lead: 1.42 };
/** Mail after mail of the same house: the verdict under it grows. */
const loud = (paper: string, face: Face, head: string, hf: FaceName, hs: number, text: string, bf: FaceName, size: number, ps: string): Page => ({ paper, place: false as const, blocks: [
  { text: head, face: hf, size: hs, width: 1000, leading: 1.05 }, { text, face: face.f, size: face.size ?? B, width: 860, leading: face.lead, gap: 0.35 }, { text: "[Aapka]", face: bf, width: 900, gap: 0.55 }, { text: "{n:spam}", face: bf, size, width: 1400, leading: 1.1, gap: 0.12 }, { text: ps, face: face.f, size: face.size ?? B, width: 860, leading: face.lead, gap: 0.35 + 0.42 * size }] });
const day = (text: string, ps: string, paper = PINK, size = 0.74, leading = 1.32): Page => ({ paper, place: false as const, blocks: [{ text, face: "newsreader", size: 0.8, width: 1100, leading: 1.28 }, { text: "[Aapka]\n{n:alag~domain}", face: "newsreader", width: 1200, leading: 1.3, gap: 0.5 }, { text: ps, face: "newsreader", size, width: 1000, leading, gap: 0.6 }] });
/** Every line is one letter to one person: more of them each day. */
const people = (n: number) => ["Meera", "Kabir", "Farah", "Arjun", "Zoya", "Dev", "Tara", "Omar", "Leela"].slice(0, n).map((p) => `Namaste, ${p} ji.`).join("\n");
const invoice = (who: string): Page => letter(BLUSH, rok, "{h:Invoice}", "rokkitt-bold", 1.55, "Kaam do din ka tha.\nChai teen din ki.", who, "Is mahine de dein toh bahut achha. Agle mahine dein toh bhi hum phone zaroor karenge. Chai ka paisa nahi joda. Bas bata diya.");
const filter = (who: string): Page => ({ paper: CREAM, place: false as const, blocks: [
  { text: "{s:Sorry, boss.}", face: "caveat", size: 1.15, width: 1000 },
  { text: "Main gussa nahi hoon.\nNaam ek, toh faisla ek.", face: "caveat", size: 0.68, width: 1000, leading: 1.2, gap: 0.1 },
  { text: `[Aapka]\n${who}`, face: "caveat", width: 1200, leading: 1.06, gap: 0.4 },
  { text: "P.S. Andar kya likha tha,\nwoh maine padha hi nahi.", face: "caveat", size: 0.68, width: 1000, leading: 1.2, gap: 0.7 }] });
/** The name of the house, the largest word of the second half. */
const signed: Block[] = [{ text: "[Aapka]", face: "newsreader-bold", width: 1200 }, { text: "{n:Mailinfra}", face: "newsreader-bold", size: 1.9, width: 1400, leading: 1, gap: 0.12 }];
const end = (n: number): Page => ({ paper: CREAM, place: false, blocks: ([
  ...signed,
  { text: "P.S. {f:Free mein start karo.}", face: "newsreader", size: 0.79, width: 1200, gap: 0.7 },
  { text: "{p:Paise tab, jab kaam kare.}", face: "newsreader", size: 0.79, width: 1200, gap: 0.06 },
  { text: "{u:mailinfra.co}", face: "newsreader-bold", size: 0.94, width: 1200, gap: 0.5 }] as Block[]).slice(0, n) });
/** The last picture: the sender, the address, and the reader's own hand. */
const last = (n: number): Page => ({ paper: CREAM, place: false, blocks: ([
  ...signed,
  { text: "{u:mailinfra.co}", face: "newsreader-bold", size: 0.94, width: 1200, gap: 0.44 },
  { text: "{q:Yeh wala maine}", face: "caveat", size: 1.04, width: 1500, x: -22, gap: 0.46 },
  { text: "{q:poora padha.}", face: "caveat", size: 1.04, width: 1500, gap: -0.14 },
  { text: "{z:Spam filter}", face: "caveat", size: 0.7, width: 1200, gap: 0.14 }] as Block[]).slice(0, n) });

/** The one letter he reads, and what he writes under it. */
const letterRead = (n: number): Page => ({ paper: PINK, place: false, blocks: ([
  { text: "{a:Namaste, Meera ji.}\n{b:Aapki chai pi.}\n{c:Kamaal hai.}\n{d:Sabko milni chahiye.}", face: "newsreader", size: 0.8, width: 1100, leading: 1.28 },
  { text: "[Aapka]\n{n:alag~domain}", face: "newsreader", width: 1200, leading: 1.3, gap: 0.5 },
  { text: "{k:Theek~hai. Jaiye.}", face: "caveat", size: 1.1, width: 1300, gap: 0.75 }] as Block[]).slice(0, n + 1) });

export const film: Film = {
  id: "295-hinglish-marked-word", frames: T.end,
  look: { paper: CREAM, ink: "#15245C", mark: "#FF8B2E", face: "newsreader", clear: [800, 640] },
  slot: { x: 246, y: 890, xh: 50 },
  pages: {
    padosi: letter(BLUSH, bask, "Namaste ji,", "baskerville-italic", 1.05, "aapki billi hamare yahan hai. Doodh pee chuki hai. Sofa bhi chun liya hai. Koi jaldi nahi.", "{n:padosi}", "Ek baat aur. Woh yahan zyada khush lagti hai. Hum kuch keh nahi rahe, bas bata rahe hain. Bachchon ne naam bhi rakh diya hai. Ab naam badalna theek nahi hoga."),
    darzi: letter(CREAM, rok, "Kurta taiyaar", "rokkitt-bold", 1.2, "Naap aapne khud bheja tha. Ab aap bhi taiyaar rahiye.", "{n:darzi}", "Shaadi mein khana kam khaiye. Dhaage ki bhi ek umar hoti hai. Button alag se bheje hain, himmat apni laiye."),
    kavi: { paper: PINK, place: false, blocks: [
      { text: "Chaand ko dekha,\nchai thandi hui.\nAapko likha,\nkavita lambi hui.", face: "spectral-italic", size: 0.86, width: 1000, leading: 1.36 },
      sign("{n:kavi}", "spectral-italic"),
      { text: "Agla hissa kal bhejta hoon.\nRokna ho toh aaj hi\nbata dijiye.", face: "spectral-italic", size: 0.72, width: 1000, leading: 1.42, gap: 0.6 }] },
    doodh: letter(CREAM, arch, "Kal doodh nahi aayega", "archivonarrow-bold", 1.35, "Bhains ne chhutti li hai. Wajah nahi batayi. Humne poochhi bhi nahi.", "{n:doodhwala}", "Parso se phir wahi samay, wahi ghanti, wahi doodh. Paani ki baat hum phone par nahi karte."),
    tenant: letter(CREAM, spec, "Kiraya", "spectral", 1.6, "is baar thoda der se aayega. Main bhi. Dono saath aayenge, dono sharminda.", "{n:kirayedar}", "Chhat se paani tapakta hai. Humne bartan rakh diya. Ab raat ko sangeet bhi hai. Iske paise alag se mat lijiyega."),
    cook: letter(CREAM, rok, "Namak zyada", "rokkitt-bold", 1.15, "ho gaya hai. Daal ko mat daantiye, galti meri hai.", "{n:bawarchi}", "Kal meetha banega. Agar woh bhi namkeen nikle toh samajh lijiye ki dabbe par naam likhna zaroori hai."),
    dost: letter(BLUSH, work, "Yaar,", "worksans", 1.05, "kitaab lautane aaya tha, aap the nahi. Kitaab phir saath le gaya.", "{n:dost}", "Chhata bhi mere paas hai. Baarish hui toh socha, aapko yaad kar loon. Khana khaya tha aapke yahan, bahut achha tha. Fridge ab khaali hai."),
    beta: { paper: PINK, place: false, blocks: [
      { text: "Papa, hostel theek hai.\nKhana theek hai.\nPadhai theek hai.\nPaise khatam hain.", face: "alegreya", size: 0.85, width: 1100, leading: 1.28 },
      sign("{n:beta}", "alegreya"),
      { text: "Baaki sab theek hai. Mummy ko mat bataiyega ki khana theek nahi hai. Exam bhi theek gaya, bas paper thoda alag subject ka tha. Aap apna khayal rakhiye. Aur batue ka bhi.", face: "alegreya", size: 0.72, width: 860, leading: 1.38, gap: 0.6 }] },
    cold: letter(CREAM, arch, "{c:Cold email}", "archivonarrow-bold", 1.75, "Namaste. Hum kabhi mile nahi. Phir bhi yahi email aaj poore sheher ko bheja hai.", "{n:main~domain}", "Isi pate se bill bhi jaate hain, salary slip bhi, aur Diwali ki badhai bhi. Ab tak sab theek tha. Ek hi naam, ek hi darwaza, aur bheed itni ki darwaza dikhna band ho gaya. Andar ek bill bhi khada hai. Usne kuch nahi kiya."),
    bill: invoice("{n:invoice}"), bill2: invoice("{n:spam}"),
    salary: loud(PINK, work, "{h:Salary slip}", "worksans-bold", 1.4, "Is baar poori hai. Pichhli baar ke liye maafi. Woh kisi aur ke khaate mein khush thi.", "worksans-bold", 2.1, "Ise sambhal kar rakhiye. Bank wale isse aapse zyada pyaar karte hain."),
    diwali: loud(CREAM, bask, "{h:Shubh Diwali}", "baskerville-italic", 1.45, "Mithai raaste mein hai. Dabba halka lage toh raaste se poochhiye.", "baskerville-italic", 2.9, "Diye sambhal kar. Pichhle saal ka parda abhi tak yaad hai."),
    chhutti: loud(BLUSH, arch, "{h:Chhutti pakki}", "archivonarrow-bold", 1.6, "Pahaad jaiye. Hum teen baar se zyada call nahi karenge.", "archivonarrow-bold", 4.3, "Lautte waqt boss ke liye kuch meetha. Yeh salah hai, niyam nahi."),
    note: filter("{n:spam}"), note2: filter("{n:spam} {m:filter}"),
    bare: { paper: PINK, face: "newsreader", leading: 1.3, text: "[Aapka]" },
    bare2: { paper: PINK, face: "newsreader", width: 1400, leading: 1.3, text: "[Aapka]\n{n:alag~domain}" },
    d1: day("Pehla din.", people(1)),
    d2: day("Doosra din.", people(2), BLUSH),
    d3: day("Teesra din.", people(4), CREAM),
    d4: day("Roz thoda aur.", people(9), PINK),
    d5: letterRead(1), d6: letterRead(2),
    inbox: { paper: BLUSH, place: false, blocks: [
      { text: "{w:Inbox mein\naa gaya.}", face: "spectral", size: 1.65, width: 1000, leading: 1 }, { ...sign("{n:khat}", "spectral"), gap: 0.5 },
      { text: "Meera ji abhi padh rahi hain. Muskura bhi rahi hain. Zyada nahi, par itna kaafi hai. Chai thandi ho rahi hai, matlab main achha hoon.", face: "spectral", size: B, width: 860, leading: 1.42, gap: 0.6 }] },
    mail: { paper: CREAM, place: false, blocks: [
      { text: "{y:Yeh sab\nhum karte hain.}", face: "newsreader", size: 1.02, width: 1100, leading: 1.25 }, { ...signed[0]!, gap: 0.6 }, signed[1]!] },
    end: end(3), end2: end(4), end3: end(5), fin: last(3), fin2: last(6),
  },
  shots: [
    { at: 0, page: "padosi", marks: [{ on: "@", at: -1, len: 11 }], read: ["n"], set: true },
    ...run(T.stop - sum(first), ["darzi", "kavi", "doodh", "tenant", "dost", "cook"], first, { read: ["n"], set: true }),
    { at: T.stop, page: "beta", push: 0.03, read: ["n"], marks: [{ on: "@" }, { on: "@+n", at: T.only + 12, len: 12 }], clear: { at: T.only, len: 14, how: "in", keep: ["n"] } },
    { at: T.cold, page: "cold", read: ["c"], build: { at: T.cold, len: 34, how: "lines", keep: ["c", "n"] }, marks: [{ on: "@" }, { on: "@+n", at: T.name, len: 16 }], push: 0.02 },
    { at: T.bill, page: "bill", read: ["h"], marks: [{ on: "@+n" }], push: 0.01, edit: { at: T.spam, page: "bill2", len: 2, arrive: T.spam, step: 1, marks: [{ on: "@+n" }], read: ["h"] } },
    ...run(T.run, ["salary", "diwali", "chhutti"], [7, 7, 13], { read: ["h"], marks: [{ on: "@" }, { on: "n" }], set: true }),
    { at: T.sorry, page: "note", build: { at: T.sorry, len: 22, how: "lines", keep: ["n"] }, read: ["s"], marks: [{ on: "@" }, { on: "n" }], edit: { at: T.filter, page: "note2", len: 2, arrive: T.filter, step: 2, marks: [{ on: "@" }, { on: "n+m" }], read: ["s"] }, clear: { at: T.grow, len: 9, how: "lines", keep: ["n", "m"] } },
    { at: T.bare, page: "bare", edit: { at: T.alag, page: "bare2", len: 2, arrive: T.alag, step: 2, marks: [{ on: "@" }, { on: "n", at: T.alag + 14, len: 14 }] } },
    ...run(T.warm, ["d1", "d2", "d3", "d4"], [11, 13, 13, 15], { marks: [{ on: "@" }, { on: "n" }], set: true }),
    { at: T.full, page: "d5", marks: [{ on: "@" }, { on: "n" }, ...["a", "b", "c", "d"].map((on, i) => ({ on, at: T.read + i * 7, len: 8, out: { at: T.read + 7 + i * 7, len: 8 } }))], set: true, edit: { at: T.ok, page: "d6", arrive: T.ok, step: 0.5, read: ["k"] } },
    { at: T.inbox, page: "inbox", read: ["w"], marks: [{ on: "@" }, { on: "@+n", at: T.inbox + 4, len: 10 }] },
    { at: T.mail, page: "mail", read: ["y", "n"], marks: [{ on: "@" }, { on: "n", at: T.mail + 3, len: 13 }], clear: { at: T.leave, len: 9, how: "in", keep: ["n"] } },
    { at: T.free, page: "end", marks: [{ on: "@" }, { on: "n" }], read: ["f"], build: { at: T.free + 2, len: 6, how: "lines", keep: ["n"] }, edit: [
      { at: T.paise - 1, page: "end2", arrive: T.paise - 1, step: 0.15, read: ["f", "p"] },
      { at: T.addr, page: "end3", arrive: T.addr, step: 0.6, read: ["f", "p", "u"], marks: [{ on: "f", at: T.line, len: 10, out: { at: T.line + 9, len: 9 } }, { on: "p", at: T.line + 9, len: 10, out: { at: T.line + 18, len: 9 } }] }], clear: { at: T.over, len: 7, how: "in", keep: ["n", "u"] } },
    { at: T.fin, page: "fin", carry: 8, marks: [{ on: "@" }, { on: "n" }], read: ["u"], edit: { at: T.hand, page: "fin2", arrive: T.hand, step: 0.4, read: ["u", "q"], marks: [{ on: "q", at: T.hand + 26, len: 18 }] }, soft: 0 },
  ],
  stage: [
    { at: T.only + 2, len: 22, v: [325, 870, 86] },
    { at: T.only + 25, len: 44, v: [317, 870, 89], curve: "even" },
    { at: T.cold, len: 0, v: [246, 890, 50], curve: "cut" },
    { at: T.grow + 5, len: 18, v: [262, 850, 74] },
    { at: T.grow + 23, len: 30, v: [267, 850, 76], curve: "even" },
    { at: T.bare, len: 0, v: [296, 850, 74], curve: "cut" },
    { at: T.warm - 13, len: 14, v: [246, 890, 50] },
    { at: T.inbox, len: 0, v: [246, 890, 50], curve: "cut" },
    { at: T.leave + 7, len: 18, v: [246, 345, 50] },
  ],
  rest_from: T.addr + 10,
  bed: [
    { from: 0, to: T.only - 4, chord: ["F2", "C3", "A3"], db: -39, fade: 20, fall: 10 }, { from: T.cold, to: T.spam, chord: ["D2", "A2", "F3"], db: -39, fade: 16, fall: 6 },
    { from: T.sorry + 4, to: T.bare - 14, chord: ["A#2", "F3"], db: -41, fade: 14, fall: 10 }, { from: T.alag, to: T.mail, chord: ["F2", "C3", "G3", "A3"], db: -39, fade: 30, fall: 16 }, { from: T.mail - 6, to: T.end, chord: ["F2", "C3", "A3", "C4"], db: -38, fade: 20, fall: 14 }],
  sounds: [
    { f: T.only + 12, s: "deep", note: "F2", db: -17 }, { f: T.only + 23, s: "pluck", note: "C4", db: -24 },
    { f: T.spam, s: "stamp", note: "D3", db: -18 }, { f: T.run, s: "stamp", note: "F3", db: -19 }, { f: T.run + 7, s: "stamp", note: "A3", db: -18 }, { f: T.run + 14, s: "stamp", note: "D3", db: -15 }, { f: T.run + 14, s: "deep", note: "D2", db: -14 },
    ...[0, 4, 8].map((d, i) => ({ f: T.filter + d, s: "tap", note: ["F4", "A4", "C5"][i]!, db: -23 })),
    { f: T.alag, s: "tap", note: "F4", db: -23 }, { f: T.alag + 8, s: "tap", note: "C5", db: -23 }, { f: T.alag + 18, s: "pluck", note: "F4", db: -22 },
    ...[0, 11, 24, 37, 52].map((d, i) => ({ f: T.warm + d, s: "pluck", note: ["F3", "G3", "A3", "C4", "D4"][i]!, db: -23 })),
    { f: T.inbox, s: "pluck", note: "F4", db: -19 }, { f: T.inbox + 2, s: "land", db: -22 }, { f: T.free, s: "pluck", note: "C4", db: -24 },
    { f: T.line + 25, s: "pluck", note: "C4", db: -23 }, { f: T.ok + 1, s: "tap", note: "A4", db: -22 }, { f: T.ok + 5, s: "tap", note: "C5", db: -22 }, { f: T.hand + 43, s: "pluck", note: "F3", db: -18 }, { f: T.grow + 7, s: "deep", note: "F2", db: -19 }],
};
