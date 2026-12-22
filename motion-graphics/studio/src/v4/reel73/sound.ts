import { CRASH, DAY_ONE, DURATION, FIX, HOOK, LIFT, LIST, MAIN, NO, OFFER, RACK, TICKS, WARM, WEEKS } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-thud-1", -20, -1);
  HOOK.slams.forEach((s, i) => add(s + 4, `r6-thud-${(i % 2) + 1}`, -20 + i, [0.4, 0, -0.6][i]));
  add(NO, "r6-toggle-1", -26, -1);
  add(NO + 5, "r6-tap-1", -30, -0.6);
  add(NO + 11, "r6-tap-2", -31, -0.3);
  add(DAY_ONE, "r6-tap-3", -28, -1);
  LIST.slams.forEach((s, i) => add(s + 4, `r6-thud-${((i + 1) % 2) + 1}`, -19 + i, [0.3, -0.2, -0.8][i]));
  add(LIST.give, "r6-riser-1", -26);
  add(CRASH.cut + 2, "r6-whoosh-1", -22, -0.6);
  add(CRASH.hit, "r6-thud-2", -16, -1);
  add(CRASH.hit + 1, "r6-spam-1", -16);
  add(CRASH.hit + 9, "r6-thud-1", -24, 0.6);
  add(CRASH.hit + 15, "r6-tap-1", -27, -1);
  add(CRASH.hit + 19, "r6-tap-3", -29, -0.7);
  add(WARM, "r6-click-1", -27, -0.6);
  TICKS.forEach((t, i) => {
    add(t, `r6-marker-short-${(i % 3) + 1}`, -28, ((i % 5) - 2) * 0.2);
    add(t + 4, `r6-pop-${(i % 3) + 1}`, -27, Math.min(1, i * 0.09));
  });
  RACK.rows.forEach((row, i) => {
    add(row + 5, "r6-tap-1", -27, i * 0.3);
    add(row + 9, "r6-tap-2", -28, i * 0.3 + 0.1);
    add(row + 13, "r6-tap-3", -28, i * 0.3 + 0.2);
  });
  add(MAIN.cut, "r6-whoosh-3", -25);
  add(MAIN.sign + 4, "r6-thud-1", -20, 0.8);
  add(WEEKS + 2, "r6-marker-2", -28);
  add(LIFT.same + 7, "r6-thud-2", -21, 0.6);
  add(LIFT.go - 1, "r6-whoosh-2", -21);
  add(LIFT.lock, "r6-check-1", -21);
  add(LIFT.replies[0]! + 5, "r6-notify-2", -22);
  add(LIFT.replies[1]! + 5, "r6-notify-1", -22, 0.5);
  add(LIFT.replies[2]! + 5, "r6-notify-2", -21, 1);
  add(FIX.cut, "r6-click-2", -26);
  FIX.rows.forEach((at, i) => add(at + 1, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(FIX.toggle + 1, "r6-toggle-1", -23);
  add(OFFER.cut, "r6-whoosh-3", -23, 0.4);
  add(OFFER.url, "r6-pop-2", -25);
  add(OFFER.pay, "r6-pop-3", -27);
  add(OFFER.tap, "r6-click-2", -27);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Dark gym, one lamp, Pehla din painted on the brick: a small New inbox machine strains under a bar packed with envelope plates while three more slam on."],
    ["no", NO, "Close on the New inbox panel shaking its head, then a push in as the voice names it."],
    ["day-one", DAY_ONE, "Low angle back on Pehla din: the machine tries the lift again and sinks."],
    ["whole-list", LIST.cut, "Close on the end of the bar: plates tagged Poori list slam on with each word and the bar sags."],
    ["crash", CRASH.cut, "The bar drops, hits the platform, envelopes scatter, the panel goes red and SPAM stamps the floor."],
    ["warm-up", WARM, "Wall chart of empty tick boxes: every tick slides one envelope plate on each side and raises the bar a step."],
    ["domains", RACK.cut, "A dumbbell rack fills row by row, one row for each sending domain."],
    ["main-domain", MAIN.cut, "The willowrig.co plate hangs alone on the wall and a red Haath mat lagao sign swings down under it."],
    ["weeks", WEEKS, "The chart fills completely above a full, level bar."],
    ["same-email", LIFT.same, "The same close-up as the overload, now steady: the Poori list plate slides on in green."],
    ["lift", LIFT.go, "A clean lift to lockout, the panel turns to a green Inbox and three replies land on the wall."],
    ["fix", FIX.cut, "The gym wall screen is Mailinfra: three sending domains Healthy, Warm-up switches on and the machine starts doing reps by itself."],
    ["offer", OFFER.cut, "The same screen becomes Free mein start karo, mailinfra.co, Paise tab, jab kaam kare, while the reps continue below."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
