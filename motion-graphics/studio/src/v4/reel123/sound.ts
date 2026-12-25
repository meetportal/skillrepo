import { random } from "remotion";
import { ADVICE, ARRIVE, BRAND, CTA, ENVELOPES, FROM, HOOK, NOT, PACE, PANS, PART, QUIET, READ, SHEETS, WARM, WRITE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

const jitter = (key: string) => Math.round((random(key) - 0.5) * 16) / 10;

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  let lastKey = -99;
  const setType = (at: number, count: number, rate: number, seed: string) => {
    for (let i = 0; i < count; i++) {
      const fr = Math.round(at + i * rate);
      if (fr - lastKey < 2) continue;
      lastKey = fr;
      add(fr, `r6-key-${(i % 4) + 1}`, -31, jitter(`${seed}${i}`));
    }
  };
  add(0, "12-thump", -22);
  add(HOOK.is - 3, "r6-whoosh-1", -26, -0.5);
  add(HOOK.words, "r6-thud-1", -18);
  add(ADVICE.shorter, "r6-thud-2", -18);
  add(ADVICE.shorter, "12-snap", -26);
  add(ADVICE.friendlier, "r6-thud-1", -18, -0.5);
  add(ADVICE.joke, "r6-thud-2", -17, 0.4);
  add(ADVICE.fine - 6, "06-slide", -24);
  add(ADVICE.fine + 6, "r6-thud-1", -19, -1);
  add(ADVICE.fine + 8, "12-click", -26);
  add(ARRIVE.but + 3, "r6-whoosh-2", -22);
  add(ARRIVE.but + 16, "12-snap", -26);
  [ARRIVE.but + 12, ARRIVE.only, ARRIVE.ifThey].forEach((t, i) => add(t, "r6-marker-short-" + (i + 1), -29, jitter(`m${i}`)));
  add(ARRIVE.arrive + 10, "06-stamp", -21);
  add(PART.so - 3, "12-snap", -25);
  add(PART.so - 3, "06-ruler", -28);
  add(PART.part + 2, "r6-marker-1", -27);
  add(FROM.where, "r6-whoosh-3", -23);
  add(FROM.where + 12, "r6-thud-2", -17, -0.6);
  setType(FROM.sent - 6, 4, 1.4, "sam");
  setType(FROM.from - 8, 12, 1.3, "wco");
  add(NOT.main, "07-tear", -21);
  add(NOT.domain, "r6-pop-2", -27);
  add(NOT.never, "07-tear", -20, -0.8);
  add(NOT.never, "r6-thud-1", -18, -1);
  add(QUIET.a, "r6-whoosh-1", -25, 0.5);
  setType(QUIET.a + 9, 12, 1.45, "try");
  setType(QUIET.a + 27, 4, 1.45, "com");
  PANS.forEach((p, i) => {
    add(p.at, `r6-whoosh-${(i % 3) + 1}`, -21, -0.3 * i);
    add(p.at + 2, "06-sheet", -27, jitter(`pan${i}`));
  });
  for (let c = 0; c < 12; c++) {
    const t = Math.round(WARM.warmed + 6 + ((PACE.sending + 16 - WARM.warmed - 6) * (c + 1)) / 12);
    add(t, "10-tick", -30, c * 0.15);
  }
  add(PACE.human, "r6-thud-2", -18);
  add(PACE.human, "12-snap", -26);
  ENVELOPES.forEach((t, i) => {
    if (t < SHEETS[1]!.to) add(t, `r6-pop-${(i % 3) + 1}`, -27, jitter(`env${i}`));
  });
  add(WRITE.then, "r6-whoosh-2", -25);
  add(WRITE.then, "r6-thud-2", -19, 0.5);
  [WRITE.then + 6, WRITE.write + 4].forEach((t, i) => add(t + 2, "12-click", -26, jitter(`drop${i}`)));
  add(READ.now - 16, "r6-thud-1", -21, 0.6);
  add(READ.now + 2, "r6-notify-1", -21);
  add(BRAND.mailinfra, "r6-whoosh-3", -24);
  add(BRAND.mailinfra + 2, "12-snap", -26);
  [0, 1, 2, 3].forEach((i) => add(BRAND.mailinfra + 1 + i * 3 + 7, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(CTA.start, "12-sub", -19);
  add(CTA.start, "r6-thud-2", -18);
  add(CTA.free, "r6-thud-1", -17);
  setType(CTA.url - 2, 12, 1.5, "url");
  add(CTA.works, "ding", -23);
  [0, 1, 2, 3].forEach((i) => add(CTA.works + 10 + i * 15, `r6-pop-${(i % 3) + 1}`, -29, i * 0.3));
  return cues.sort((a, b) => a.t - b.t);
};
