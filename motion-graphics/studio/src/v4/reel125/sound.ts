import { ALL, ARRIVE, BACK, BORING, CHECKS, CLINK, DAWN, DAYS, DOUBT, DURATION, FAST, FEW, FILTER, GATE, LAST, NIGHT, OFFER, PATIENT, REDDEN, SLAM, SPAM, SWEEP, TRUSTED, w, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const rattle = (from: number, to: number, step: (k: number) => number, db: number) => {
    let i = 0;
    for (let f = from; f < to; f += step((f - from) / (to - from))) {
      add(Math.round(f), `r6-tap-${(i % 3) + 1}`, db - (i % 2), [0.9, 0.2, 0.6, -0.3, 0.4][i % 5]);
      i++;
    }
  };
  rattle(0, 30, () => 3, -28);
  add(w(4), "r6-whoosh-1", -27, -0.4);
  rattle(ALL + 4, w(10) + 12, () => 3.4, -29);
  add(FEW, "r6-whoosh-2", -29, 0.4);
  [w(15) - 2, w(15) + 6, w(15) + 14].forEach((f, i) => add(f, `r6-tap-${i + 1}`, -25, 0.3 * i));
  add(NIGHT, "r6-toggle-1", -23, -0.6);
  add(NIGHT + 6, "r6-toggle-1", -23, 0.4);
  [w(18) - 2, w(18) + 4, w(18) + 11].forEach((f, i) => add(f, `r6-tap-${3 - i}`, -25, 0.3 * i));
  add(FILTER, "15-whir-short", -25, -0.5);
  add(SWEEP.start, "15-sweep", -24);
  add(SWEEP.turn, "15-sweep", -25, -0.6);
  add(GATE, "r6-click-1", -24);
  rattle(GATE + 8, FAST, (k) => 6 - 4 * k, -29);
  add(FAST, "09-buzzer", -24);
  rattle(FAST + 6, SLAM - 6, () => 4, -31);
  add(DOUBT, "r6-whoosh-3", -27, -0.8);
  add(REDDEN, "r6-spam-2", -23, -0.5);
  add(SLAM, "r6-thud-1", -14, -0.6);
  add(SLAM, "15-clunk", -17);
  add(SLAM + 5, "r6-tap-2", -27, -1);
  for (let f = SLAM + 14, i = 0; f < SPAM - 4; f += 9, i++) {
    add(f, `r6-tap-${(i % 3) + 1}`, -25, -0.5 + (i % 4) * 0.3);
    add(f + 4, `r6-thud-${(i % 2) + 1}`, -31, 0.8);
  }
  add(SPAM, "r6-spam-1", -17);
  add(BORING, "r6-toggle-1", -27, -0.8);
  add(CLINK, "r6-tap-1", -20, 0.8);
  add(CLINK + 9, "r6-tap-3", -30, 1);
  add(TRUSTED, "r6-check-1", -21);
  add(WARM, "r6-whoosh-1", -27, 0.3);
  add(WARM + 12, "r6-toggle-1", -23, 0.5);
  DAYS.forEach((d, i) => {
    add(d - 2, "r6-click-1", -28, -0.4);
    add(d + 2, "r6-click-2", -28, 0.2 * i);
    add(d + 5, `r6-tap-${(i % 3) + 1}`, -25, 0.2 * i);
    add(d + 11, `r6-tap-${((i + 1) % 3) + 1}`, -27, 0.2 * i);
  });
  add(DAWN, "05-bloom", -25);
  add(DAWN + 16, "r6-whoosh-2", -28, -0.8);
  add(BACK + 5, "r6-tap-1", -22, -0.6);
  add(BACK + 7, "r6-notify-2", -20);
  add(PATIENT, "r6-whoosh-3", -28, 0.4);
  CHECKS.forEach((c, i) => add(c, `r6-check-${(i % 2) + 1}`, -23, 0.4 * i));
  add(OFFER.cut, "r6-thud-2", -23, 0.3);
  add(OFFER.start, "07-fire", -27);
  add(OFFER.url, "07-fire", -27, 0.3);
  add(OFFER.pay, "07-fire", -28, 0.6);
  add(OFFER.pay + 36, "r6-notify-1", -25, 0.4);
  add(LAST, "r6-tap-1", -25, 0.8);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["two-jars", 0, "Two identical glass jars on a dark steel bench under one hard light. The left is under an avalanche of yellow marbles stamped with envelopes, the right holds one."],
    ["all-today", ALL, "The left jar, tagged All today, keeps filling fast."],
    ["a-few", FEW, "The right jar, tagged A few a day, takes three marbles. The light clicks off and on: next day, three more."],
    ["spam-filter", FILTER, "The machine above wakes up as the Spam filter and a red laser sheet scans across both jars and back."],
    ["how-fast", GATE, "The beam turns flat across both mouths. The screen traces the falls: a steep red climb for the left, a gentle green rise for the right."],
    ["too-fast", FAST, "The left half of the screen goes solid red: Too fast."],
    ["stops-trusting", DOUBT, "The left jar's light turns red and its lid slams shut by itself."],
    ["bounce", SLAM + 1, "Every new marble bounces off the lid and drops into the tray on the bench front."],
    ["spam", SPAM, "The tray sign flares: SPAM."],
    ["boring", BORING, "A flat, quiet hold on both jars. One marble falls into the right one. Clink."],
    ["trusted", TRUSTED, "A small green light comes on under the right jar."],
    ["warm-up", WARM, "The Mailinfra panel: Warm-up on, three sending domains, bars stepping up day by day while the light blinks and a few marbles fall."],
    ["dawn", DAWN, "The first sunrise spreads through blinds over both jars, and a clear marble rolls in from the right."],
    ["reply", ARRIVE, "Close on the right jar: the marble rolls to rest, a note sealed inside: Got time this week?"],
    ["patient-part", PATIENT, "Wide view in the morning: the three domains turn to Trusted, one by one."],
    ["offer", OFFER.cut, "A laser cuts the steel bench front beneath the right jar: Start free, mailinfra.co, Pay once it works."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
