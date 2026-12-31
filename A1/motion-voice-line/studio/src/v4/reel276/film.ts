import type { Film, Voice } from "../kits/voice-line";
import { arc, flat, hill, slope } from "../kits/voice-line/forms";
import data from "../../../public/vo/276-english-voice-line/voice.json";

const voice = data as Voice;
/** Word starts are read from the waveform by tools/voice_data.py. */
export const T = { late: 32, night: 38, inbox: 46, first: 86, nobody: 118, hush: 174, guess: 215, every: 249, your: 286, way: 342, spam: 382, separate: 424, warm: 496, slowly: 520, few: 547, leave: 585, main: 601, alone: 619, oh: 646, drop: 667, update: 674, meet: 696, he: 704, reply: 720, dawn: 738, hour: 741, brand: 752, frames: 840 };
const M = 860, L = 86;

export const film: Film = {
  id: "276-english-voice-line", frames: T.frames,
  look: { ground: "#16213C", below: "#22325A", ink: "#FFF0DC", lamp: "#FFCF5C", cold: "#8CA4D4", dawn: "#FFB79C", dawn2: "#F8A285", night: "#16213C", band1: "#1E2C50", band2: "#293B68", band3: "#354A7E", font: "familjen", wght: 700, track: -0.035 },
  voice,
  lines: {
    her: {
      grow: "down", pitch: 58, bar: 30,
      keys: [
        { at: 0, form: flat(1150), amp: 104, w: 13, mouth: 0.62, color: "lamp", field: "below" },
        { at: 70, len: 18, form: flat(1000), amp: 120, wave: 1.4 },
        { at: 113, len: 12, form: flat(M), amp: 40, wave: 1, mouth: 0.5 },
        { at: T.hush, len: 6, amp: 0 },
        { at: 210, len: 4, amp: 90 },
        { at: 234, len: 7, amp: 0 },
        { at: 243, len: 9, form: flat(720), wave: 1.8 },
        { at: 243, len: 5, bars: 1 },
        { at: 247, len: 5, amp: 440 },
        { at: T.your - 9, len: 8, amp: 0 },
        { at: T.your - 1, len: 3, bars: 0, wave: 1 },
        { at: T.your + 2, len: 30, form: arc(700, -110), amp: 14, curve: "hand" },
        { at: 322, len: 21, form: slope(-60, 470, 1140, 1330), amp: 30 },
        { at: 367, len: 13, form: flat(1090), curve: "fall", amp: 0 },
        { at: 419, len: 14, form: flat(690), amp: 14 },
        { at: T.warm - 8, len: 18, form: flat(-60), amp: 0, curve: "hand" },
        { at: 575, len: 22, form: flat(720), amp: 0, field: "band1" },
        { at: 645, len: 8, field: "below", form: flat(M) },
        { at: 645, len: 4, amp: 84, mouth: 0.3 },
        { at: 688, len: 6, amp: 0 },
        // two lines, one half each: they meet in the middle
        { at: T.meet, len: 16, to: 0.5, curve: "hand" },
        { at: T.reply + 3, len: 6, color: "night" },
        { at: T.dawn, len: 1, field: "dawn", curve: "cut" },
        { at: T.dawn + 1, len: 22, amp: 34, mouth: 0.22, reach: 330, calm: 1.4, field: "dawn2" },
        { at: 802, len: 5, amp: 0 },
      ],
      ripples: [
        { at: T.meet + 1, x: 1, amp: 100, len: 19, beats: 1, wide: 130, wave: 230, run: -430 },   // the same as his, so that the two ends stay together
        { at: 184, x: 0.8, amp: 46, len: 12, beats: 2, wide: 56, wave: 54 }, { at: 199, x: 0.8, amp: 46, len: 12, beats: 2, wide: 56, wave: 54 },
        { at: 804, x: 0.2, amp: 52, len: 13, beats: 2, wide: 60, wave: 74 }, { at: T.drop, x: 0.42, amp: 44, len: 24, beats: 1, wide: 80, wave: 130, run: 760 },
      ],
    },
    one: { keys: [{ at: 0, form: flat(690), w: 13, color: "lamp", op: 0, field: "none" }, { at: 430, op: 1, curve: "cut" }, { at: 430, len: 15, form: flat(880), field: "band1" }, { at: 430, len: 9, color: "cold" }, { at: T.warm - 6, len: 20, form: flat(1040), amp: 60, wave: 3, calm: 3 }, { at: 506, len: 24, color: "lamp" }, { at: T.few, len: 14, amp: 0, form: hill(1040, 250, 100, 320) }, { at: 579, len: 20, form: flat(1460), amp: 46, wave: 1, calm: 1 }, { at: 616, len: 14, form: flat(2100), curve: "fall" }] },
    two: { keys: [{ at: 0, form: flat(880), w: 13, color: "cold", op: 0, field: "none" }, { at: 443, op: 1, curve: "cut" }, { at: 443, len: 15, form: flat(1070), field: "band2" }, { at: 443, len: 9, color: "cold" }, { at: T.warm - 3, len: 20, form: flat(1200), amp: 60, wave: 3, calm: 3 }, { at: 514, len: 24, color: "lamp" }, { at: T.few + 6, len: 14, amp: 0, form: hill(1200, 540, 100, 320) }, { at: 576, len: 20, form: flat(1600), amp: 46, wave: 1, calm: 1 }, { at: 613, len: 14, form: flat(2200), curve: "fall" }] },
    three: { keys: [{ at: 0, form: flat(1070), w: 13, color: "cold", op: 0, field: "none" }, { at: 456, op: 1, curve: "cut" }, { at: 456, len: 15, form: flat(1260), field: "band3" }, { at: 456, len: 9, color: "cold" }, { at: T.warm, len: 20, form: flat(1360), amp: 60, wave: 3, calm: 3 }, { at: 522, len: 24, color: "lamp" }, { at: T.few + 12, len: 14, amp: 0, form: hill(1360, 830, 100, 320) }, { at: 573, len: 20, form: flat(1740), amp: 46, wave: 1, calm: 1 }, { at: 610, len: 14, form: flat(2300), curve: "fall" }] },
    // the answer: not seen before 699, then all of the light there is
    him: {
      keys: [
        { at: 0, form: flat(M), w: 13, color: "dawn", from: 1 },
        { at: T.meet, len: 16, from: 0.5, curve: "hand" },
        { at: T.reply - 4, len: 1, lens: 1, mouth: 0.5, curve: "cut" }, { at: T.reply - 4, len: 6, from: 0 },
        { at: T.reply - 3, len: 20, up: 1100, down: 1300, curve: "hand" }, { at: T.reply + 3, len: 13, lens: 0, curve: "hand" },
        { at: T.dawn, up: 0, down: 0, from: 0.5, color: "ink", curve: "cut" },
      ],
      ripples: [
        { at: T.meet + 1, x: 1, amp: 100, len: 19, beats: 1, wide: 130, wave: 230, run: -430 },
        { at: 820, x: 0.79, amp: 52, len: 13, beats: 2, wide: 60, wave: 74 },
      ],
    },
  },
  says: [],
  grounds: [["night", 0], ["dawn", T.dawn]],
  rest_from: 765,
  bed: [
    { from: 0, to: 176, chord: ["D2", "A2", "E3", "F3"], db: -37, bright: 0.22, fall: 8 },
    { from: 212, to: 408, chord: ["A#1", "F2", "D3", "A3"], db: -37, bright: 0.22, fall: 10 },
    { from: 408, to: 640, chord: ["G2", "D3", "A3", "A#3"], db: -38, bright: 0.24, fall: 16 },
    { from: 646, to: 720, chord: ["A1", "E2", "D3"], db: -38, bright: 0.2, fall: 14 },
    { from: 712, to: 806, chord: ["D2", "A2", "F#3", "A3", "E4"], db: -33, bright: 0.3, fade: 24, fall: 20 },
  ],
  sounds: [
    { f: 1, s: "wire", note: "D2", db: -26 }, { f: T.night - 2, s: "settle", note: "A2", db: -30 }, { f: T.inbox - 2, s: "settle", note: "D3", db: -29 }, { f: 71, s: "air", note: "D3", len: 12, db: -40 },
    { f: T.nobody, s: "settle", note: "F3", db: -27 }, { f: T.nobody + 14, s: "tick", note: "D5", db: -38 }, { f: 172, s: "settle", note: "D2", db: -28 },
    { f: 184, s: "cricket", note: "D6", db: -31, pan: 0.5, room: 0.5 }, { f: 199, s: "cricket", note: "D6", db: -31, pan: 0.5, room: 0.5 },
    { f: T.every, s: "wire", note: "A#1", db: -22 }, { f: T.your + 4, s: "stretch", note: "F2", to: "D2", len: 26, db: -32 },
    { f: 322, s: "stretch", note: "D3", to: "A#2", len: 20, db: -30 }, { f: 364, s: "stretch", note: "A#2", to: "A#1", len: 18, db: -27 }, { f: T.spam, s: "deep", note: "A#1", db: -18 }, { f: T.spam + 2, s: "settle", note: "A#1", db: -24 },
    { f: 430, s: "pluck", note: "G3", db: -28 }, { f: 443, s: "pluck", note: "A#3", db: -28 }, { f: 456, s: "pluck", note: "D4", db: -28 },
    { f: T.few + 2, s: "pluck", note: "D4", db: -29 }, { f: T.few + 8, s: "pluck", note: "F4", db: -29 }, { f: T.few + 14, s: "pluck", note: "A4", db: -29 },
    { f: 590, s: "wire", note: "G2", db: -27 }, { f: 639, s: "air", note: "D3", len: 14, db: -38 },
    { f: T.drop, s: "tap", note: "A3", db: -22 }, { f: T.meet, s: "draw", note: "A3", to: "D4", len: 16, db: -30, pan: 0.5 }, { f: T.reply - 2, s: "swell", note: "D3", len: 44, db: -17 }, { f: T.reply + 1, s: "glass", note: "F#4", db: -24 }, { f: T.reply + 9, s: "glass", note: "A4", db: -28 },
    { f: T.brand + 5, s: "settle", note: "D3", db: -27 }, { f: 763, s: "tick", note: "A4", db: -36 },
    { f: 804, s: "cricket", note: "D6", db: -31, pan: -0.6, room: 0.5 }, { f: 820, s: "cricket", note: "F#6", db: -30, pan: 0.6, room: 0.5 },
  ],
};
/** Its full stop is an actor of its own: it falls on the line, and the ripple runs to where the answer comes from. */
export const OH: Film["says"][number] = { say: "Oh", x: L, y: 740, size: 330, align: "l", in: T.oh, out: T.update, how: "spoken", len: 5, last: T.oh, byeLen: 6 };
const row = 258;
film.says = [
  { say: "Late\nNight\nInbox.", x: L, y: 1200, size: 300, lead: row / 300, align: "l", in: -30, out: 78, how: "rise", byeLen: 9, moves: [{ at: -1, len: 30, y: 1130, curve: "hand" }, { at: T.late - 3, len: 7, y: 1050 }, { at: T.night - 2, len: 7, y: 1050 - row }, { at: T.inbox - 2, len: 11, y: 1050 - 2 * row - 24 }], last: T.inbox + 6, over: true },
  { say: "Our first caller.", x: L, y: 900, size: 150, align: "l", in: 78, out: 118, how: "ride", starts: [78, T.first, 95], off: 64, len: 6 },
  { say: "Nobody", x: L, y: M + 100, size: 286, align: "l", in: T.nobody, out: 180, how: "bars" },
  { say: "answers\nhis cold emails.", x: L, y: 1106, size: 124, lead: 1.02, align: "l", in: 133, out: 176, how: "spoken", bye: "down", starts: [133, 147, 150, 157], len: 6 },
  { say: "Let me guess.", x: L, y: M - 110, size: 150, align: "l", in: T.guess, out: 243, how: "spoken", starts: [T.guess, 220, 224], len: 6 },
  { say: "Everything", x: L, y: 652, size: 210, align: "l", in: T.every - 1, out: 322, how: "rise", moves: [{ at: T.your + 2, len: 28, y: 678, curve: "hand" }] },
  { say: "yourcompany.com", x: L, y: 890, size: 118, align: "l", in: T.your, out: 317, how: "spoken", len: 7, moves: [{ at: T.your + 2, len: 28, y: 950, curve: "hand" }] },
  { say: "One way ticket", x: 0, y: 0, size: 150, in: T.way - 3, out: 384, how: "along", u: 0.07, off: 50, track: 0, starts: [T.way - 3, 354, 359], len: 5, run: [{ at: T.way - 3, len: 30, u: 0.185, curve: "hand" }, { at: 368, len: 14, u: 1.3, curve: "fall" }], last: 359, set: true },
  { say: "spam.", x: L, y: 1180, size: 352, align: "l", in: T.spam - 1, out: 420, how: "bars", len: 9, byeLen: 8, set: true },
  { say: "Separate\ndomains", x: L, y: 424, size: 210, lead: 0.86, align: "l", in: T.separate, out: T.warm - 4, how: "spoken", starts: [T.separate, 429], len: 7 },
  { say: "getyourcompany.com", x: L, y: 844, size: 100, align: "l", in: 436, out: T.warm - 6, how: "rise", line: "one" },
  { say: "atyourcompany.com", x: L, y: 1034, size: 100, align: "l", in: 449, out: T.warm - 4, how: "rise", line: "two" },
  { say: "goyourcompany.com", x: L, y: 1224, size: 100, align: "l", in: 462, out: T.warm - 2, how: "rise", line: "three" },
  { say: "Warm them up", x: L, y: 480, size: 150, align: "l", in: T.warm, out: T.few - 4, how: "spoken", line: "one", bye: "cut", starts: [T.warm, 506, 514], len: 6 },
  { say: "slowly.", x: L, y: 860, size: 330, align: "l", in: T.slowly, out: T.few - 1, how: "ride", line: "one", off: 150, len: 8, last: T.slowly },
  { say: "A few\na day.", x: L, y: 545, size: 330, lead: 0.84, align: "l", in: T.few, out: 583, how: "spoken", line: "one", starts: [T.few, 552, 556, 560], len: 6 },
  { say: "Leave", x: L, y: 540, size: 330, align: "l", in: T.leave, out: 642, how: "spoken", len: 7, bye: "down" },
  { say: "yourcompany.com", x: L, y: 682, size: 118, align: "l", in: T.main, out: 642, how: "rise" },
  { say: "alone.", x: L, y: 1000, size: 330, align: "l", in: T.alone, out: 645, how: "spoken", len: 7, byeLen: 5 },
  OH,
  { say: "An update.", x: L, y: 720, size: 204, align: "l", in: T.update, out: 699, how: "ride", starts: [T.update, 679], off: 110, len: 6 },
  { say: "A reply.", x: L, y: M + 100, size: 312, align: "l", in: T.reply + 1, out: 758, how: "bars", line: "him", also: ["her"], color: "night", on: "dawn", len: 10 },
  { say: "This hour comes to you from", x: L, y: 556, size: 66, align: "l", in: 754, out: T.frames, how: "spoken", len: 8, color: "night" },
  { say: "Mailinfra", x: L, y: 800, size: 246, align: "l", in: T.brand + 4, out: T.frames, how: "rise", hop: 0.8, also: ["him"], color: "night" },
  { say: "Start free at mailinfra.co.\nPay only when it works.", x: L, y: 1012, size: 84, lead: 1.2, align: "l", in: 764, out: T.frames, how: "spoken", len: 9, color: "night" },
];
