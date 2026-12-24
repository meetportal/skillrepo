import { BRAND, DAYS, DROP, DURATION, GRAB, HOOK, INTRO, INVOICE, LIFT, MAIN, OFFER, REPLY, RULE, SPLIT, WIN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(2, "r6-spam-2", -25, -0.6);
  HOOK.slips.forEach((t, i) => add(t + 10, `r6-thud-${(i % 2) + 1}`, -22, -0.5 + i * 0.3));
  add(INTRO.cut, "r6-whoosh-1", -26, 0.4);
  add(INTRO.press, "r6-click-1", -24);
  add(GRAB.cut, "r6-whoosh-2", -27, -0.3);
  add(GRAB.cut + 2, "r6-toggle-1", -29, -0.6);
  add(GRAB.down, "r6-riser-1", -30, -0.8);
  add(GRAB.close, "r6-click-2", -23, -0.8);
  add(GRAB.close + 4, "r6-thud-1", -22, -0.7);
  add(LIFT.rise, "r6-riser-1", -27, -0.4);
  [0, 1, 2].forEach((i) => add(LIFT.rise + 6 + i * 9, `r6-tap-${(i % 3) + 1}`, -31, -0.9 + i * 0.2));
  add(LIFT.move, "r6-toggle-1", -28, -0.3);
  add(LIFT.move + 36, "r6-tap-2", -28, -0.6);
  add(DROP.at, "r6-click-1", -24, -1);
  [2, 5, 8, 11, 14].forEach((d, i) => add(DROP.at + d + 12, `r6-thud-${(i % 2) + 1}`, -21 - i, -0.6 + i * 0.15));
  add(DROP.spam, "r6-spam-1", -16);
  add(DROP.spam + 1, "r6-thud-2", -18, -1);
  add(INVOICE.push, "r6-whoosh-3", -28, -0.2);
  add(INVOICE.name, "r6-tap-3", -27, 0.3);
  add(INVOICE.fall, "r6-whoosh-1", -26, -0.6);
  add(INVOICE.fall + 14, "r6-spam-2", -20, -0.4);
  add(INVOICE.fall + 14, "r6-thud-1", -19, -0.8);
  add(RULE.cut, "r6-whoosh-2", -26, 0.3);
  add(RULE.cut + 2, "r6-tap-1", -24);
  add(RULE.jaldi, "r6-pop-1", -27);
  add(RULE.nahi, "r6-spam-1", -24, -0.5);
  add(RULE.aaram, "r6-pop-2", -27, 0.3);
  add(RULE.ok, "r6-check-1", -24);
  add(SPLIT.cut, "r6-whoosh-3", -24, 0.6);
  SPLIT.lit.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  SPLIT.dips.forEach((t, i) => {
    add(t, "r6-toggle-1", -31, 0.2 + i * 0.3);
    add(t + 12, `r6-click-${(i % 2) + 1}`, -27, 0.3 + i * 0.25);
  });
  DAYS.go.forEach((t, i) => {
    add(t, "r6-whoosh-1", -31, 0.4 + i * 0.2);
    add(t + 19, `r6-click-${(i % 2) + 1}`, -27, 0.4);
    add(t + 32, `r6-pop-${(i % 3) + 1}`, -25, 0.2 + i * 0.3);
  });
  add(MAIN.pan, "r6-whoosh-2", -26, -0.2);
  add(MAIN.sign, "r6-tap-2", -25);
  add(MAIN.lock, "r6-click-1", -22, -0.6);
  add(MAIN.lock + 6, "r6-check-2", -25);
  add(WIN.cut, "r6-whoosh-3", -26, 0.2);
  add(WIN.down, "r6-toggle-1", -29, 0.5);
  add(WIN.grab, "r6-click-2", -22, 0.5);
  add(WIN.carry, "r6-whoosh-1", -29, 0.6);
  add(WIN.carry + 19, "r6-click-1", -26, 0.6);
  add(REPLY.follow, "r6-whoosh-2", -27, 0.4);
  add(REPLY.flap, "r6-thud-1", -20, 0.5);
  add(REPLY.rise, "r6-notify-1", -20);
  add(REPLY.tick, "r6-check-2", -23, 0.5);
  add(BRAND.cut, "r6-whoosh-3", -25, 0.4);
  add(BRAND.tag + 10, "r6-tap-1", -27, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.cut, "r6-whoosh-1", -24, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["overloaded", 0, "Close on a purple arcade claw machine: the big claw dangles over a red SPAM chute stuffed with dizzy email plushies, two slip out and drop in, the green INBOX chute just out of reach."],
    ["the-machine", INTRO.cut, "Hard cut to the machine front: neon marquee INBOX ka inaam, the glass full of plushies, the LED strip lights PAKDO! as the grab button is pressed."],
    ["whole-list", GRAB.cut, "Glass close: every plush reads willowrig.co; the heavy claw slides over the heap, drops wide open and clamps the whole tower at once, the invoice plush among them."],
    ["pakda", LIFT.rise, "The overloaded claw strains up, the cable trembles, then it swings toward the chutes with the plushies bulging out."],
    ["spam", DROP.at, "Over the SPAM chute the prongs give way and every plush tumbles in; the SPAM chute glows red."],
    ["invoice", INVOICE.push, "Push in: the yellow invoice plush hangs alone from one prong, swings, and drops into SPAM last."],
    ["rule", RULE.cut, "A machine rule card slaps onto the glass: Jaldi with three red arrows goes to SPAM, Aaram se with one green arrow goes to INBOX."],
    ["three-claws", SPLIT.cut, "Hard cut: three small claws on three rails, each plate lighting its sending domain; one by one each dips and lifts a single plush."],
    ["roz-thoda", DAYS.go[0], "One claw a day carries its plush over the SPAM chute and drops it into INBOX; the LED strip steps Mon, Tue, Wed with pips."],
    ["main-domain", MAIN.pan, "Pan to a spotlit display case beside the machine: the crowned willowrig.co plush on a cushion, a Haath mat lagao sign lands and the padlock shuts."],
    ["pakda-reply", WIN.cut, "Back in the glass: the trywillowrig.com claw lowers onto the green Reply plush, grips it firmly and carries it to INBOX."],
    ["reply", REPLY.follow, "Follow it down to the prize door: the flap opens, the Reply plush pops out and a reply card rises, Arjun Mehta, Bilkul! Demo kab dikhaoge?"],
    ["mailinfra", BRAND.cut, "A Mailinfra claw settings tag swings onto the glass: three sending domains Healthy, warm-up on, daily limit."],
    ["offer", OFFER.cut, "Tilt up to the neon marquee: Free mein start karo, mailinfra.co underlined, Paise tab, jab kaam kare."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
