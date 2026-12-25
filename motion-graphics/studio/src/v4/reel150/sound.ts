import { BRAND, CAGE, CLUE1, CLUE2, CODE, CTA, DURATION, FIX, HOOK, OUT } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(HOOK.rattle, "11-lock1", -22);
  add(HOOK.rattle + 2, "15-clunk", -24, -0.5);
  add(HOOK.pulse, "14-buzz", -27, -0.6);
  add(HOOK.tryAt, "11-lock2", -24);
  add(HOOK.tryAt + 6, "08-lock", -25, 0.4);
  add(CLUE1.cut, "07-slap", -22);
  add(CLUE1.cut + 2, "12-click", -25);
  add(CLUE1.sweep - 4, "15-whir-short", -28, 0.5);
  add(CLUE1.domain, "r6-riser-1", -26);
  add(CLUE1.domain + 12, "05-sting", -24);
  add(CLUE1.ring, "r6-marker-1", -28);
  add(CLUE2.cut, "07-slap", -22, 0.5);
  add(CLUE2.cut + 2, "12-click", -25, 0.3);
  add(CLUE2.sweep - 4, "15-whir-short", -28, -0.3);
  add(CLUE2.day, "05-sting", -24, 0.6);
  add(CLUE2.ring, "r6-marker-2", -28);
  add(CAGE.cut, "15-clunk", -21);
  add(CAGE.light - 4, "15-sweep", -26);
  add(CAGE.stamp, "06-stamp", -18);
  add(CAGE.stamp + 1, "r6-spam-1", -19);
  add(CAGE.stamp + 2, "r6-thud-2", -19, -0.8);
  add(CAGE.pulse, "14-buzz", -27, -0.8);
  add(CAGE.too, "11-lock3", -23);
  add(CODE.cut, "15-thunk", -23);
  add(CODE.spin, "11-lock2", -24, 0.3);
  FIX.start.forEach((t, i) => add(t, "10-rack", -27, (i % 3) * 0.3));
  FIX.land.forEach((t, i) => {
    add(t, `11-lock${(i % 3) + 1}`, -20);
    add(t + 3, `r6-check-${(i % 2) + 1}`, -25, i * 0.2);
  });
  add(FIX.click - 10, "r6-riser-1", -25, 0.5);
  add(FIX.click, "08-lock", -17);
  add(FIX.click + 1, "12-snap", -19);
  add(FIX.click + 10, "06-crack", -24, -0.6);
  add(FIX.click + 18, "15-clunk", -22, -1);
  add(OUT.open, "r6-whoosh-2", -22, -0.6);
  add(OUT.open + 4, "10-swell", -23);
  add(OUT.reply, "r6-notify-1", -19);
  add(OUT.badge, "r6-pop-2", -25);
  add(BRAND.cut - 4, "r6-whoosh-3", -24);
  add(BRAND.cut + 2, "07-slap", -23);
  BRAND.rows.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -27, (i % 3) * 0.3));
  add(CTA.cut, "15-thunk", -22);
  add(CTA.cut + 2, "14-buzz", -30, 0.5);
  add(CTA.free, "09-ding", -23, 0.4);
  add(CTA.url, "r6-pop-3", -25);
  add(CTA.under, "r6-marker-short-2", -28);
  add(CTA.pay, "r6-pop-1", -28);
  add(DURATION - 40, "r6-tap-2", -33);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["locked", 0, "Close on a chained steel door: a huge brass word padlock with a red SPAM badge and four word wheels showing question marks, the chain through its shackle to both door handles, a red caged warning lamp and a big hourglass draining sand. The lock rattles; the lamp gives one soft red pulse on spam folder."],
    ["solve", HOOK.tryAt, "The wheels try to turn and jam, the lock rattles again: solve the room."],
    ["clue-one", CLUE1.cut, "Hard cut to a pinned Clue one card: Who sent all of these? over a grid of envelopes and a blank From line. A UV torch from the bottom right sweeps a violet spot over it; the envelopes glow with the same postmark."],
    ["one-domain", CLUE1.domain, "The UV floods the whole card: every envelope carries the same glowing W postmark and willowrig.co glows on the From line, circled in glowing ink."],
    ["clue-two", CLUE2.cut, "Hard cut to Clue two: a week strip with Monday stuffed with a toppling pile of envelopes and the other days empty, Sent: ?. The torch sweeps from the bottom left."],
    ["one-day", CLUE2.day, "UV floods the card: Monday ringed in glowing ink, all of it, one day."],
    ["cage", CAGE.cut, "Hard cut behind iron cage bars: Willowrig's invoice for Priya Nair hangs in the cage above a pile of spam envelopes, a red padlock on the bars."],
    ["stuck", CAGE.stamp, "Decisive: a red SPAM stamp slams onto the invoice, the cage shakes, one soft red pulse; the cage padlock rattles on too."],
    ["code", CODE.cut, "Back on the big padlock, the hourglass nearly empty, the wheels twitch: what's the code?"],
    ["split", FIX.start[0], "Wheel one rolls to SPLIT, its icon plate turns green with a branching arrow."],
    ["warm", FIX.start[1], "Wheel two rolls to WARM with a flame icon."],
    ["limit", FIX.start[2], "Wheel three rolls to LIMIT with a few-dots meter icon."],
    ["safe", FIX.start[3], "Wheel four rolls to SAFE with a shield icon; all four lit green."],
    ["click", FIX.click, "Click: the shackle springs open with a golden flare, the chain drops away, the sand stops."],
    ["out", OUT.cut, "Hard cut: the door swings open on a warm corridor of light, the open padlock lies on the floor."],
    ["reply", OUT.reply, "A reply card floats out of the light: Priya Nair, Re: quick question about onboarding, Yes! Show me how it works. A green Reply badge pops."],
    ["mailinfra", BRAND.cut, "A green Solved card drops in with the Mailinfra logo: three sending domains Healthy, Warm-up On, Daily limit with a few dots, willowrig.co Protected; the reply rests below."],
    ["exit", CTA.cut, "Payoff: a big glowing green EXIT sign above the lit doorway: Start free, mailinfra.co underlined, Pay once it works.; the open padlock on the floor."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
