import { ACH, ALERT, ALLIN, CLOSED, COACH, CTA, DURATION, FILTER, INJURED, PLAN, REST } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  add(0, "05-bloom", -28);
  add(14, "r6-tap-1", -31);
  add(ALLIN.cut, "r6-whoosh-1", -24);
  add(ALLIN.go + 4, "r6-riser-1", -25);
  add(ALLIN.go + 2, "15-whir", -27);
  ALLIN.adds.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -28, (i % 4) * 0.25));
  add(ALLIN.lap + 2, "r6-check-1", -27, 0.4);
  add(ALLIN.day, "15-whir-short", -25, 0.8);
  add(ALERT.cut, "10-error", -22);
  add(ALERT.slow, "14-buzz", -23);
  add(ALERT.fast, "14-buzz", -22, -0.5);
  add(ALERT.fast + 1, "09-buzzer", -25);
  add(FILTER.cut, "r6-whoosh-2", -24);
  add(FILTER.shield, "15-clunk", -22);
  add(FILTER.snap, "r6-spam-2", -18);
  add(FILTER.snap + 1, "r6-thud-1", -19);
  add(FILTER.snap + 2, "14-suck", -25);
  add(INJURED.cut, "r6-whoosh-3", -26);
  add(INJURED.badge, "08-fail", -21);
  add(INJURED.badge + 1, "14-buzz", -27, 0.3);
  add(INJURED.invoice, "06-slide", -24);
  add(INJURED.stamp, "06-stamp", -20);
  add(PLAN.cut, "12-click", -24);
  add(PLAN.cut + 4, "10-swell", -26);
  PLAN.lit.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.4));
  add(PLAN.goal, "05-tick", -28);
  add(PLAN.today, "06-flip", -26);
  add(PLAN.tomorrow, "06-flip", -26, 0.4);
  [...PLAN.todaySteps, ...PLAN.tomorrowSteps].forEach((t, i) => add(t + 3, i % 2 ? "08-tick" : "05-tick", -30, (i % 3) * 0.3));
  add(REST.cut, "r6-whoosh-1", -28, -0.6);
  add(REST.cut + 4, "15-sweep", -27);
  add(CLOSED.cut, "12-click", -25, 0.3);
  CLOSED.close.forEach((t, i) => {
    add(t, "10-chime", -21, i * 0.5);
    add(t + 1, "14-buzz", -29, i * 0.3);
  });
  add(ACH.cut, "05-sting", -22);
  add(ACH.cut + 2, "10-swell", -25);
  add(ACH.title, "10-green", -24);
  add(ACH.reply, "r6-notify-1", -20);
  add(ACH.logo, "r6-pop-3", -28);
  add(COACH.cut, "r6-whoosh-2", -26, 0.3);
  COACH.rows.forEach((_, i) => add(COACH.cut + 4 + i * 4, `r6-check-${(i % 2) + 1}`, -27, i * 0.2));
  add(CTA.cut, "r6-whoosh-3", -25, 0.3);
  add(CTA.start, "09-ding", -24, 0.5);
  add(CTA.start + 1, "14-buzz", -31);
  add(CTA.url, "r6-pop-2", -26);
  add(CTA.url + 10, "r6-marker-short-2", -29);
  add(CTA.pay, "r6-pop-1", -28);
  add(DURATION - 40, "r6-tap-2", -33);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Close up on a rugged invented smartwatch on a wrist, strap and knit sleeve cropped at the edges. The face shows one big ember ring for willowrig.co a little filled, an envelope in the middle, Goal: a few, and the coach line Your watch has a goal for today."],
    ["all-in", ALLIN.cut, "All in: the ring races past the goal and laps itself twice, turning from ember to red with a glow, envelopes pile up in the middle, Day one pill, coach line But you went all in. The whole list. Day one."],
    ["alert", ALERT.cut, "Coach alert: deep red face, huge Slow down, then Too fast. in red, a pace dial needle pinned in the red zone, one soft red pulse and one haptic ripple on each phrase."],
    ["filter", FILTER.cut, "The overlapped red ring; a spam filter shield drops in and the ring snaps empty while a SPAM stamp lands on the shield."],
    ["injured", INJURED.cut, "Decisive: an injury badge with crossed bandages, Injured, pops inside the empty red ring for willowrig.co; an invoice slides out stamped SPAM. Coach line And your main domain is injured. Invoices too."],
    ["plan", PLAN.cut, "Training plan: three concentric rings in mint, sky and violet light one by one with the sending domains in the legend, Small goal each."],
    ["days", PLAN.today, "Today, then Tomorrow: each ring fills a small step per few emails, Warming up."],
    ["rest", REST.cut, "Rest day: a calm indigo face, an empty resting ring with a sleeping moon, willowrig.co Resting."],
    ["closed", CLOSED.cut, "The three rings close one by one with sparks, a soft ripple and a Closed check in the legend; Ring closed. in each ring's colour."],
    ["achievement", ACH.cut, "Gold achievement face: an octagon medal with a reply envelope flips in, New achievement, First reply, and a reply from Daniel Okafor: Love this. Call Friday? The Mailinfra logo arrives in the corner."],
    ["coach", COACH.cut, "Your coach: the Mailinfra logo and a panel with the three sending domains Healthy and willowrig.co Resting; Mailinfra is your coach."],
    ["cta", CTA.cut, "Call to action on the watch face: Start free, mailinfra.co underlined in ember, You only pay once it's working. in serif, a breathing Tap to start button."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
