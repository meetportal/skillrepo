import { random } from "remotion";
import { arriveOf, DURATION, HEART_AT, LINK_AT, MARKS, N1, N2, N4, N5, N6, NOTES, SESSIONS, SETTLED_AT, SETUP_AT, SETUP_TEXT_AT, SHOT_AT, T1, T2, T3, T4, THURSDAY_AT } from "./timing";

export type Cue = { t: number; name: string; db: number; pitch?: number };

const sec = (frame: number) => Math.round((frame / 30) * 1000) / 1000;
const jitter = (key: string) => Math.round((random(key) - 0.5) * 10) / 10;

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: sec(frame), name, db, ...(pitch ? { pitch } : {}) });
  add(5, "r6-pop-1", -28, -0.5);
  NOTES.forEach((n, i) => {
    add(arriveOf(n), `r6-notify-${(i % 2) + 1}`, -23, i >= 2 ? jitter(`nt${i}`) : 0);
    add(n.playAt - 1, `r6-tap-${(i % 3) + 1}`, -32);
    add(n.playAt, "r6-vn-play-1", -27, i % 2 ? -0.5 : 0);
  });
  let lastKey = -10;
  let k = 0;
  for (const s of SESSIONS) {
    add(s.at - 9, "r6-tap-2", -31, jitter(`fld${k}`));
    for (const p of s.presses) {
      if (p.at - lastKey < 2) continue;
      lastKey = p.at;
      const name = p.ch === " " ? "r6-tap-3" : `r6-key-${(k % 4) + 1}`;
      add(p.at, name, -32 + Math.round(random(`kdb${k}`) * 4), jitter(`kp${k}`));
      k++;
    }
  }
  [T1, T2, T3, T4].forEach((s, i) => add(s.send, `r6-msg-sent-${(i % 2) + 1}`, -22, i >= 2 ? 0.5 : 0));
  add(SETUP_TEXT_AT, "r6-pop-3", -27);
  add(SETUP_AT, "r6-pop-2", -25);
  MARKS.forEach((m, i) => add(m.at, `r6-marker-short-${(i % 3) + 1}`, -27, jitter(`mk${i}`)));
  add(THURSDAY_AT, "r6-whoosh-1", -24);
  add(SHOT_AT, "r6-msg-sent-1", -21, -0.5);
  add(LINK_AT, "r6-pop-3", -24, 0.5);
  add(HEART_AT, "r6-pop-1", -25, 1);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => [
  { id: "hook", from: 0, to: arriveOf(N1) - 1, what: "Riya's two no-reply messages, Kabir recording" },
  { id: "note-1", from: arriveOf(N1), to: T1.at - 10, what: "note 1: emails going to spam" },
  { id: "reply-1", from: T1.at - 9, to: arriveOf(N2) - 1, what: "keyboard up, Riya sends 'spam?? copy toh solid thi', keyboard down" },
  { id: "note-2-3", from: arriveOf(N2), to: T2.at - 10, what: "notes 2 and 3: the main domain and its reputation" },
  { id: "reply-2", from: T2.at - 9, to: arriveOf(N4) - 1, what: "Riya sends 'toh ab kya karun'" },
  { id: "note-4", from: arriveOf(N4), to: SETUP_AT - 1, what: "note 4 starts, Kabir sends 'mera setup'" },
  { id: "setup", from: SETUP_AT, to: arriveOf(N5) - 1, what: "Mailinfra screenshot, domains, warm-up and Healthy circled as he names them" },
  { id: "note-5", from: arriveOf(N5), to: THURSDAY_AT - 1, what: "note 5: Mailinfra sets it up, checks underlined" },
  { id: "thursday", from: THURSDAY_AT, to: arriveOf(N6) - 1, what: "Thursday: Riya's reply screenshot and 'BHAI REPLY AAYA'" },
  { id: "note-6", from: arriveOf(N6), to: LINK_AT - 1, what: "note 6: 'Haha, bola tha na!'" },
  { id: "cta", from: LINK_AT, to: T4.at - 10, what: "link card lands on 'Free mein start kar', heart on the note" },
  { id: "thanks", from: T4.at - 9, to: SETTLED_AT - 1, what: "Riya types and sends 'thank you!!', keyboard down" },
  { id: "payoff", from: SETTLED_AT, to: DURATION - 1, what: "chat settled, link card large and central, hold" },
];
