import type { Film, Voice } from "../kits/voice-line";
import { flat, slope } from "../kits/voice-line/forms";
import data from "../../../public/vo/277-hinglish-voice-line/voice.json";

const voice = data as Voice;
/** Every frame that matters stands here once. */
export const T = {
  none: 14, arre: 36, kaise: 69, tere: 98, seedha: 124, spam: 137, kya: 169, tu: 194, main: 215, domain: 221, hush: 262, haan: 277, simple: 305,
  alag: 336, domains: 358, inbox: 388, dheere: 418, again: 433, mail: 472, name: 487, setup: 533, still: 582, reply: 604, aaya: 615, haha: 634, bola: 661, tha: 673,
  free: 696, start: 712, paisa: 741, kaam: 779, end: 806, frames: 840,
};
const TOP = 1180, HER = 610, L = 80, R = 1000, EDGE = 880;
/** one line lies on his edge; he lifts it into three, one for each beat, and they come together again */
const lifted = (at: number, y: number) => ({
  who: "a", under: { line: "him", color: "hot" }, keys: [{ at: 0, form: flat(EDGE), w: 14, color: "her", op: 0, amp: 24, mouth: 0.26 }, { at: at - 1, len: 1, curve: "cut" as const, op: 1 }, { at, len: 14, form: flat(y), amp: 0 }, { at: T.still + 8, len: 13, form: flat(HER) }, { at: T.still + 21, len: 1, curve: "cut" as const, op: 0 }],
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
        { at: T.arre - 1, len: 18, form: flat(650), amp: 95 },
        { at: T.tere - 6, len: 18, form: flat(800), amp: 60 },
        { at: T.spam - 5, len: 17, form: flat(240), amp: 80 },
        { at: T.kya - 9, len: 25, form: flat(1480), amp: 30 },
        { at: T.tu - 4, len: 18, form: flat(650), amp: 90 },
        { at: T.hush - 2, len: 8, amp: 0 },
        // the silence: he comes nearer, quite slowly
        { at: T.hush, len: 18, form: flat(545), curve: "hand" },
        { at: T.simple - 1, len: 24, form: flat(1520), amp: 80 },
        { at: T.alag - 4, len: 18, form: flat(1290) },
        // it rises through the name and leaves it whole
        { at: T.mail - 6, len: 14, form: flat(1190), amp: 40 },
        { at: T.name + 6, len: 18, form: flat(EDGE), amp: 24 },
        // and he takes all three on himself
        { at: T.setup + 28, len: 19, form: flat(210), amp: 40 },
        { at: T.still + 1, len: 21, form: flat(TOP), amp: 0 },
        { at: T.haha - 4, len: 16, form: flat(560), amp: 130, speed: 24 },
        { at: T.free - 6, len: 14, amp: 70, speed: 13 },
        { at: T.paisa - 5, len: 20, form: flat(850), amp: 40 },
        { at: T.end - 12, len: 8, amp: 0 },
      ],
    },
    // her own voice
    her: {
      who: "b", under: { line: "him", color: "hot" }, keys: [
        { at: 0, form: flat(HER), w: 14, color: "her", amp: 60, mouth: 0.7 },
        { at: T.arre - 1, len: 14, form: flat(400) },
        { at: T.seedha - 1, len: 23, form: slope(948, -60, 948, 1640), curve: "glide", w: 26 },
        { at: T.kya - 6, len: 14, form: flat(640), w: 14, amp: 120 },
        { at: T.tu + 1, len: 14, form: flat(440) },
        { at: T.hush, len: 8, amp: 26 },
        { at: T.simple + 2, len: 18, form: flat(850), amp: 110 },
        { at: T.alag - 2, len: 14, form: flat(1000) },
        { at: T.inbox, len: 14, form: flat(1190) },
        { at: T.mail - 8, len: 8, to: 0 },
        { at: T.still + 21, len: 1, curve: "cut", form: flat(HER), to: 1 },
        { at: T.haha - 4, len: 16, form: flat(350), op: 1 },
        { at: T.haha + 14, len: 1, curve: "cut", op: 0 },
      ],
    },
    // the new line that parts from hers and learns his voice
    nayi: {
      who: "a", keys: [
        { at: 0, form: flat(850), w: 14, color: "her", op: 0, amp: 0, mouth: 0.26, calm: 3, wave: 2.4 },
        { at: T.alag - 3, len: 1, curve: "cut", op: 1 },
        { at: T.alag - 2, len: 14, form: flat(530) },
        { at: T.inbox, len: 14, form: flat(760), amp: 0, w: 9 },
        // warm-up: each time a little more
        { at: T.dheere - 1, len: 9, amp: 70, w: 16 },
        { at: T.again - 1, len: 9, amp: 130, w: 34 },
        { at: T.again + 12, len: 9, amp: 180, w: 60 },
        { at: T.mail - 10, len: 9, amp: 0 },
        { at: T.mail - 8, len: 14, w: 14 },
        { at: T.mail + 6, len: 1, curve: "cut", calm: 1, wave: 1 },
        { at: T.name + 6, len: 18, form: flat(EDGE), amp: 24 },
        { at: T.setup + 17, len: 1, curve: "cut", op: 0 },
        { at: T.haha + 14, len: 1, curve: "cut", op: 1, form: flat(350), amp: 130, calm: 1, wave: 1, speed: 24 },
        { at: T.free - 6, len: 14, form: flat(450), amp: 70, speed: 13 },
        { at: T.paisa - 5, len: 20, form: flat(850), amp: 40 },
        { at: T.end - 12, len: 8, amp: 0 },
      ],
      ripples: [{ at: T.end - 1, x: 0.82, amp: 11, len: 22, wide: 130, wave: 150, beats: 2 }, { at: T.end + 20, x: 0.82, amp: 5, len: 13, wide: 130, wave: 150, beats: 1 }],
    },
    s1: lifted(T.setup, 408), s2: lifted(T.setup + 9, 560), s3: lifted(T.setup + 17, 720),
  },
  says: [
    { say: "Reply", x: R, y: HER + 122, size: 350, align: "r", in: -5, out: T.arre + 2, how: "bars", line: "her", color: "her" },
    { say: "nahi aaya.", x: R, y: 960, size: 170, align: "r", in: T.none, out: T.arre + 7, how: "spoken", bye: "cut", line: "her", over: true, under: { line: "him", color: "hot" }, color: "her" },
    { say: "Arre, reply\nkaise\naayega?", x: L, y: 890, size: 188, lead: 0.94, align: "l", in: 44, out: T.tere - 2, how: "spoken", bye: "cut", starts: [44, 56, T.kaise, T.kaise + 7], line: "him", color: "pale" },
    { say: "Tere emails", x: R, y: 362, size: 118, align: "r", in: T.tere, out: T.seedha + 1, last: 110, how: "rise", line: "her", color: "her" },
    { say: "Seedha", x: L, y: 1000, size: 150, align: "l", in: T.seedha, out: T.kya - 2, how: "spoken", bye: "cut", line: "him", color: "pale" },
    { say: "spam", x: L, y: 1208, size: 300, align: "l", in: T.spam, out: T.kya - 2, how: "spoken", bye: "cut", line: "him", color: "pale" },
    { say: "Kya?", x: R, y: 780, size: 400, align: "r", in: T.kya, out: T.tu + 6, len: 9, how: "bars", line: "her", color: "her" },
    { say: "Main\ndomain?", x: L, y: 925, size: 234, lead: 0.95, align: "l", in: T.main, out: T.simple, how: "spoken", bye: "cut", starts: [T.main, T.domain], line: "him", color: "pale" },
    { say: "haan.", x: R, y: 402, size: 136, align: "r", in: T.haan, out: T.simple + 4, how: "rise", line: "her", color: "her" },
    { say: "Simple hai.", x: L, y: 700, size: 170, align: "l", in: T.simple, out: T.alag - 1, how: "rise", bye: "cut", starts: [T.simple + 1, T.simple + 12], line: "her" },
    { say: "Alag.", x: L, y: 900, size: 380, align: "l", in: T.alag + 4, out: T.inbox - 4, how: "rise", line: "her" },
    { say: "cold email", x: R, y: 484, size: 104, align: "r", in: T.alag + 10, out: T.inbox + 1, how: "rise", line: "nayi", color: "her" },
    { say: "main domain", x: R, y: 1120, size: 104, align: "r", in: T.alag + 14, out: T.inbox + 1, how: "spoken", bye: "cut", line: "her", color: "her" },
    { say: "inbox", x: R, y: 715, size: 130, align: "r", in: T.inbox + 3, out: T.dheere + 4, how: "rise", line: "nayi", color: "her" },
    { say: "Dheere", x: L, y: 545, size: 210, align: "l", in: T.dheere, out: T.mail - 6, how: "spoken", bye: "cut", line: "nayi" },
    { say: "dheere", x: R, y: 1090, size: 210, align: "r", in: T.again, out: T.mail - 6, how: "spoken", bye: "cut", line: "nayi" },
    { say: "Mailinfra", x: L, y: 1130, size: 226, align: "l", in: T.name - 2, out: T.still, how: "spoken", bye: "cut", len: 8, line: "him", under: { line: "him", color: "pale" } },
    { say: "domains", x: R, y: 369, size: 124, align: "r", in: T.setup + 5, out: T.still + 3, how: "rise", line: "s1", color: "her", over: true, under: { line: "him", color: "hot" } },
    { say: "inboxes", x: R, y: 520, size: 124, align: "r", in: T.setup + 13, out: T.still + 4, how: "rise", line: "s2", color: "her", over: true, under: { line: "him", color: "hot" } },
    { say: "warm-up", x: R, y: 680, size: 124, align: "r", in: T.setup + 19, out: T.still + 7, how: "rise", line: "s3", color: "her", over: true, under: { line: "him", color: "hot" } },
    { say: "Reply", x: R, y: HER + 122, size: 350, align: "r", in: T.reply, out: T.haha + 2, how: "bars", line: "her", color: "her" },
    { say: "aaya!", x: R, y: 960, size: 170, align: "r", in: T.aaya, out: T.haha + 9, how: "spoken", bye: "cut", line: "her", over: true, under: { line: "him", color: "hot" }, color: "her" },
    { say: "Bola\ntha na.", x: L, y: 940, size: 292, lead: 0.94, align: "l", in: T.bola, out: T.free - 4, how: "spoken", bye: "cut", starts: [T.bola, T.tha, T.tha + 7], line: "him", color: "pale" },
    { say: "Mailinfra", x: L, y: 560, size: 226, align: "l", in: T.paisa + 5, out: T.frames, how: "rise", line: "him" },
    { say: "Free mein\nstart kar.", x: L, y: 880, size: 202, lead: 0.96, align: "l", in: T.free, out: T.paisa - 3, how: "spoken", bye: "cut", starts: [T.free, T.free + 8, T.start, T.start + 8], line: "him", color: "pale" },
    { say: "Paisa tab,\njab kaam kare.", x: L, y: 1010, size: 124, lead: 1, align: "l", in: T.paisa + 1, out: T.end - 3, how: "spoken", bye: "down", line: "him", color: "pale" },
    { say: "mailinfra.co", x: L, y: 1280, size: 104, align: "l", in: T.paisa + 12, out: T.frames, how: "spoken", bye: "cut", line: "him", color: "hot", moves: [{ at: T.end - 2, len: 16, y: 1035, size: 124 }] },
    { say: "haan.", x: R, y: 808, size: 172, align: "r", set: true, in: T.end, out: T.frames, how: "rise", line: "him", color: "her" },
  ],
  rest_from: T.paisa + 20,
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
    { f: T.name, s: "settle", note: "A2", db: -20 }, { f: T.name + 10, s: "wire", note: "A2", db: -26 },
    { f: T.setup, s: "pluck", note: "A3", db: -24 }, { f: T.setup + 9, s: "pluck", note: "C#4", db: -24 }, { f: T.setup + 17, s: "pluck", note: "E4", db: -24 }, { f: T.setup + 29, s: "stretch", note: "A2", to: "E3", len: 16, db: -28 },
    { f: T.still + 4, s: "wire", note: "A3", db: -28 }, { f: T.reply, s: "settle", note: "D3", db: -20 },
    { f: T.haha - 2, s: "deep", note: "D2", db: -24 }, { f: T.free - 2, s: "wire", note: "D3", db: -24 }, { f: T.paisa + 6, s: "settle", note: "D3", db: -24 },
    { f: T.paisa + 14, s: "tick", note: "F#4", db: -32 }, { f: T.end - 2, s: "tap", note: "A4", db: -32 },
  ],
};
