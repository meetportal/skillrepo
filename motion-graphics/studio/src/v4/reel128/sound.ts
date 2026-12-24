import { BRAND, CATCH, DURATION, HOOK, LIST, NAME, OFFER, ORDER, OUT, REST, REVIEW, RUNS, SHOT, SIX } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.bounce, "r6-tap-1", -30, -0.6);
  add(HOOK.hit, "r6-thud-2", -18, 0.8);
  add(HOOK.hit + 1, "r6-whoosh-1", -22, 0.6);
  for (let i = 0; i < LIST.count; i++) {
    const at = LIST.first + i * LIST.every + 3;
    add(at, `r6-tap-${(i % 3) + 1}`, -26, -0.5 + (i % 4) * 0.3);
    if (i % 3 === 0) add(at + 1, `r6-whoosh-${(i % 3) + 1}`, -26, 0.4);
  }
  add(CATCH.leap, "r6-whoosh-2", -23, -0.4);
  add(CATCH.take, "r6-thud-1", -17);
  add(CATCH.take + 1, "r6-spam-1", -19);
  add(NAME.plate - 4, "r6-whoosh-3", -24);
  add(NAME.plate + 4, "r6-click-1", -26);
  add(REVIEW.cut - 10, "r6-whoosh-1", -21, -0.6);
  add(REVIEW.cut + 6, "r6-riser-1", -26);
  add(REVIEW.domain, "r6-pop-1", -24);
  add(REVIEW.same, "r6-click-2", -26, 0.3);
  add(REVIEW.invoice, "r6-whoosh-3", -24, 0.5);
  add(REVIEW.invoiceRow, "r6-click-1", -26, -0.3);
  add(REVIEW.invoiceRow + 9, "r6-spam-2", -21);
  for (let k = REVIEW.pending; k < OUT.at - 2; k += 6) add(k, "r6-key-1", -31, (k / 6) % 2 ? 0.5 : 0);
  add(OUT.at, "r6-thud-2", -16, -0.8);
  add(OUT.at + 1, "r6-spam-1", -18, -0.5);
  add(ORDER.cut - 10, "r6-whoosh-2", -21, 0.4);
  ORDER.rows.forEach((r, i) => add(r - 2, `r6-pop-${i + 1}`, -25, i * 0.3));
  ORDER.own.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.3));
  add(ORDER.bench, "r6-click-2", -26, -0.5);
  RUNS.runs.forEach((r, i) => {
    add(r, "r6-tap-2", -27, i * 0.3);
    add(r + RUNS.len - 2, "r6-check-1", -25, i * 0.4);
  });
  RUNS.days.forEach((d, i) => add(d, `r6-pop-${(i % 3) + 1}`, -26, 0.2 + i * 0.3));
  add(RUNS.safe, "r6-check-2", -23);
  add(REST.sign - 6, "r6-thud-1", -25, 0.6);
  add(REST.safe, "r6-check-1", -22, 0.5);
  add(SHOT.lift, "r6-riser-1", -26);
  add(SHOT.hit, "r6-thud-2", -16, 1);
  add(SHOT.hit + 1, "r6-whoosh-1", -21, 0.8);
  add(SIX.land, "r6-thud-1", -19, 0.8);
  add(SIX.land + 1, "r6-notify-1", -22);
  add(SIX.reply, "r6-notify-2", -20);
  add(BRAND.cut, "r6-whoosh-2", -24, 0.4);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.limit, "r6-check-2", -24, 0.6);
  add(OFFER.cut, "r6-whoosh-3", -23, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.start, "r6-pop-2", -24, 0.3);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.pay, "r6-click-1", -25);
  add(OFFER.kare, "r6-check-1", -23, 0.5);
  add(DURATION - 30, "r6-click-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Batter cam: the willowrig.co batter in full backlift, ball incoming, score strip and name plate; he slogs on sixer."],
    ["whole-list", LIST.cut, "High camera: the same batter slogs ball after ball toward the SPAM stand, the over strip overflows with dots."],
    ["catch", CATCH.cut, "At the rope in front of SPAM boards the Spam Filter fielder leaps and takes the catch; CATCH slab."],
    ["fielder-name", NAME.cut, "Close on the fielder over a heap of caught balls and an invoice; lower third SPAM FILTER."],
    ["third-umpire", REVIEW.cut, "Replay stinger to the third umpire screen: slow-mo catch, loupe on the bat reading willowrig.co, Domain and Invoice rows both willowrig.co, decision pending."],
    ["out", OUT.at, "Giant red OUT; the screen shows the batter walking off with the invoice in hand."],
    ["batting-order", ORDER.cut, "Stinger to the new batting order: three openers with the sending domains, each tagged apna domain, willowrig.co tagged pavilion."],
    ["singles", RUNS.cut, "High camera: two openers run singles, green run dots, day chips with a few dots each, safe pace tag."],
    ["pavilion", REST.cut, "Pavilion balcony: the willowrig.co batter sits with chai, bat resting, SAFE tag."],
    ["shot", SHOT.cut, "Batter cam: the trywillowrig.com opener lofts the ball."],
    ["inbox-six", SIX.cut, "High camera: the ball sails over the rope into the INBOX stand, the crowd erupts, a reply from Priya Nair lands."],
    ["mailinfra", BRAND.cut, "The Mailinfra team sheet: three domains Healthy, warm-up on, daily limit set."],
    ["offer", OFFER.cut, "Stadium screen under floodlights: Free mein start karo, mailinfra.co, Paise tab, jab kaam kare."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
