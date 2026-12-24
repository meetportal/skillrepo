import { ASK, BOARD, BRAND, CLIMB, DICE, DURATION, HOOK, INVOICE, LOOK, MAIN, OFFER, ONE, RACE, REPLY, SAME, SLIDE, SNAP, THREE, TWO } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(HOOK.flick[0], "r6-tap-1", -31, 0.8);
  add(HOOK.glint, "r6-check-1", -30, 1);
  add(BOARD.cut, "r6-thud-1", -22, 0.6);
  add(LOOK.at + 6, "r6-whoosh-3", -26, -0.4);
  add(DICE.throw, "r6-whoosh-1", -23);
  for (let i = 0; i < 6; i++) add(DICE.throw + 8 + i * 3, `r6-tap-${(i % 3) + 1}`, -27, -0.6 + i * 0.2);
  add(DICE.land + 6, "r6-click-1", -26, -0.5);
  for (let k = 0; k < 22; k += 2) add(RACE.start + Math.round((k / 22) * (RACE.land - RACE.start)), `r6-key-${(k / 2) % 4 + 1}`, -29, Math.min(1, -0.6 + k * 0.07));
  add(RACE.land, "r6-thud-2", -20, 0.4);
  add(SNAP.open - 8, "r6-riser-1", -24);
  add(SNAP.hit, "r6-thud-2", -16, -0.8);
  add(SNAP.hit + 1, "r6-spam-1", -18);
  add(SLIDE.start, "r6-whoosh-2", -21, -0.6);
  add(SLIDE.home + 2, "r6-thud-1", -19, -0.4);
  add(INVOICE.drop + 4, "r6-whoosh-3", -23, 0.4);
  add(INVOICE.home, "r6-thud-1", -22, 0.6);
  add(INVOICE.stamp, "r6-spam-2", -19);
  add(SAME.token, "r6-marker-short-1", -26);
  add(SAME.card, "r6-marker-short-2", -26, 0.4);
  add(ASK.shimmer, "r6-check-2", -27, -0.5);
  add(ONE.lit, "r6-check-1", -22);
  ONE.drops.forEach((d, i) => add(d, `r6-pop-${i + 1}`, -24, -0.4 + i * 0.4));
  ONE.words.forEach((d, i) => add(d, `r6-marker-${i + 1}`, -27));
  add(ONE.climb, "r6-tap-2", -28);
  add(TWO.lit, "r6-check-2", -22, 0.3);
  TWO.days.forEach((d, i) => add(d + 8, `r6-tap-${i + 1}`, -27, -0.3 + i * 0.3));
  TWO.words.forEach((d, i) => add(d, `r6-marker-${i + 2}`, -27));
  add(THREE.lit, "r6-check-1", -22, 0.6);
  add(THREE.day + 8, "r6-tap-3", -27, 0.6);
  THREE.words.forEach((d, i) => add(d, `r6-marker-short-${(i % 3) + 1}`, -26, i * 0.3));
  add(MAIN.lift, "r6-whoosh-3", -24, 0.6);
  add(MAIN.land, "r6-thud-1", -23, 0.8);
  add(MAIN.safe, "r6-check-2", -22);
  add(CLIMB.up, "r6-tap-1", -28, -0.4);
  add(CLIMB.up + 18, "r6-tap-2", -28, 0);
  add(CLIMB.up + 36, "r6-tap-3", -28, 0.4);
  add(CLIMB.top, "r6-whoosh-2", -24, 0.6);
  add(CLIMB.arrive, "r6-pop-2", -24, 0.8);
  add(REPLY.pop, "r6-notify-2", -20);
  add(BRAND.cut, "r6-whoosh-1", -24, 0.4);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.toggle, "r6-toggle-1", -24);
  add(OFFER.free, "r6-marker-1", -24);
  add(OFFER.start, "r6-marker-2", -25);
  add(OFFER.url, "r6-pop-3", -23);
  add(OFFER.pay, "r6-marker-3", -25);
  add(OFFER.kare, "r6-marker-short-1", -25);
  add(DURATION - 30, "r6-click-2", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Low over a worn wooden snakes and ladders board in window light: the brass willowrig.co token stands one square from the big snake's head on the red SPAM square, tongue flicking."],
    ["board", BOARD.cut, "Hard cut to the whole board, Inbox painted in gold at the top; the camera drops to the token on Shuru."],
    ["look-up", LOOK.at, "Low behind the token, the board runs away to the Inbox at the far end."],
    ["dice", DICE.throw, "A whole fistful of dice is thrown at once and every one lands on six."],
    ["race", RACE.start, "The token taps square after square up the board at speed."],
    ["snake", RACE.land, "It lands beside the snake's head; the snake's eye opens, the jaws open wide."],
    ["snap", SNAP.hit, "The jaws snap shut, the SPAM square flares red, the board shakes."],
    ["slide", SLIDE.cut, "The token slides down the painted snake's whole body back to Shuru."],
    ["invoice", INVOICE.cut, "An invoice card from willowrig.co drops into the mouth, slides down the same snake and is stamped SPAM."],
    ["same-domain", SAME.cut, "Close on Shuru: willowrig.co underlined in red on the token and on the invoice."],
    ["ladders", ASK.cut, "Wide: three plain painted ladders, a gold shimmer runs up each one."],
    ["ladder-one", ONE.cut, "The first ladder turns gold, three enamel tokens drop in with their domain tags, planks read alag and domains, they climb."],
    ["ladder-two", TWO.cut, "The second ladder lights, days pass in the window light and the tokens move a little each day: roz thoda, warm-up."],
    ["ladder-three", THREE.cut, "The third ladder lights beside the snake's head: limit, se zyada, nahi; the tokens stop under the limit for the day."],
    ["main-safe", MAIN.cut, "The willowrig.co token is lifted off the board into a felt tray on the table marked Safe."],
    ["climb", CLIMB.cut, "The three tokens climb the last ladder and step into the Inbox at the top."],
    ["reply", REPLY.pop, "A reply card from Priya Nair pops up out of the Inbox: Haan, kal baat karein?"],
    ["mailinfra", BRAND.cut, "The Mailinfra card stands on the board: three domains Healthy, warm-up on, daily limit set."],
    ["offer", OFFER.cut, "The top row of the board is painted with Free mein start karo, mailinfra.co, Paise tab, jab kaam kare among the gold stars."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
