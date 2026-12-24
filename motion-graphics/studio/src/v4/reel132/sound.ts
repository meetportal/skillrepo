import { ALARM, BRAND, CAR, DURATION, HOOK, IN, INVOICE, KNOWN, OFFER, PLAN_A, PLAN_B, REPLY, ROUTE, USED } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.circle, "r6-marker-1", -28);
  add(HOOK.job, "r6-marker-short-1", -29);
  add(HOOK.inbox, "r6-marker-short-2", -29, 0.3);
  add(HOOK.guard - 8, "r6-whoosh-3", -26, 0.4);
  add(HOOK.guard, "r6-tap-1", -24);
  add(HOOK.filter, "r6-marker-short-3", -29);
  add(PLAN_A.cut - 3, "r6-whoosh-1", -23);
  add(PLAN_A.cut, "r6-thud-1", -22, 0.6);
  PLAN_A.lines.forEach((t, i) => add(t, `r6-marker-short-${(i % 3) + 1}`, -30, i * 0.2));
  [0, 1, 2, 3, 4].forEach((k) => add(PLAN_A.arrows + k * 7 + 2, `r6-marker-short-${(k % 3) + 1}`, -31, -0.3 + k * 0.15));
  add(PLAN_A.rush - 2, "r6-whoosh-2", -21);
  [0, 4, 8, 12, 16, 20].forEach((d, i) => add(PLAN_A.rush + 20 + d, `r6-tap-${(i % 3) + 1}`, -30, -0.5 + (i % 4) * 0.3));
  add(PLAN_A.main, "r6-pop-1", -26);
  add(ALARM.at, "r6-spam-1", -16);
  add(ALARM.at, "r6-thud-2", -17, -1);
  add(ALARM.at + 9, "r6-spam-2", -22, 0.5);
  add(ALARM.retreat, "r6-whoosh-1", -26, -0.5);
  add(KNOWN.cut - 2, "r6-whoosh-3", -24);
  add(KNOWN.land, "r6-tap-2", -25);
  add(KNOWN.circle, "r6-marker-1", -27, 0.3);
  add(KNOWN.stamp, "r6-thud-1", -19);
  add(INVOICE.slide, "r6-whoosh-2", -26, 0.6);
  add(INVOICE.zap, "r6-spam-2", -18);
  add(INVOICE.zap + 2, "r6-thud-2", -22, 0.6);
  add(INVOICE.stamp, "r6-thud-1", -19, -0.4);
  add(INVOICE.stamp + 7, "r6-marker-short-1", -28);
  add(PLAN_B.cut - 3, "r6-whoosh-1", -23, 0.4);
  add(PLAN_B.cut, "r6-thud-1", -22, 0.9);
  PLAN_B.lines.forEach((t, i) => add(t, `r6-marker-short-${(i % 3) + 1}`, -30, 0.2 + i * 0.15));
  PLAN_B.deal.forEach((t, i) => {
    add(t - 8, `r6-whoosh-${(i % 3) + 1}`, -27, i * 0.3);
    add(t - 1, `r6-tap-${(i % 3) + 1}`, -25, i * 0.3);
  });
  PLAN_B.names.forEach((t, i) => {
    add(t, `r6-marker-short-${(i % 3) + 1}`, -29, i * 0.25);
    add(t + 8, `r6-pop-${(i % 3) + 1}`, -27, i * 0.3);
  });
  add(ROUTE.draw, "r6-marker-3", -27);
  ROUTE.go.forEach((t, i) => {
    add(t + 4, `r6-tap-${(i % 3) + 1}`, -29, i * 0.3);
    add(t + ROUTE.travel, `r6-click-${(i % 2) + 1}`, -27, i * 0.3);
  });
  add(ROUTE.tally, "r6-marker-short-3", -29);
  ROUTE.days.forEach((d, i) => add(d, `r6-pop-${(i % 3) + 1}`, -28, 0.2 + i * 0.2));
  add(USED.cut - 2, "r6-whoosh-2", -26);
  add(USED.calm, "r6-check-1", -23);
  add(USED.visor, "r6-toggle-1", -25);
  add(USED.tick, "r6-marker-short-1", -28, 0.5);
  add(CAR.cut - 2, "r6-whoosh-3", -26, -0.3);
  add(CAR.cut + 2, "r6-tap-3", -27);
  CAR.note.forEach((t, i) => add(t - 4, `r6-marker-short-${(i % 3) + 1}`, -31, i * 0.2));
  add(CAR.tick, "r6-check-2", -23);
  add(IN.cut - 24, "r6-riser-1", -24);
  add(IN.open, "r6-thud-2", -19, -2);
  add(IN.open + 10, "r6-whoosh-1", -25, -0.6);
  add(IN.enter, "r6-whoosh-2", -26, 0.5);
  add(REPLY.at, "r6-notify-1", -20);
  add(REPLY.stamp, "r6-thud-1", -21, 0.8);
  add(REPLY.stamp + 1, "r6-check-1", -23);
  add(BRAND.cut - 2, "r6-whoosh-3", -24, 0.4);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.limit, "r6-click-1", -25);
  add(OFFER.cut, "r6-whoosh-1", -23, 0.6);
  add(OFFER.cut + 9, "r6-thud-1", -21, 0.4);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -29);
  add(DURATION - 30, "r6-click-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["the-job", 0, "Close on the blueprint under the hanging lamp: the INBOX vault circled in red marker, the job written above it, red lasers in the corridor; the camera widens and the guard polaroid, spam filter, slaps down at the guard post."],
    ["plan-a-card", PLAN_A.cut, "Hard cut close on the Plan A index card, the plan written in red and ink as it lands."],
    ["plan-a-rush", PLAN_A.wide, "Wide on the plan: a crowd of gold willowrig.co chips on the street, red arrows to the front door, then all of them rush in at once; a tag reads all willowrig.co."],
    ["alarms", ALARM.at, "The lasers flare, every alarm lamp on the plan turns red, the table shakes and the chips are knocked back out to the street."],
    ["known-face", KNOWN.cut, "Close on the guard polaroid; the willowrig.co mugshot slides in, is circled in red and stamped BLOCKED."],
    ["invoice", INVOICE.cut, "An invoice slip slides through the front door into the lasers, is zapped back, stamped SPAM and crossed out."],
    ["plan-b-card", PLAN_B.cut, "Hard cut to a large Plan B card in green: new faces, one at a time, a few a day, every day, main in the car."],
    ["new-faces", PLAN_B.move, "Three large crew polaroids are dealt in a fan across the table; a tape label with a coloured chip and each sending domain lands under them."],
    ["one-at-a-time", ROUTE.cut, "Wide on the plan: a green dashed route from the street to the vault; the three chips go in one by one and wait at the vault door; a tally marks a few a day, every day."],
    ["guard-used", USED.cut, "The lasers turn green and the guard's visor goes green, with a green tick on his polaroid."],
    ["getaway-car", CAR.cut, "The getaway car on the street with the gold willowrig.co chip in the back seat; a sticky note says main domain stays in the car."],
    ["vault-open", IN.cut, "The vault door swings open in a gold glow and the three chips slip inside."],
    ["reply", REPLY.at, "A reply card from Priya Nair slides out of the vault, Count me in. Call tomorrow?, stamped SECURED."],
    ["mailinfra", BRAND.cut, "The Mailinfra job sheet slides onto the table: three sending domains Healthy, warm-up on, daily limit set."],
    ["offer", OFFER.cut, "The final plan card slaps down: Start free, mailinfra.co underlined in red, You only pay once it's working."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
