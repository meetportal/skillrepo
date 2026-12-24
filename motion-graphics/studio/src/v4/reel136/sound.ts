import { ART, BINDER, BRAND, BURN, COMMON, DECK, DRAW, DURATION, HOOK, LEVEL, OFFER, PLAY, SPAM, SPAMMING } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.pull, "r6-whoosh-1", -26, -0.5);
  add(PLAY.lift, "r6-whoosh-2", -27, 0.4);
  add(PLAY.slam, "r6-thud-1", -19);
  add(PLAY.main, "r6-pop-1", -27);
  add(ART.push, "r6-whoosh-3", -26, -0.3);
  add(ART.gem, "r6-check-1", -28, 0.8);
  add(ART.invoice, "r6-pop-2", -26);
  add(ART.contract, "r6-pop-3", -26, 0.3);
  add(SPAMMING.pull, "r6-whoosh-1", -27, 0.3);
  SPAMMING.slams.forEach((t, i) => {
    add(t, `r6-thud-${(i % 2) + 1}`, -21 + i * 0.6, -0.2 + i * 0.15);
    add(t + 2, `r6-send-${(i % 2) + 1}`, -27, i * 0.2);
  });
  add(BURN.start - 16, "r6-riser-1", -24);
  add(BURN.peak, "r6-spam-2", -22, -1);
  add(SPAM.stamp, "r6-spam-1", -16);
  add(SPAM.stamp + 1, "r6-thud-2", -17, -1);
  [0, 1, 2, 3, 4, 5].forEach((k) => add(SPAM.touch + Math.round((k * (SPAM.touchEnd - SPAM.touch)) / 6), `r6-tap-${(k % 3) + 1}`, -29, -0.8 + k * 0.1));
  add(DECK.cut, "r6-whoosh-2", -25, 0.5);
  DECK.deal.forEach((t, i) => {
    add(t, `r6-whoosh-${(i % 3) + 1}`, -27, 0.3 + i * 0.3);
    add(t + 16, `r6-tap-${(i % 3) + 1}`, -26, i * 0.3);
  });
  COMMON.flip.forEach((t, i) => add(t + 8, `r6-click-${(i % 2) + 1}`, -26, i * 0.3));
  add(COMMON.cold, "r6-pop-1", -28, 0.2);
  add(COMMON.tag, "r6-check-2", -27);
  add(COMMON.spare, "r6-tap-2", -28, 0.5);
  [0, 1, 2].forEach((i) => [0, 1, 2].forEach((j) => add(LEVEL.stars + i * 5 + j * 24, "r6-check-1", -30, -0.6 + j * 0.4 + i * 0.15)));
  [0, 1, 2].forEach((n) => add(LEVEL.few + n * 12, `r6-pop-${(n % 3) + 1}`, -31, n * 0.3));
  add(BINDER.cut, "r6-whoosh-3", -26, -0.2);
  add(BINDER.slide, "r6-whoosh-1", -25, 0.4);
  add(BINDER.land, "r6-thud-1", -22, 0.6);
  add(BINDER.safe, "r6-check-2", -23);
  add(DRAW.cut, "r6-whoosh-2", -26, -0.4);
  add(DRAW.draw, "r6-whoosh-3", -25, 0.6);
  add(DRAW.flip + 8, "r6-click-1", -24, 0.4);
  add(DRAW.holo, "r6-notify-1", -20);
  add(BRAND.cut, "r6-whoosh-1", -24, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.safe, "r6-click-2", -26);
  add(OFFER.cut, "r6-whoosh-2", -23, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(DURATION - 30, "r6-click-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["the-rare-card", 0, "Close on a gold-foil rare card, willowrig.co, lying on a navy play mat; holo shine sweeps it and its corner already smoulders."],
    ["one-card", HOOK.pull, "Pull back to the mat: the deck box sits closed with the rest of the deck; the rare card lifts and is slammed into the play zone, its Main domain line lighting up."],
    ["rarest", ART.push, "Push into the art: the rarity gem flashes, then the Invoice and Contract sheets behind the gold envelope light up as they are named."],
    ["over-and-over", SPAMMING.pull, "Pull back: the card is played again and again, faster each time; every play throws envelopes across the mat while scratches pile up and the holo fades."],
    ["burned", BURN.start, "The card burns in from the edges with a glowing rim, embers and smoke, and turns grey; char holes eat the invoice art."],
    ["spam", SPAM.stamp, "A solid red SPAM stamp slams across the grey card, the frame shakes and every envelope on the mat turns red in turn."],
    ["build-a-deck", DECK.cut, "Hard cut to a clean part of the mat: the deck box opens and three cards are dealt face down into a column."],
    ["commons", COMMON.flip[0], "The cards turn over: trywillowrig.com, getwillowrig.io, willowrig.email, each a common card; their cold email meters light up, the grey gems glint and spare copies slide out behind them."],
    ["level-up", LEVEL.push, "Stars fill one by one on each card and three envelope pips per meter fill: a few a day."],
    ["binder", BINDER.cut, "Cut to an open binder of sleeved cards: the pristine rare card slides into an empty sleeve and a green Kept safe tab snaps on."],
    ["draw", DRAW.cut, "Cut to the deck pile; the top card is drawn and lifted toward us."],
    ["reply", DRAW.flip, "It turns over into a full holo Reply card from Daniel Okafor: This is great. Call Friday?"],
    ["mailinfra", BRAND.cut, "Pan right: a Mailinfra deck list slides onto the mat with three sending domains Healthy, warm-up on, a daily limit set and willowrig.co in the binder."],
    ["offer", OFFER.cut, "Cut to the deck box at hero size, the reply and two commons fanned in front: Start free, mailinfra.co underlined in gold, You only pay once it's working."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
