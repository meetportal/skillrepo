import { DURATION, EFFECT, FIX, HOOK, INGR, MAKER, OFFER, SERVE, SWAP, TURN, WARN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(HOOK.push, "r6-whoosh-1", -27);
  add(HOOK.healthy + 2, "r6-pop-1", -26);
  add(HOOK.subject + 2, "r6-pop-2", -27, 0.3);
  add(HOOK.copy + 2, "r6-pop-3", -27, 0.6);
  add(TURN.at, "06-sheet", -22);
  add(TURN.at + 6, "r6-whoosh-2", -27, -0.3);
  add(INGR.from + 14, "r6-marker-short-1", -28);
  add(INGR.main + 2, "r6-click-1", -26);
  add(INGR.to + 26, "r6-marker-short-2", -28);
  for (let i = 0; i < 8; i++) add(INGR.list + i * 4, `r6-tap-${(i % 3) + 1}`, -32 + i * 0.4, -0.4 + i * 0.12);
  add(INGR.today, "r6-marker-short-3", -28, -0.3);
  add(WARN.pan, "r6-whoosh-3", -26);
  add(WARN.stamp - 16, "r6-riser-1", -26);
  add(WARN.stamp + 1, "06-stamp", -18);
  add(WARN.stamp + 2, "r6-spam-1", -19);
  WARN.bars.forEach((t, i) => add(t + 2, i === 1 ? "r6-thud-2" : "r6-thud-1", -21, -0.3 * i));
  add(SWAP.pan, "14-whoosh", -23);
  add(SWAP.turn, "06-sheet", -23, 0.4);
  FIX.domains.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -25, i * 0.35));
  add(FIX.warm, "r6-toggle-1", -27);
  add(SERVE.pan, "r6-whoosh-1", -28, 0.3);
  add(SERVE.dots + 4, "r6-tap-1", -29);
  add(SERVE.dots + 12, "r6-tap-2", -29, 0.3);
  add(SERVE.dotsEnd - 2, "r6-tap-3", -29, 0.6);
  add(SERVE.strike, "r6-marker-short-1", -27, -0.4);
  add(SERVE.not + 2, "r6-check-1", -24);
  add(EFFECT.pan, "r6-whoosh-2", -27, 0.4);
  add(EFFECT.word + 2, "10-chime", -22);
  EFFECT.slips.forEach((t, i) => add(t + 3, `r6-notify-${(i % 2) + 1}`, -21 - i * 2, i * 0.4));
  add(MAKER.pan, "06-flip", -22);
  add(MAKER.logo + 4, "r6-pop-2", -26);
  MAKER.pills.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -26, 0.2 + i * 0.3));
  add(OFFER.free, "r6-pop-3", -24);
  add(OFFER.url + 2, "r6-pop-1", -25, 0.4);
  add(OFFER.under, "r6-marker-short-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "A supermarket cereal shelf under cool store light: a yellow Cold Email cereal box at a three quarter angle fills the frame, a yellow shelf talker hangs in front reading Always read the label., other cereals crop in on every side."],
    ["looks-healthy", HOOK.push, "The talker lifts away and the box turns to face us: Cold Email, Original blast, a bowl of envelope flakes; a green Looks healthy burst and two navy ribbons, Good subject and Short copy, stick on with each phrase."],
    ["turn", TURN.at, "The box turns ninety degrees to its side panel: a white Nutrition Facts label, bars instead of numbers, then the camera settles on Ingredients."],
    ["ingredients", INGR.from, "Sent from willowrig.co gets a yellow marker sweep and a red your main domain pill; Sent to the whole list fills a grid of red dots; When today, all at once is marked."],
    ["warning", WARN.pan, "The camera drops to the black WARNING box; a red rubber stamp slams MAY CAUSE SPAM with a small shake."],
    ["also-affects", WARN.also, "Also affects: Invoices, Contracts and Hiring each get an icon and a segmented bar that fills red."],
    ["better-recipe", SWAP.pan, "A fast pan along the shelf past other cereals to a green box: Cold Email, Better recipe, Slow warmed; it turns to its side panel."],
    ["new-ingredients", SWAP.turn, "Ingredients: three sending domains tick green one by one; Warm-up slowly fills a bar across Mon to Fri."],
    ["serving", SERVE.pan, "Serving a few emails a day: three of ten envelope dots fill; Main domain willowrig.co is struck through, not included."],
    ["side-effects", EFFECT.pan, "A green SIDE EFFECTS box: Replies. Reply slips land on the label, Priya Nair on top: Good timing. Can we talk Friday?"],
    ["made-by", MAKER.pan, "The box turns to its back, a cut-out coupon panel: the Mailinfra logo, Mailinfra makes the good stuff., pills for healthy domains, warm-up on and the main domain safe."],
    ["offer", OFFER.free - 16, "The camera reads down the back as it prints: Start free, mailinfra.co underlined in yellow, You only pay once it's working., a fresh bowl below. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
