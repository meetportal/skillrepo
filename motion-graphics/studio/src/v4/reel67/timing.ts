import words from "../../../public/vo/67-hinglish-voice-notes/words.json";
import peaks from "../../../public/vo/67-hinglish-voice-notes/peaks.json";
import { EASE, tween } from "../kits/premium";
import { type Mark, pressesFor } from "../kits/messenger";

export const VO_AT = 1.6;
export const FPS = 30;

export const wf = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + w.start) * FPS);
};

export const snap = (frame: number) => {
  const beat = Math.round(frame / 15) * 15;
  return Math.abs(beat - frame) <= 4 ? beat : frame;
};

const LINES: Record<number, [number, number]> = { 1: [0, 1], 2: [2, 3], 3: [4, 4], 4: [5, 8], 5: [9, 9], 6: [10, 11] };

const ROWS: Record<number, number[]> = {
  1: [4, 3, 5],
  2: [6, 5, 4],
  3: [3, 4, 3],
  4: [2, 4, 4, 3, 7],
  5: [3, 3, 6],
  6: [4, 4, 6],
};

export const note = (n: number) => {
  const pk = peaks.find((p) => p.note === n);
  const range = LINES[n];
  if (!pk || !range) throw new Error(`no note ${n}`);
  const ws = words.map((w, i) => ({ text: w.text, at: wf(i), line: w.line })).filter((w) => w.line >= range[0] && w.line <= range[1]);
  const counts = ROWS[n] ?? [];
  if (counts.reduce((a, b) => a + b, 0) !== ws.length) throw new Error(`rows for note ${n} do not cover ${ws.length} words`);
  return {
    peaks: pk.peaks,
    playAt: Math.round((VO_AT + pk.start) * FPS),
    endAt: Math.round((VO_AT + pk.end) * FPS),
    rows: counts.map((count, k) => {
      const from = counts.slice(0, k).reduce((a, b) => a + b, 0);
      return ws.slice(from, from + count).map(({ text, at }) => ({ text, at }));
    }),
  };
};

export const N1 = note(1);
export const N2 = note(2);
export const N3 = note(3);
export const N4 = note(4);
export const N5 = note(5);
export const N6 = note(6);
export const NOTES = [N1, N2, N3, N4, N5, N6];
export const arriveOf = (n: { playAt: number }) => n.playAt - 6;

export const session = (text: string, at: number, cps: number, seed: string, hints: string[]) => {
  const presses = pressesFor(text, at, cps, seed);
  const last = presses[presses.length - 1]?.at ?? at;
  return { text, at, presses, send: last + 7, hints };
};

export const T1 = session("spam?? copy toh solid thi", N1.endAt + 4, 16, "a", ["solid", "thi", "spam"]);
export const T2 = session("toh ab kya karun 😩", N3.endAt + 8, 13, "a", ["kya", "karun", "karu"]);
export const THURSDAY_AT = snap(N5.endAt + 5);
export const SHOT_AT = THURSDAY_AT + 6;
export const T3 = session("BHAI REPLY AAYA 😭😭", THURSDAY_AT + 10, 18, "a", ["AAYA", "REPLY", "BHAI"]);
export const HEART_AT = 1222;
export const T4 = session("thank you!!", HEART_AT + 8, 14, "j", ["thanks", "thank you", "thank"]);
export const SESSIONS = [T1, T2, T3, T4];

export const keyboardUp = (f: number) =>
  SESSIONS.reduce((m, s) => Math.max(m, tween(f, s.at - 9, s.at - 1, EASE.out) * (1 - tween(f, s.send + 1, s.send + 13, EASE.inOut))), 0);

export const SETUP_TEXT_AT = wf(38) + 2;
export const SETUP_AT = snap(wf(39));
export const MARKS: Mark[] = [
  { at: snap(wf(41)), kind: "domains" },
  { at: snap(wf(47)), kind: "warmup" },
  { at: snap(wf(52)), kind: "status" },
  { at: snap(wf(63)), kind: "auth" },
];
export const LINK_AT = snap(wf(73));
export const SETTLED_AT = T4.send + 14;
export const DURATION = 1350;
