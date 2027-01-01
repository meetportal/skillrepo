import { brake, Film, room, run, sum } from "../kits/marked-word";

/** Guilty: every page of the world calls something guilty. One small word is earned, a little every day, and turns it round. */
const T = { mail: 30, domain: 77, list: 141, day: 190, strip: 214, guilty: 244, all: 295, invoice: 387, own: 432, mon: 518, tue: 530, wed: 542, thu: 554, fri: 566, not: 602, bare: 622, print: 658, free: 661, pay: 738, leave: 772, end: 836 };
const need = (face: Parameters<typeof room>[2]) => room("not", "guilty", face, 62);
const grow = (at: number, face: Parameters<typeof room>[2], a: number, b: number) => [{ on: "@", lead: [[0, a * need(face), 0], [at + 1, b * need(face), 8]] as [number, number, number][] }];
const GREY = "#E3E5E6", MIST = "#EEEFEF", WHITE = "#F9F9F7";
const verdicts = ["garamond", "franklin-bold", "courier-bold", "bodoni-italic", "jost-bold", "zilla-bold", "bodoni-bold"] as const;
const every = brake(12, 12, 5);

export const film: Film = {
  id: "294-english-marked-word", frames: T.end,
  look: { paper: WHITE, ink: "#121314", mark: "#D2F500", face: "garamond" },
  slot: { x: 540, y: 830, xh: 62 },
  pages: {
    cake: { paper: WHITE, blocks: [{ text: "Plum cake for one", face: "bodoni-bold", size: 1.25, width: 900, leading: 1.1 }, { text: "Butter the tin. Stir in the plums, then the brandy, then a little more brandy. The cook looks [guilty] and says nothing. Bake until the kitchen smells of Sunday, and do not answer the door.", face: "bodoni", width: 1080, leading: 1.42, gap: 0.35 }] },
    dog: { paper: MIST, face: "aurore", width: 1080, leading: 1.22, text: "Dear both, the house is fine and so are the tomatoes. The dog sleeps in your bed. He looks so [guilty] whenever I come in that I have started to knock. He has asked me to say that you need not hurry home." },
    cherries: { paper: GREY, face: "garamond-italic", align: "c", leading: 1.42, width: 1100, text: "Who ate the cherries?\nAsk the stair,\nask the cellar,\nask the dark,\nask the [guilty]\nlittle stones\nstill lying there.\nAsk the blackbird.\nHe was nowhere." },
    pool: { paper: WHITE, blocks: [{ text: "House rules of the pool", face: "barlow-bold", size: 1.5, width: 760, leading: 1.02 }, { rule: 7, width: 880 }, { text: "No running.\nNo diving from the side.\nAnyone found [guilty] of singing in the shower will be asked for a second verse.\nThe deep end is deep.\nThe lifeguard is asleep only in the legal sense.", face: "barlow", width: 880, leading: 1.25, gap: 0.1 }] },
    mug: { paper: MIST, face: "franklin", width: 1080, leading: 1.36, text: "To whoever took the blue mug: keep it. You have looked so [guilty] for so long that we bought another one. It is green. We are all very fond of the green one. We can wait." },
    mail: { paper: WHITE, blocks: [{ text: "{one:One cold email}", face: "franklin-bold", size: 1.05, width: 1000 }, { rule: 4, width: 860, gap: -0.2 }, { text: "Hello. Yes, I am [guilty] of wanting something: one minute, for one honest question. It took me an hour to write it. You will find it next spring, filed between a prize and a prince.", face: "franklin", width: 940, leading: 1.4, gap: 0.1 }] },
    domain: { paper: GREY, blocks: [{ text: "It wears the same address as the invoices. So it is [guilty]", face: "zilla", width: 1000, leading: 1.38 }, { text: "{main:of~the~main\ndomain}", face: "zilla-bold", size: 1.3, width: 1000, leading: 1.06, gap: 0.12 }, { text: "where everything else lives: the payslips, the birthday wishes, the letters to the bank.", face: "zilla", size: 0.7, width: 840, leading: 1.38, gap: 0.5 }] },
    list: { paper: MIST, place: 0.42, blocks: [{ text: "Ada, Bruno, Clara, Dov, Edith, Farid, Greta, Hugo, Ida, Jan, Karim, Lena, Milo,", face: "barlow", size: 0.72, width: 900, leading: 1.36 }, { text: "{list:the whole list}", face: "barlow-bold", size: 1.75, width: 960, leading: 1.04 }, { text: "was [guilty] of knowing nobody:", face: "barlow", width: 960, leading: 1.3 }, { text: "Nora, Otto, Pia, Quentin, Rosa, Sam, Tilda, Uma, Viktor, Willa, Xenia, Yusuf, Zoe, and then a second Ada, who had only come to ask about the chairs, and everybody she had ever met.", face: "barlow", size: 0.72, width: 900, leading: 1.36, gap: 0.3 }] },
    day: { paper: WHITE, place: 0.58, blocks: [{ text: "Nine in the morning, all of it, no pause for breath. Whoever does that looks [guilty].", face: "jost", width: 1000, leading: 1.36 }, { text: "{day:In~one~day.}", face: "jost-bold", size: 1.28, width: 1000, leading: 1.1, gap: 0.2 }, { text: "By noon it was over, and so were we. Somebody made tea.", face: "jost", width: 900, leading: 1.36, gap: 0.3 }] },
    ...Object.fromEntries(verdicts.map((f) => [`v-${f}`, { face: f, text: "[guilty]" }])),
    spam: { blocks: [{ text: "[guilty]", face: "bodoni-bold", width: 600, align: "c", leading: 1.1 }, { text: "{of:of being spam}", face: "bodoni-italic", size: 0.46, width: 600, align: "c", leading: 1.1, gap: 0.45 }] },
    birthday: { paper: WHITE, blocks: [{ text: "{s:Birthday wishes:}", face: "bodoni-bold", width: 1000, align: "c" }, { text: "[guilty]", face: "bodoni-bold", width: 1000, align: "c" }, { text: "Dear Ruth, all of us wish you a quiet year and a loud party. There is cake in the kitchen, and the large slice has your name on it, in an unsteady hand.", face: "bodoni", size: 0.68, width: 860, align: "c", leading: 1.45, gap: 0.6 }] },
    thanks: { paper: GREY, blocks: [{ text: "{s:Thank you note:}", face: "garamond", width: 1000, align: "c" }, { text: "[guilty]", face: "garamond", width: 1000, align: "c" }, { text: "The flowers stand at the front desk, where the light is good, and strangers have started to say good morning to them.", face: "garamond", size: 0.68, width: 860, align: "c", leading: 1.4, gap: 0.6 }] },
    lunch: { paper: MIST, blocks: [{ text: "{s:Lunch on Friday:}", face: "jost-bold", width: 1000, align: "c" }, { text: "[guilty]", face: "jost-bold", width: 1000, align: "c" }, { text: "Soup or soup? The new place by the canal has both. Say yes by noon and I will keep you the chair at the window.", face: "jost", size: 0.66, width: 860, align: "c", leading: 1.4, gap: 0.6 }] },
    password: { paper: WHITE, blocks: [{ text: "{s:New password:}", face: "courier-bold", width: 1000, align: "c" }, { text: "[guilty]", face: "courier-bold", width: 1000, align: "c" }, { text: "You asked for a new password. Please choose one that your sister cannot guess. She has written to us.", face: "courier", size: 0.62, width: 860, align: "c", leading: 1.5, gap: 0.6 }] },
    payslip: { paper: GREY, blocks: [{ text: "{s:Your payslip:}", face: "zilla-bold", width: 1000, align: "c" }, { text: "[guilty]", face: "zilla-bold", width: 1000, align: "c" }, { text: "The holiday money is in it this time. We are sorry about last month, when it was in somebody else's.", face: "zilla", size: 0.68, width: 860, align: "c", leading: 1.4, gap: 0.6 }] },
    sorry: { paper: MIST, blocks: [{ text: "{s:A real apology:}", face: "garamond-italic", width: 1000, align: "c" }, { text: "[guilty]", face: "garamond-italic", width: 1000, align: "c" }, { text: "You were right about the map, the weather and the second left. I was right about the sandwiches, but it hardly matters now.", face: "garamond-italic", size: 0.68, width: 860, align: "c", leading: 1.4, gap: 0.6 }] },
    invoice: { paper: WHITE, place: false, blocks: [{ text: "{s:Invoice}", face: "oldstandard", size: 1.75, width: 900, leading: 1 }, { text: "One oak table,\none [guilty] bed,\ntwo plain chairs.\nBrought by hand.\nOne came back.\nPlease pay when\nyou can, that is\nto say on Friday.", face: "oldstandard", width: 1000, leading: 1.36 }] },
    own: { paper: "#FFFFFF", face: "garamond", width: 1500, leading: 1.36, place: false, text: "A {sep:separate domain},\n{just:just for cold email,}\nhas been [guilty] of\nnothing so far. It has\nno past, no enemies.\nIt has never met your\ninvoices. Be kind.\nBegin there, and\nbegin small." },
    mon: { paper: MIST, before: 0.2 * need("jost"), place: 0.66, blocks: [{ text: "{d:Monday}", face: "jost-bold", size: 1.7, width: 1000, leading: 1.15 }, { text: "A few letters, as many as a person writes. Still [guilty], said the filter, and it went to lunch without looking up. The letters waited in the corridor, which had a window, and did not seem to mind.", face: "jost", width: 1180, leading: 1.4 }] },
    tue: { paper: WHITE, before: 0.4 * need("courier"), place: 0.66, blocks: [{ text: "{d:Tuesday}", face: "courier-bold", size: 1.4, width: 1000, leading: 1.15 }, { text: "The same again, and a handful. Rather [guilty], said the filter, but this time it did look up. It had egg on its tie. It took the top letter, held it to the light and put it back where it was.", face: "courier", width: 1180, leading: 1.5 }] },
    wed: { paper: GREY, before: 0.6 * need("zilla"), place: 0.66, blocks: [{ text: "{d:Wednesday}", face: "zilla-bold", size: 1.7, width: 1000, leading: 1.15 }, { text: "Somebody read one to the end. Perhaps [guilty], said the filter. It sounded tired and it asked for a chair. Somebody brought a chair. Somebody brought a lamp as well, for the evenings.", face: "zilla", width: 1180, leading: 1.4 }] },
    thu: { paper: MIST, before: 0.8 * need("barlow"), place: 0.66, blocks: [{ text: "{d:Thursday}", face: "barlow-bold", size: 1.9, width: 1000, leading: 1.15 }, { text: "A handful more, and somebody asked a question back. Hardly [guilty], said the filter. It had begun to look forward to the letters and would have liked to say so, but there was no form for it. It hummed while it was sorting, which was new.", face: "barlow", width: 1180, leading: 1.38 }] },
    fri: { paper: WHITE, before: 1 * need("bodoni"), place: 0.66, blocks: [{ text: "{d:Friday}", face: "bodoni-bold", size: 1.7, width: 1000, leading: 1.15 }, { text: "As many as yesterday, and a handful. Clearly [guilty], said the filter. It took off its glasses, got up from its chair and held the door for all of them, one after the other, in the order in which they had come.", face: "bodoni", width: 1180, leading: 1.42 }] },
    fri2: { paper: WHITE, place: 0.66, blocks: [{ text: "{d:Friday}", face: "bodoni-bold", size: 1.7, width: 1000, leading: 1.15 }, { text: "As many as yesterday, and a handful. Clearly {not:not} [guilty], said the filter. It took off its glasses, got up from its chair and held the door for all of them, one after the other, in the order in which they had come.", face: "bodoni", width: 1180, leading: 1.42 }] },
    verdict: { paper: WHITE, face: "bodoni", align: "c", text: "{not:not} [guilty]" },
    print: { paper: WHITE, align: "c", face: "franklin", leading: 1.42, width: 1640, text: "The small print. Mailinfra sets up separate domains for your cold email, warms them a little every day and never sends more than they can carry. Your main domain stays out of it, and so do the invoices, the payslips and the birthday wishes.\n{free:Start free at}\n**[mailinfra.co]**\n{pay:Pay only\nwhen it works.}\nIf it does not work, you do not pay, and we are the ones who feel guilty. Nothing else is hidden down here. Hardly anybody reads this far, so thank you. And since it is only us now: the cherries were ours." },
  },
  shots: [
    { at: 0, page: "cake", marks: [{ on: "@", at: 2, len: 9 }] },
    ...run(14, ["dog", "cherries", "pool", "mug"], [4, 4, 4, 4]),
    { at: T.mail, page: "mail", push: 0.015, marks: [{ on: "@" }], read: ["one"] },
    { at: T.domain, page: "domain", push: 0.015, read: ["main"] },
    { at: T.list, page: "list", push: 0.01, read: ["list"] },
    { at: T.day, page: "day", read: ["day"], clear: { at: T.strip, len: 16, how: "in" } },
    ...run(T.guilty, verdicts.map((v) => `v-${v}`), [3, 3, 3, 3, 3, 3, 5]),
    { at: T.guilty + 23, page: "spam", read: ["of"] },
    ...run(T.all, ["birthday", "thanks", "lunch", "password", "payslip", "sorry"], every, { read: ["s"], set: true }),
    { at: T.all + sum(every), page: "invoice", read: ["s"], push: 0.01 },
    { at: T.own, page: "own", build: { at: T.own, len: 12 }, marks: [{ on: "@" }, { on: "sep", at: 440, len: 14 }, { on: "just", at: 475, len: 18 }] },
    { at: T.mon, page: "mon", marks: grow(T.mon, "jost", 0, 0.2), read: ["d"], set: true },
    { at: T.tue, page: "tue", marks: grow(T.tue, "courier", 0.2, 0.4), read: ["d"], set: true },
    { at: T.wed, page: "wed", marks: grow(T.wed, "zilla", 0.4, 0.6), read: ["d"], set: true },
    { at: T.thu, page: "thu", marks: grow(T.thu, "barlow", 0.6, 0.8), read: ["d"], set: true },
    { at: T.fri, page: "fri", marks: grow(T.fri, "bodoni", 0.8, 1), read: ["d"], edit: { at: T.not, page: "fri2", step: 3, arrive: T.not, read: ["d", "not"] }, clear: { at: T.bare, len: 12, how: "in", keep: ["not"] } },
    { at: T.print, page: "print", build: { at: T.print, len: 8 }, marks: [{ on: "@" }, { on: "free", at: T.free, len: 12 }, { on: "pay", at: T.pay, len: 22 }], clear: { at: T.leave, len: 30, how: "in", keep: ["free", "pay"] } },
  ],
  stage: [
    { at: T.strip + 8, len: 22, v: [540, 860, 150] },
    { at: T.all, len: 12, v: [540, 830, 62] },
    { at: T.own, len: 14, v: [575, 830, 49] },
    { at: T.mon - 14, len: 20, v: [716, 830, 44] },
    { at: T.bare + 2, len: 18, v: ["verdict", 850, 98] },
    { at: T.print - 12, len: 14, v: [540, 830, 36] },
    { at: T.leave + 4, len: 34, v: [540, 720, 76] },
  ],
  rest_from: T.pay + 22,
  bed: [{ from: 0, to: T.guilty - 8, chord: ["D2", "A2", "D3"], db: -40, fade: 20, fall: 10 }, { from: T.all, to: T.own, chord: ["C2", "G2", "D3"], db: -40, fade: 20 }, { from: T.own, to: T.not - 4, chord: ["G2", "D3", "A3"], db: -40, fade: 24, fall: 8 }, { from: T.not + 20, to: T.end, chord: ["D2", "A2", "F#3", "D4"], db: -39, fade: 24 }],
  sounds: [
    { f: T.guilty, s: "deep", note: "D2", db: -14 }, { f: T.guilty + 18, s: "stamp", note: "D3", db: -20 },
    { f: T.not, s: "tap", note: "D4", db: -18 }, { f: T.not + 3, s: "tap", note: "F#4", db: -18 }, { f: T.not + 6, s: "pluck", note: "A4", db: -16 },
    { f: T.pay + 22, s: "pluck", note: "D4", db: -22 }, { f: T.leave + 36, s: "glass", note: "D5", db: -28 },
  ],
};
