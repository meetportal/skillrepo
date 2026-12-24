import { ASK, BACK, BRAND, CHOSE, DOMAINS, DURATION, END, GOOD, HOME, INVOICE, LIMIT, OFFER, SETUP, STORM, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const turn = (at: number, i: number, db = -24) => add(at + 2, `r6-whoosh-${(i % 3) + 1}`, db, ((i % 5) - 2) * 0.3);
  add(0, "r6-room-1", -28);
  add(ASK.today, "r6-tap-1", -29);
  add(ASK.domain, "r6-marker-short-1", -30);
  add(ASK.setup + 6, "r6-tap-2", -29, 0.4);
  add(CHOSE.tick - 2, "r6-marker-short-2", -26);
  add(CHOSE.tick + 4, "r6-click-1", -24);
  turn(CHOSE.turn, 0);
  [0, 4, 8, 12].forEach((k, i) => add(STORM.fly + k * 3 + 20, `r6-tap-${(i % 3) + 1}`, -31, -0.5 + i * 0.25));
  add(STORM.spam - 20, "r6-riser-1", -26);
  add(STORM.spam, "r6-spam-1", -17);
  add(STORM.spam + 1, "r6-thud-2", -18, -1);
  turn(INVOICE.turn, 1);
  add(INVOICE.drop, "r6-whoosh-3", -27, 0.6);
  add(INVOICE.land, "r6-spam-2", -20, 0.3);
  [END.race, END.race + 8, END.race + 16].forEach((t, i) => turn(t, i + 2, -25));
  add(END.stamp, "r6-thud-1", -16, -0.8);
  add(END.stamp + 1, "r6-spam-1", -21, -0.6);
  add(END.pin, "r6-tap-3", -24, -0.6);
  add(BACK.tug, "r6-whoosh-1", -25, -0.8);
  [0, 1, 2, 3, 4].forEach((i) => add(BACK.riffle + i * 6 + 2, `r6-tap-${(i % 3) + 1}`, -28, 0.2 * i));
  add(BACK.strike, "r6-marker-2", -27);
  add(SETUP.tick - 2, "r6-marker-short-3", -26, 0.3);
  add(SETUP.tick + 4, "r6-check-1", -23);
  turn(SETUP.turn, 3);
  DOMAINS.boards.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.3));
  add(DOMAINS.cold, "r6-check-2", -27);
  turn(WARM.turn, 4);
  WARM.flags.forEach((t, i) => add(t, `r6-pop-${((i + 1) % 3) + 1}`, -28, 0.2 + i * 0.3));
  turn(LIMIT.turn, 5);
  add(LIMIT.sign, "r6-pop-1", -26, -0.3);
  LIMIT.pass.forEach((t, i) => add(t + 10, `r6-tap-${(i % 3) + 1}`, -28, i * 0.3));
  add(LIMIT.shut, "r6-click-2", -24);
  turn(HOME.turn, 6);
  add(HOME.lock, "r6-click-1", -25, -0.4);
  add(HOME.shield, "r6-check-1", -23, 0.3);
  turn(GOOD.turn, 7);
  add(GOOD.reply - 4, "r6-whoosh-2", -26, 0.9);
  add(GOOD.land, "r6-notify-1", -20);
  add(GOOD.land + 6, "r6-check-2", -24, 0.5);
  add(GOOD.stamp, "r6-thud-1", -19, 0.6);
  add(BRAND.card, "r6-whoosh-3", -24, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.limit, "r6-click-2", -26);
  add(OFFER.cut, "r6-thud-2", -20, 0.4);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-pop-2", -26, 0.4);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["the-choice", 0, "Close on the open game book on a walnut desk under a lamp: chapter one, The Campaign, a crossroads illustration with a storm road and a sunny road and a sack of willowrig.co envelopes; a pencil hovers over the choice Send it all today."],
    ["two-paths", ASK.move, "The camera slides down to the two choice buttons; Send it all today from willowrig.co lights red as it is read, then Set it up properly lights green."],
    ["chose-today", CHOSE.reach, "The pencil ticks Send it all today, the button floods red and the page turns."],
    ["storm-road", CHOSE.turn, "All of it, today: the envelopes fly off the cliff from the sack into a pit and a red SPAM sign slams down with a shake."],
    ["invoices", INVOICE.turn, "Page turn: The invoices too. An invoice flutters down into the spam pit and gets stamped SPAM."],
    ["the-end", END.race, "The pages race in red to the last page: THE END in red, the invoice pinned to it stamped SPAM, Bad ending."],
    ["go-back", BACK.tug, "The red bookmark ribbon tugs and the pages riffle back to the choice; the pencil strikes through the red choice."],
    ["chose-setup", SETUP.reach, "The pencil ticks Set it up properly, the button floods green and the page turns to the sunny road."],
    ["domains", SETUP.turn, "Separate domains: a signpost gets three boards, trywillowrig.com, getwillowrig.io and willowrig.email, each tagged cold email."],
    ["warm-up", WARM.turn, "A slow warm-up: an envelope hops up stepping stones past flags slow, steady, ready as the sun rises."],
    ["daily-limit", LIMIT.turn, "A daily limit: a gate with a sign a few a day lets three envelopes through, fills three dots and shuts while the rest wait."],
    ["kept-out", HOME.turn, "Kept out of it: the willowrig.co cottage gets its invoices in its own mailbox, a padlock on the gate and a green shield."],
    ["good-ending", GOOD.turn, "A little later: a letter crosses a sunny meadow, a reply from Daniel Okafor is pinned to the page, Sounds good. Send me a time., then a green GOOD ENDING stamp."],
    ["mailinfra", BRAND.card, "A Mailinfra card slides up over the page: three sending domains Healthy, warm-up on, daily limit set."],
    ["back-cover", OFFER.cut, "Cut to the book's green cloth back cover: Start free in gold foil, mailinfra.co underlined, Pay once it works., a gold crossroads emblem pointing to GOOD."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
