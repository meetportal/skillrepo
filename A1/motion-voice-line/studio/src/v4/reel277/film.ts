import type { Film, Voice } from "../kits/voice-line";
import { flat, slope } from "../kits/voice-line/forms";
import data from "../../../public/vo/277-hinglish-voice-line/voice.json";

const voice = data as Voice;
/** Every frame that matters stands here once. */
export const T = {
  none: 14, arre: 36, kaise: 69, tere: 98, seedha: 124, spam: 137, kya: 169, tu: 194, main: 215, domain: 221, hush: 262, haan: 279, simple: 305,
  alag: 336, domains: 358, inbox: 388, dheere: 418, again: 433, mail: 472, name: 487, setup: 533, still: 582, reply: 604, aaya: 615, haha: 634, bola: 661, tha: 673,
  free: 696, start: 712, paisa: 741, kaam: 779, end: 806, frames: 840,
};
const TOP = 1180, HER = 610, L = 80, R = 1000;
/** the staff of lines that sets itself up, one for each word */
const staff = (at: number, y: number) => ({
  who: "a", keys: [{ at: 0, form: flat(y, 80, 1120), w: 12, color: "her", from: 0, to: 0 }, { at, len: 16, to: 1, curve: "soft" as const }, { at: T.still + 3 + Math.round((y - 350) / 40), len: 11, from: 1, curve: "fall" as const }],
});

// "Bola tha na." Two friends. She is the wire, he is the ground: her words live in the air and hang right, his live in his field and hang left.
export const film: Film = {
  id: "277-hinglish-voice-line", frames: T.frames,
  look: { ground: "#F1E8FA", him: "#12493B", her: "#BF2E0B", hot: "#FF9C72", pale: "#F1E8FA", ink: "#12493B", font: "bricolage", wght: 760 },
  voice,
  lines: {
    him: {
      who: "a", keys: [
        { at: 0, form: flat(TOP), w: 2, color: "him", field: "him", amp: 0, mouth: 0.26 },
        { at: T.arre - 1, len: 18, form: flat(700), amp: 110 },
        { at: T.tere - 6, len: 18, form: flat(800), amp: 60 },
        { at: T.tu - 8, len: 18, form: flat(650), amp: 90 },
        { at: T.hush, len: 8, amp: 0 },
        { at: T.simple - 4, len: 22, form: flat(TOP), amp: 90 },
        { at: T.inbox - 4, len: 16, amp: 70 },
        { at: T.mail - 6, len: 20, form: flat(842), amp: 26 },
        { at: T.still - 6, len: 20, form: flat(TOP), amp: 0 },
        { at: T.haha - 4, len: 16, form: flat(640), amp: 130, speed: 24 },
        { at: T.free - 8, len: 20, form: flat(850), amp: 44, speed: 13 },
        { at: T.end - 12, len: 8, amp: 0 },
      ],
    },
    // her own voice
    her: {
      who: "b", under: { line: "him", color: "hot" }, keys: [
        { at: 0, form: flat(HER), w: 14, color: "her", amp: 60, mouth: 0.7 },
        { at: T.arre - 1, len: 14, form: flat(400) },
        { at: T.seedha - 6, len: 18, form: slope(915, -60, 915, 1208), curve: "glide", w: 26 },
        { at: T.kya - 6, len: 14, form: flat(500), w: 14, amp: 120 },
        { at: T.tu + 1, len: 14, form: flat(440) },
        { at: T.hush, len: 8, amp: 26 },
        { at: T.simple + 2, len: 18, form: flat(850), amp: 110 },
        { at: T.alag - 2, len: 14, form: flat(1000) },
        { at: T.inbox, len: 14, form: flat(TOP - 7) },
        { at: T.mail - 8, len: 8, to: 0 },
        { at: T.still + 2, len: 1, curve: "cut", form: flat(HER), from: 1, to: 1 },
        { at: T.still + 4, len: 14, from: 0 },
        { at: T.haha - 4, len: 16, form: flat(420), op: 1 },
        { at: T.haha + 14, len: 1, curve: "cut", op: 0 },
      ],
    },
    // the new line that parts from hers and learns his voice
    nayi: {
      who: "a", keys: [
        { at: 0, form: flat(850), w: 14, color: "her", op: 0, amp: 0, mouth: 0.26, calm: 3, wave: 2.4 },
        { at: T.alag - 3, len: 1, curve: "cut", op: 1 },
        { at: T.alag - 2, len: 14, form: flat(530) },
        { at: T.inbox, len: 18, form: flat(760), amp: 150 },
        { at: T.mail - 8, len: 18, form: flat(580), amp: 0 },
        { at: T.still + 9, len: 9, from: 1, curve: "fall" },
        { at: T.haha + 14, len: 1, curve: "cut", from: 0, form: flat(420), amp: 130, calm: 1, wave: 1, speed: 24 },
        { at: T.free - 8, len: 20, form: flat(850), amp: 44, speed: 13 },
        { at: T.end - 12, len: 8, amp: 0 },
      ],
      ripples: [{ at: T.end - 1, x: 0.82, amp: 11, len: 22, wide: 130, wave: 150, beats: 2 }, { at: T.end + 20, x: 0.82, amp: 5, len: 13, wide: 130, wave: 150, beats: 1 }],
    },
    s1: staff(T.setup, 350), s2: staff(T.setup + 8, 465),
  },
  says: [
    { say: "Reply", x: R, y: HER + 122, size: 350, align: "r", in: -5, out: T.arre + 2, how: "bars", line: "her", color: "her" },
    { say: "nahi aaya.", x: R, y: 960, size: 170, align: "r", in: T.none, out: T.arre + 11, how: "spoken", line: "her", over: true, under: { line: "him", color: "hot" }, color: "her" },
    { say: "Kaise\naayega?", x: L, y: 985, size: 240, lead: 0.95, align: "l", in: T.kaise, out: T.tere - 2, how: "spoken", starts: [T.kaise, T.kaise + 7], line: "him", color: "pale" },
    { say: "Tere emails", x: R, y: 362, size: 118, align: "r", in: T.tere, out: T.seedha - 4, last: 114, how: "rise", line: "her", color: "her" },
    { say: "Seedha", x: L, y: 1000, size: 150, align: "l", in: T.seedha, out: T.kya, how: "spoken", line: "him", color: "pale" },
    { say: "spam", x: L, y: 1208, size: 300, align: "l", in: T.spam, out: T.kya, how: "spoken", line: "him", color: "pale" },
    { say: "Kya?", x: R, y: 612, size: 320, align: "r", in: T.kya, out: T.tu + 6, len: 9, how: "bars", line: "her", color: "her" },
    { say: "Main\ndomain?", x: L, y: 925, size: 234, lead: 0.95, align: "l", in: T.main, out: T.simple, how: "spoken", starts: [T.main, T.domain], line: "him", color: "pale" },
    { say: "haan.", x: R, y: 404, size: 84, align: "r", in: T.haan, out: T.simple + 4, how: "rise", line: "her", color: "her" },
    { say: "Alag.", x: L, y: 900, size: 380, align: "l", in: T.alag + 4, out: T.inbox - 4, how: "rise", line: "her" },
    { say: "cold email", x: R, y: 490, size: 72, align: "r", in: T.alag + 10, out: T.inbox + 1, how: "rise", line: "nayi", color: "her" },
    { say: "main domain", x: R, y: 1090, size: 72, align: "r", in: T.alag + 14, out: T.inbox + 1, how: "spoken", line: "her", color: "her" },
    { say: "Dheere", x: L, y: 600, size: 210, align: "l", in: T.dheere, out: T.mail - 6, how: "spoken", line: "nayi" },
    { say: "dheere", x: R, y: 1070, size: 210, align: "r", in: T.again, out: T.mail - 6, how: "spoken", line: "nayi" },
    { say: "Mailinfra", x: L - 4, y: 890, size: 214, align: "l", in: T.name - 2, out: T.still - 4, how: "bars", line: "him", under: { line: "him", color: "pale" } },
    { say: "domains", x: R, y: 321, size: 68, align: "r", in: T.setup + 4, out: T.still + 3, how: "rise", line: "s1", color: "her" },
    { say: "inboxes", x: R, y: 436, size: 68, align: "r", in: T.setup + 11, out: T.still + 5, how: "rise", line: "s2", color: "her" },
    { say: "warm-up", x: R, y: 551, size: 68, align: "r", in: T.setup + 18, out: T.still + 7, how: "rise", line: "nayi", color: "her" },
    { say: "Setup sab wahi\nkar dete hain.", x: L, y: 1090, size: 112, lead: 1.1, align: "l", in: T.setup, out: T.still - 2, how: "spoken", starts: [533, 548, 554, 560, 566, 572], line: "him", color: "pale" },
    { say: "Reply", x: R, y: HER + 122, size: 350, align: "r", in: T.reply, out: T.haha + 2, how: "bars", line: "her", color: "her" },
    { say: "aaya!", x: R, y: 960, size: 170, align: "r", in: T.aaya, out: T.haha + 9, how: "spoken", line: "her", over: true, under: { line: "him", color: "hot" }, color: "her" },
    { say: "Bola\ntha na.", x: L, y: 990, size: 292, lead: 0.94, align: "l", in: T.bola, out: T.free - 4, how: "spoken", starts: [T.bola, T.tha, T.tha + 7], line: "him", color: "pale" },
    { say: "Mailinfra", x: L - 4, y: 640, size: 214, align: "l", in: T.free + 4, out: T.frames, how: "rise", line: "him" },
    { say: "Free mein start kar.", x: L, y: 1000, size: 92, align: "l", in: T.free + 4, out: T.frames, how: "spoken", line: "him", color: "pale" },
    { say: "Paisa tab, jab kaam kare.", x: L, y: 1110, size: 74, align: "l", in: T.paisa, out: T.frames, how: "spoken", line: "him", color: "pale" },
    { say: "mailinfra.co", x: L, y: 1240, size: 74, align: "l", in: T.free + 22, out: T.frames, how: "spoken", line: "him", color: "hot" },
    { say: "haan.", x: R, y: 806, size: 84, align: "r", set: true, in: T.end, out: T.frames, how: "rise", line: "him", color: "her" },
  ],
  rest_from: T.paisa + 6,
  bed: [{ from: 30, to: 262, chord: ["D2", "A2", "F#3"], db: -42 }, { from: 300, to: 480, chord: ["G2", "D3", "B3"], db: -42 }, { from: 466, to: 584, chord: ["A2", "E3", "C#4"], db: -42 }, { from: 630, to: 838, chord: ["D2", "A2", "F#3"], db: -42 }],
  sounds: [
    // she hums, he has the words
    ...([[0, "A3", "B3", 8, "eh"], [8, "C#4", "B3", 8, "ah"], [17, "B3", "A3", 5, "ah"], [22, "A3", "A3", 5, "ee"], [27, "A3", "F#3", 11, "ah"],
      [T.kya, "D4", "A4", 13, "ah"], [T.haan, "E3", "D3", 11, "mm"],
      [T.reply, "A3", "B3", 6, "eh"], [T.reply + 6, "C#4", "D4", 6, "ah"], [T.aaya, "D4", "F#4", 7, "ah"], [T.aaya + 7, "F#4", "A4", 13, "ah"],
      [T.end, "F#3", "A3", 13, "mm"]] as const).map(([f, note, to, len, syl]) => ({ f, s: "hum", note, to, len, syl, who: "b", db: f === T.haan || f === T.end ? -15 : -11 })),
    { f: 2, s: "settle", note: "D3", db: -24 }, { f: T.arre - 5, s: "deep", note: "D2", db: -26 },
    { f: T.seedha - 4, s: "stretch", note: "A3", to: "D3", len: 13, db: -26 }, { f: T.seedha + 8, s: "thud", note: "D3", db: -20 },
    { f: T.kya - 5, s: "pluck", note: "D4", db: -24 }, { f: T.haan - 1, s: "tick", note: "D4", db: -34 },
    { f: T.simple - 2, s: "wire", note: "G2", db: -26 }, { f: T.alag - 1, s: "pluck", note: "G3", db: -20 }, { f: T.alag + 5, s: "pluck", note: "D4", db: -23 },
    { f: T.alag + 12, s: "tick", note: "B4", db: -32 }, { f: T.inbox + 6, s: "tap", note: "G3", db: -30 },
    { f: T.name, s: "settle", note: "A2", db: -20 },
    { f: T.setup, s: "pluck", note: "A3", db: -24 }, { f: T.setup + 8, s: "pluck", note: "C#4", db: -24 }, { f: T.setup + 18, s: "tick", note: "E4", db: -30 },
    { f: T.still + 4, s: "wire", note: "A3", db: -28 }, { f: T.reply, s: "settle", note: "D3", db: -20 },
    { f: T.haha - 2, s: "deep", note: "D2", db: -24 }, { f: T.free - 2, s: "wire", note: "D3", db: -24 }, { f: T.free + 6, s: "settle", note: "D3", db: -24 },
    { f: T.free + 22, s: "tick", note: "A4", db: -32 },
  ],
};
