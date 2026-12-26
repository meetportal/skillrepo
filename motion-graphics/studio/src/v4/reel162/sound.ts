import { ACT, BRAND, CLEAR, COTTAGE, CTA, CURTAIN_OPEN, CURTAIN_SHUT, CUT_CASTLE, FINAL, HERO, HOOK, LEAVE, LOCK, MARCH, NOD, PAN_TO_GATE, PAN_TO_NOD, SLAM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });

  add(0, "06-slide", -27, -0.4);
  add(2, "10-swell", -30);
  add(HOOK.cold, "07-rustle", -32);

  add(HERO.our - 10, "06-slide", -29, 0.3);
  for (let t = HERO.our + 8, k = 0; t < HERO.our + 80; t += 11, k++) add(t, `r6-tap-${(k % 3) + 1}`, -31, ((k * 3) % 5) * 0.15 - 0.3);
  add(HERO.main - 6, "07-rustle", -29);
  add(HERO.main, "r6-pop-1", -30, -0.5);

  for (let t = MARCH.behind + 6, k = 0; t < PAN_TO_GATE + 30; t += 4, k++) add(t, `r6-tap-${(k % 3) + 1}`, -33, ((k * 5) % 7) * 0.14 - 0.45);
  add(MARCH.five - 6, "11-pop", -25);
  for (let t = MARCH.five - 2, k = 0; t < MARCH.brothers + 4; t += 3, k++) add(t, "10-tick", -32, k * 0.04);
  add(MARCH.all, "r6-whoosh-2", -24);
  add(MARCH.all + 2, "07-rustle", -25, 0.4);

  add(PAN_TO_GATE, "15-whoosh", -24);
  add(SLAM.inbox - 2, "07-rustle", -30, -0.3);
  add(SLAM.sees - 4, "15-clunk", -25);
  add(SLAM.slams, "11-lock1", -22);
  add(SLAM.slams + 12, "15-whir-short", -26);
  add(SLAM.gate, "09-thud", -16);
  add(SLAM.gate, "11-lock3", -20);
  add(SLAM.gate + 1, "12-thump", -19);
  add(SLAM.gate + 6, "07-rustle", -24, -0.5);

  for (let t = LOCK.castle, k = 0; t < LOCK.locked; t += 6, k++) add(t, `r6-tap-${(k % 3) + 1}`, -31, ((k * 2) % 5) * 0.12 - 0.2);
  add(LOCK.locked, "15-thunk", -22);
  add(LOCK.locked + 4, "11-pop", -24, -0.6);
  add(LOCK.invoices + 2, "14-fail", -27);

  add(CURTAIN_SHUT, "06-slide", -24);
  add(CURTAIN_SHUT + 2, "10-swell", -28, -0.5);
  add(CURTAIN_SHUT + 18, "15-thunk", -24, -0.4);
  add(ACT.wiser - 4, "07-scribble", -28);
  add(CURTAIN_OPEN, "06-slide", -26, -0.3);

  add(CURTAIN_OPEN - 6, "11-pop", -28, -0.4);
  add(CURTAIN_OPEN, "11-pop", -28);
  add(CURTAIN_OPEN + 6, "11-pop", -28, 0.4);
  add(COTTAGE.separate - 4, "15-clunk", -27, 0.2);
  add(COTTAGE.separate + 8, "15-clunk", -27, -0.2);
  add(COTTAGE.separate + 20, "15-clunk", -27, 0.5);

  const doors = [0, 1, 2].flatMap((c) => [LEAVE.each + c * 10, LEAVE.few + c * 8, LEAVE.few + 12 + c * 8, LEAVE.few2 + c * 7, LEAVE.few2 + 10 + c * 7, LEAVE.few2 + 20 + c * 7]).sort((a, b) => a - b);
  let last = -9;
  doors.forEach((t, k) => {
    if (t - last < 3) return;
    last = t;
    add(t - 4, "11-click", -31, ((k * 3) % 5) * 0.18 - 0.4);
  });
  add(LEAVE.few - 8, "10-chime", -30);
  add(LEAVE.few2 - 10, "05-bloom", -30);
  add(LEAVE.few2 + 18, "10-chime", -30, 1);

  add(PAN_TO_NOD, "15-whoosh", -26, 0.3);
  add(NOD.nods, "15-click", -27);
  add(NOD.through - 4, "15-click", -27, 0.5);
  add(NOD.the, "10-green", -29);

  add(CUT_CASTLE, "r6-whoosh-3", -26);
  add(CLEAR.invoices - 6, "15-clunk", -24);
  add(CLEAR.invoices - 2, "11-lock2", -28);

  add(FINAL.letter - 14, "r6-whoosh-1", -26);
  for (let t = FINAL.letter - 10, k = 0; t < FINAL.back; t += 9, k++) add(t, "07-rustle", -32, k * 0.15);
  add(FINAL.back, "11-plop", -26);
  add(FINAL.reply - 5, "07-sheet", -24);
  add(FINAL.reply, "14-chime", -20);

  add(BRAND.mailinfra + 8, "15-thunk", -26, 0.3);
  add(BRAND.builds, "12-snap", -24);
  add(BRAND.cottages, "12-snap", -24, 0.5);
  add(BRAND.you - 8, "12-snap", -24, -0.4);
  add(BRAND.builds + 2, "11-pop", -28);
  add(BRAND.cottages + 2, "11-pop", -28, 0.4);
  add(BRAND.you - 6, "11-pop", -28, -0.3);
  add(BRAND.you, "r6-riser-1", -24);

  add(CTA.start - 8, "06-slide", -24, -0.2);
  add(CTA.start + 4, "15-thunk", -22);
  add(CTA.url - 4, "07-scribble", -30);
  add(CTA.pay - 3, "07-scribble", -30, 0.4);
  add(CTA.works, "10-chime", -24);
  add(CTA.end + 20, "06-slide", -32, -0.6);

  return cues.sort((a, b) => a.t - b.t);
};
