import { BRAND, DURATION, FUTURE, HOOK, INVOICE, LANTERNS, OFFER, PAST, PRESENT, REPLY, SAFE, STAR, TOWER } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.tap, "r6-tap-1", -29, -0.4);
  HOOK.deal.forEach((t, i) => {
    add(t, `r6-whoosh-${(i % 3) + 1}`, -26, i * 0.3);
    add(t + 16, `r6-tap-${(i % 3) + 1}`, -27, i * 0.3);
  });
  add(PAST.flip, "r6-whoosh-2", -24, 0.5);
  add(PAST.flip + 14, "r6-thud-1", -24, 0.8);
  [0, 2, 4, 6, 8, 10].forEach((k, i) => add(TOWER.stream + k * 5 + 28, `r6-tap-${(i % 3) + 1}`, -32, -0.6 + i * 0.2));
  add(TOWER.plaque, "r6-pop-1", -27, -0.5);
  add(TOWER.strike - 20, "r6-riser-1", -24);
  add(TOWER.strike, "r6-spam-1", -16);
  add(TOWER.strike + 1, "r6-thud-2", -17, -1);
  add(TOWER.spam, "r6-spam-2", -20, 0.4);
  add(INVOICE.drop, "r6-whoosh-3", -27, 0.6);
  add(INVOICE.land, "r6-thud-1", -20, -0.6);
  add(PRESENT.move, "r6-whoosh-1", -26, -0.4);
  add(PRESENT.flip, "r6-whoosh-2", -24, 0.2);
  add(PRESENT.flip + 14, "r6-thud-1", -24, 0.5);
  add(PRESENT.sign, "r6-spam-2", -26, -0.8);
  add(FUTURE.cut, "r6-whoosh-3", -25, -0.6);
  add(FUTURE.tap, "r6-tap-2", -27);
  add(FUTURE.hm, "r6-riser-1", -30, 0.5);
  add(FUTURE.pan, "r6-whoosh-1", -27, 0.4);
  LANTERNS.drop.forEach((t, i) => add(t, `r6-tap-${(i % 3) + 1}`, -25, i * 0.3));
  LANTERNS.drop.forEach((t, i) => add(t + 6, `r6-pop-${(i % 3) + 1}`, -28, i * 0.25));
  LANTERNS.warm.forEach((t, i) => add(t + 6, `r6-toggle-1`, -30, -0.5 + i * 0.3));
  [0, 1, 2].forEach((row) => [0, 1, 2].forEach((n) => add(LANTERNS.few + row * 4 + n * 9 + 4, `r6-pop-${((row + n) % 3) + 1}`, -32, -0.4 + row * 0.3 + n * 0.15)));
  add(SAFE.cut, "r6-whoosh-2", -25, -0.3);
  add(SAFE.glow, "r6-pop-3", -27, -0.6);
  add(SAFE.lid - 12, "r6-whoosh-3", -24, -0.8);
  add(SAFE.lid, "r6-thud-2", -19, -1);
  add(SAFE.lock, "r6-click-1", -24);
  add(SAFE.seal, "r6-thud-1", -21, 0.4);
  add(SAFE.seal + 2, "r6-check-1", -24);
  add(STAR.cut, "r6-whoosh-1", -25, 0.6);
  add(STAR.flip, "r6-whoosh-2", -23, 0.8);
  add(STAR.flip + 14, "r6-check-2", -22, 0.5);
  add(REPLY.rise - 6, "r6-whoosh-3", -25, 0.9);
  add(REPLY.land, "r6-notify-1", -20);
  add(REPLY.seal, "r6-thud-1", -22, 0.8);
  add(BRAND.cut, "r6-whoosh-1", -24, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.limit, "r6-click-2", -25);
  add(OFFER.cut, "r6-whoosh-2", -23, 0.6);
  add(OFFER.open + 12, "r6-thud-1", -22, 0.3);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(DURATION - 30, "r6-click-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["the-letter", 0, "Close on the cold email printed on parchment on a purple velvet tarot table, stamped NO REPLIES in red; the reader's silhouette hand holds the deck above it while candles flicker."],
    ["three-cards", HOOK.pull, "The camera pulls back to the whole table as three oversized cards are dealt face down from the hand in a row above the letter."],
    ["the-tower", PAST.move, "Glide to the left card; the hand turns it over: THE TOWER, a gold-foil tower wrapped in a willowrig.co ribbon under a night sky."],
    ["everything-in", TOWER.push, "Push into the art: letters stream in from both sides into the tower's windows."],
    ["lightning", TOWER.strike, "Lightning strikes the crown, the frame flashes and shakes, the crown breaks off and every letter falls into a red pit marked SPAM."],
    ["invoice", INVOICE.move, "An invoice flutters out of the burning tower and lands in the SPAM pit with a red glow."],
    ["the-hermit", PRESENT.move, "Glide to the middle card; the hand turns it: THE HERMIT, a lone envelope in a hooded robe with a lantern inside a folder labelled SPAM, tag willowrig.co."],
    ["the-future", FUTURE.cut, "Hard cut to the right card still face down; the hand taps it and hovers, the eye on the card back starts to glow and the crystal ball lights."],
    ["new-domains", FUTURE.pan, "Pan down the cloth; three brass lanterns are set down, each with a parchment tag for a sending domain and the words cold email only."],
    ["warm-up", LANTERNS.warm[0], "The lanterns light slowly one by one; small letters drift up from each and three envelope pips fill on every tag, a few a day."],
    ["kept-safe", SAFE.cut, "Cut to the Tower card; its willowrig.co ribbon glows, the hand lowers a carved wooden case lid over it, the lock drops and a green wax seal says safe."],
    ["the-star", STAR.cut, "Cut to the right card; the hand turns it: THE STAR, a great gold star over water and three lit lanterns named for the sending domains, a letter rising toward us."],
    ["reply", REPLY.rise, "The letter flies out of the card and lands as a parchment reply from Nora Lind, Perfect timing. Let's talk., sealed with a green wax tick."],
    ["mailinfra", BRAND.cut, "Pan right: a Mailinfra reading slip slides onto the velvet with three sending domains Healthy, warm-up on and a daily limit set."],
    ["offer", OFFER.cut, "Back on the Star card, its banner unfurls at hero size: Start free, mailinfra.co underlined in gold, You only pay once it's working."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
