import { BRAND, DURATION, ELDER, FALL, HERD, HOOK, INVOICE, MAIN, MISTAKE, OFFER, SEND, THERE, WATCH, WATER, YOUNG } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -26);
  add(HOOK.blink, "r6-tap-1", -30, -0.8);
  add(YOUNG.cut, "r6-whoosh-1", -25, -0.6);
  add(YOUNG.label, "r6-click-1", -27);
  [0, 1, 2].forEach((i) => add(YOUNG.eager + i * 20, `r6-tap-${i + 1}`, -29, 0.3 * i));
  add(SEND.cut, "r6-whoosh-2", -23);
  add(SEND.stream, "r6-send-1", -23, 0.2);
  add(SEND.whole, "r6-send-2", -23, 0.5);
  add(SEND.burst, "r6-whoosh-3", -21, 0.8);
  add(SEND.burst + 2, "r6-send-1", -22, 0.9);
  add(MISTAKE.cut, "r6-click-2", -26, -0.8);
  add(MISTAKE.focus, "r6-toggle-1", -24, -0.6);
  add(WATCH.cut, "r6-whoosh-1", -26, -0.9);
  add(WATCH.label, "r6-click-1", -27, -0.3);
  add(WATCH.turn, "r6-tap-3", -27, -0.6);
  add(THERE.cut, "r6-whoosh-2", -25, -0.5);
  add(THERE.lock, "r6-toggle-1", -25, -0.9);
  add(THERE.leap - 14, "r6-riser-1", -24);
  add(THERE.leap, "r6-whoosh-3", -21, -0.7);
  add(FALL.hit, "r6-thud-2", -16, -0.8);
  add(FALL.hit + 1, "r6-spam-1", -18, -0.4);
  add(FALL.drift, "r6-whoosh-1", -25, -1);
  add(FALL.drop, "r6-thud-1", -22, -0.6);
  add(INVOICE.cut, "r6-whoosh-2", -24, 0.3);
  add(INVOICE.cut + 10, "r6-tap-2", -28);
  add(INVOICE.claw, "r6-whoosh-3", -22, 0.6);
  add(INVOICE.stamp, "r6-thud-1", -17);
  add(INVOICE.stamp + 1, "r6-spam-2", -19);
  add(ELDER.cut, "r6-whoosh-1", -26, 0.2);
  add(ELDER.label, "r6-click-2", -27);
  add(HERD.cut, "r6-whoosh-2", -26, 0.4);
  HERD.tags.forEach((t, i) => add(t, `r6-pop-${i + 1}`, -25, i * 0.3));
  HERD.days.forEach((t, i) => add(t, "r6-check-1", -25, i * 0.4));
  add(MAIN.cut, "r6-whoosh-3", -26, 0.2);
  add(MAIN.label, "r6-click-1", -27, 0.3);
  add(MAIN.guard, "r6-tap-1", -28, 0.2);
  add(MAIN.guard + 30, "r6-check-2", -24);
  add(WATER.cut, "r6-whoosh-1", -25, 0.5);
  add(WATER.label, "r6-click-2", -27, 0.4);
  add(WATER.bird, "r6-whoosh-3", -24, 0.9);
  add(WATER.reply, "r6-msg-sent-1", -21);
  add(WATER.reply + 2, "r6-notify-1", -21);
  add(WATER.tick, "r6-pop-3", -24, 0.6);
  add(BRAND.cut, "r6-whoosh-2", -24, 0.6);
  BRAND.rows.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24, 0.4);
  add(BRAND.main, "r6-check-1", -24, 0.9);
  add(OFFER.cut, "r6-whoosh-3", -23, 0.4);
  add(OFFER.start, "r6-pop-1", -23, 0.2);
  add(OFFER.url, "r6-pop-2", -22, 0.5);
  add(OFFER.pay, "r6-pop-3", -23, 0.7);
  add(DURATION - 40, "r6-tap-2", -30, 0.3);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Dawn on a painted savannah, huge low sun, a herd of envelope creatures on the ridge; in the foreground grass the Spam Filter's lens eyes glow red. Title: The open inbox."],
    ["young", YOUNG.cut, "Long lens on the young domain, willowrig.co, an envelope creature with a red seal and a tall stack of letters and an invoice strapped on its back; it prances, eager."],
    ["send", SEND.cut, "The young domain sprints ahead alone past the grazing elders; letters stream off its back, then the whole list bursts into the sky at once."],
    ["mistake", MISTAKE.cut, "Extreme close-up of the Spam Filter's face in the grass; the lens apertures snap into focus."],
    ["watch", WATCH.cut, "The sleek big cat stalks through the grass, the young domain small on the horizon trailing letters. Lower third: Spam filter, always watching."],
    ["there", THERE.cut, "The cat crouches, eyes locked, haunches wiggle, and it launches on the last word."],
    ["fall", FALL.cut, "Slow motion: the cat lands on the young domain, which tumbles; every letter it carried scatters and falls into the grass, the yellow invoice among them."],
    ["invoice", INVOICE.cut, "The invoice to Priya Nair from willowrig.co drops into the tall grass; three red claw marks and a solid red SPAM stamp."],
    ["elders", ELDER.cut, "Long lens on an elder with long curved horns walking slowly. Lower third: The elders, they know better."],
    ["herd", HERD.cut, "Three small groups travel at different depths, tagged trywillowrig.com, getwillowrig.io, willowrig.email; the filter lies calm with green eyes; a time-lapse of three days, the groups a little further each day."],
    ["main", MAIN.cut, "willowrig.co rests in the shade of a big acacia with its invoice safe; two elders walk in and stand guard."],
    ["water", WATER.cut, "The herd reaches the water hole and drinks. Lower third: The water hole, also called the inbox. A kestrel flies in carrying a card."],
    ["reply", WATER.reply, "The card lands as Priya Nair's reply: Spotted this. Let's talk? with a green Replied pill; the kestrel perches on a reed."],
    ["mailinfra", BRAND.cut, "The Mailinfra field notes card: three sending domains Healthy, Warm-up on, willowrig.co Resting, safe."],
    ["offer", OFFER.cut, "Dusk at the water hole, the whole herd together, the filter asleep in the grass. End title: Start free, mailinfra.co, Pay once it works."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
