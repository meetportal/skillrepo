import type { Film } from "../kits/voice-line";
import { arc, flat, hill, ring } from "../kits/voice-line/forms";
import type { Voice } from "../kits/voice-line";
import data from "./voice.json";

const voice = data as Voice;
/** Every frame that matters stands here once. */
export const T = { is: 6, asleep: 40, shh: 118, down: 190, ring: 262, breath: 300, tick: 372, wake: 398, no: 420, end: 452, frames: 540 };

// "Is she asleep?" A film without a recording: hums in `sounds` are the voice, tools/voice_data.py reads them into voice.json.
export const film: Film = {
  id: "starter-voice-line", frames: T.frames,
  look: { ground: "#CFDACF", below: "#B3C6BA", ink: "#2C2A4A", second: "#C8452E", font: "schibsted", wght: 750 },
  voice,
  lines: {
    her: {
      keys: [
        { at: 0, form: flat(980), amp: 130, w: 12, mouth: 0.4, color: "ink", field: "below" },
        { at: T.shh - 6, len: 14, amp: 0 },
        { at: T.shh + 40, len: 20, amp: 50, calm: 3, wave: 2 },
        { at: T.down, len: 26, form: arc(1120, -150), amp: 30, curve: "hand" },
        { at: T.ring, len: 30, form: ring(540, 800, 300), amp: 26, mouth: 0.5 },
        { at: T.wake - 12, len: 9, amp: 0 },
        { at: T.end - 14, len: 24, form: flat(1190), amp: 34, calm: 2 },
      ],
      ripples: [{ at: T.tick, x: 0.12, amp: 20, len: 16, beats: 2, wide: 56, wave: 54 }],
    },
    him: {
      keys: [
        { at: 0, form: flat(1330), w: 12, color: "second", from: 1 },
        { at: T.ring, len: 26, from: 0 },
        { at: T.wake - 8, len: 9, bars: 1, amp: 90 },
        { at: T.end - 16, len: 9, bars: 0, amp: 0 },
        { at: T.end - 8, len: 20, form: hill(1190, 540, 150, 900) },
      ],
    },
  },
  says: [
    { say: "Is she", x: 90, y: 560, size: 200, align: "l", in: T.is, out: T.shh - 4, how: "rise", bye: "back" },
    { say: "asleep?", x: 90, y: 790, size: 220, align: "l", in: T.asleep, out: T.shh, how: "rise" },
    { say: "Shh.", x: 540, y: 1052, size: 330, in: T.shh, out: T.down + 14, how: "bars" },
    { say: "Almost.", x: 540, y: 850, size: 130, in: T.ring + 26, out: T.wake - 4, how: "spoken" },
    { say: "Sleep well.", x: 540, y: 900, size: 150, in: T.end + 7, out: T.frames, how: "ride", calm: [T.end + 20, 40], off: 60 },
  ],
  rest_from: T.end + 8,
  bed: [{ from: 0, to: 262, chord: ["D2", "A2", "F#3"], db: -44 }, { from: 250, to: 540, chord: ["G2", "D3", "B3"], db: -44 }],
  sounds: [
    { f: T.is, s: "hum", note: "D3", to: "F#3", len: 14, syl: "eh", db: -14 }, { f: T.is + 16, s: "hum", note: "F#3", len: 12, syl: "ee", db: -15 },
    { f: T.asleep, s: "hum", note: "E3", len: 10, syl: "ah", db: -16 }, { f: T.asleep + 12, s: "hum", note: "A3", to: "D4", len: 30, syl: "ee", db: -13 },
    { f: T.shh, s: "settle", note: "D3", db: -18 }, { f: T.shh + 14, s: "tick", note: "D4", db: -34 },
    { f: T.down - 6, s: "hum", note: "D3", to: "A2", len: 44, syl: "mm", db: -18 }, { f: T.ring + 2, s: "hum", note: "G2", to: "B2", len: 50, syl: "oo", db: -19 },
    { f: T.breath + 26, s: "hum", note: "B2", to: "G2", len: 44, syl: "mm", db: -20 },
    { f: T.tick, s: "cricket", note: "D5", db: -30 }, { f: T.wake, s: "wire", note: "G2", db: -22 },
    { f: T.wake + 4, s: "hum", note: "B2", len: 12, syl: "ah", db: -15 }, { f: T.wake + 20, s: "hum", note: "G2", len: 20, syl: "oo", db: -15 },
    { f: T.end, s: "hum", note: "D3", to: "B2", len: 16, syl: "ee", db: -18 }, { f: T.end + 22, s: "hum", note: "B2", to: "G2", len: 40, syl: "eh", db: -18 },
  ],
};
