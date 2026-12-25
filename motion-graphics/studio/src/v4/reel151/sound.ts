import { BETS, BRAND, CALL, DEAL, DURATION, HOOK, INVOICE, LIST, LOSE, OFFER, PROS, PUSH, RAIL, REPLY, STACKS, SWEEP } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.domain, "r6-check-1", -29, 0.4);
  add(PUSH.hands, "r6-whoosh-1", -27, -0.4);
  add(PUSH.go, "r6-whoosh-2", -24, -0.6);
  add(PUSH.land, "r6-thud-1", -19);
  add(PUSH.allin + 10, "r6-click-1", -24, -0.5);
  add(PUSH.cold, "r6-pop-1", -27);
  add(LIST.move, "r6-whoosh-3", -27, 0.3);
  [0, 1, 2].forEach((i) => add(LIST.whole + i * 4 + 22, `r6-tap-${i + 1}`, -29, i * 0.3));
  [0, 1, 2].forEach((i) => add(LIST.deal + i * 4 + 10, `r6-tap-${((i + 1) % 3) + 1}`, -30, 0.5 + i * 0.2));
  LIST.flips.forEach((t, i) => add(t + 6, `r6-click-${(i % 2) + 1}`, -27, i * 0.3));
  add(CALL.move, "r6-whoosh-1", -26, 0.2);
  add(CALL.push, "r6-whoosh-2", -25, -0.8);
  add(CALL.slam, "r6-thud-2", -18, -0.5);
  add(CALL.turn + 10, "r6-tap-2", -28);
  add(CALL.turn + 16, "r6-click-2", -27, 0.4);
  add(CALL.river + 10, "r6-tap-3", -28, -0.3);
  add(LOSE.cut - 14, "r6-riser-1", -24);
  add(LOSE.flip + 6, "r6-click-1", -24, -0.8);
  add(LOSE.face, "r6-spam-1", -16);
  add(LOSE.face + 1, "r6-thud-1", -18, -1);
  add(SWEEP.go, "r6-whoosh-3", -21, -0.7);
  add(SWEEP.go + 6, "r6-spam-2", -23, -0.5);
  [0, 1, 2, 3].forEach((k) => add(SWEEP.go + 8 + k * 5, `r6-tap-${(k % 3) + 1}`, -28, -0.6 + k * 0.2));
  add(INVOICE.slide + 6, "r6-whoosh-1", -27, -1);
  add(INVOICE.slide + 12, "r6-spam-2", -24, -0.8);
  add(PROS.cut, "r6-whoosh-2", -25, 0.5);
  STACKS.land.forEach((t, i) => add(t, `r6-thud-${(i % 2) + 1}`, -23, 0.4 + i * 0.3));
  STACKS.plaques.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.3));
  add(STACKS.cold, "r6-check-2", -27);
  add(BETS.move, "r6-whoosh-3", -28, 0.4);
  [BETS.first, [BETS.day[1], BETS.day[1] + 3, BETS.day[1] + 6], [BETS.day[2], BETS.day[2] + 3, BETS.day[2] + 6]].forEach((row, r) => row.forEach((t, i) => add(t + 10, `r6-tap-${((r + i) % 3) + 1}`, -29, r * 0.3 + i * 0.15)));
  add(BETS.day[2] + 12, "r6-click-2", -27);
  add(RAIL.cut, "r6-whoosh-1", -26, -0.2);
  add(RAIL.safe, "r6-check-1", -23);
  add(DEAL.cut, "r6-whoosh-2", -26, 0.3);
  add(DEAL.slide + 6, "r6-tap-1", -28);
  add(REPLY.flip + 7, "r6-click-1", -24, 0.6);
  add(REPLY.face, "r6-notify-1", -20);
  add(REPLY.push, "r6-whoosh-3", -24, 0.2);
  add(REPLY.pot + 10, "r6-thud-2", -22, 0.6);
  add(BRAND.cut, "r6-whoosh-1", -24, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24);
  add(BRAND.safe, "r6-click-2", -26);
  add(OFFER.cut, "r6-whoosh-2", -23, 0.6);
  add(OFFER.cut + 3, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(DURATION - 30, "r6-tap-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["one-stack", 0, "Low and close on a big black and gold chip stack on green felt under the lamp, the Invoice chip on top, a brass willowrig.co plaque in front, the rail, a red ALL IN button and face-down hole cards cropped at the edges."],
    ["push", PUSH.hands, "The player's hands shove the whole stack forward across the betting line into the pot ring printed Cold email; the ALL IN button lands beside it with a knock."],
    ["one-hand", LIST.move, "Camera rises over the pot: stray chips slide in, the dealer's gloved hand deals the flop and three envelope-suit cards turn over."],
    ["filter-calls", CALL.move, "Up at the dealer: gloved hands with red cuffs push two red towers of filter chips forward behind a red Spam filter plaque; turn and river are dealt."],
    ["you-lose", LOSE.cut, "Hard cut close on the river: it turns over to a red SPAM card, the frame knocks and the light goes red."],
    ["everything", SWEEP.cut, "The gloves come down around the pot and sweep the whole stack and plaque away, towers leaning and chips spraying across the felt."],
    ["invoices", INVOICE.cut, "Close on the Invoice chip left behind; a gloved finger drags it away and it turns red."],
    ["the-pros", PROS.cut, "Hard cut to a fresh table: a chip rack fills the frame."],
    ["small-stacks", STACKS.land[0], "Three small stacks drop into rows above the rack, each with a brass plaque: trywillowrig.com, getwillowrig.io, willowrig.email, then cold email only."],
    ["small-bets", BETS.move, "Each stack slides one chip into its printed Today box, then two more; the fourth slot is locked."],
    ["the-rail", RAIL.cut, "Pan down to the rail: the big willowrig.co stack sits untouched by the rail, gold glinting, and a green Stays on the rail tab snaps on."],
    ["and-then", DEAL.cut, "Cut to the dealer's glove sliding one face-down card to the player."],
    ["reply", REPLY.flip, "The card turns over: a green Reply card from Priya Nair, Love this. Send a time?"],
    ["the-pot", REPLY.push, "The gloves push the whole pot of teal, amber and blue chips over to the player with the reply card in front."],
    ["mailinfra", BRAND.cut, "Pan right: a Mailinfra table card slides onto the felt with three sending domains Healthy, warm-up on, a daily limit set and willowrig.co on the rail."],
    ["offer", OFFER.cut, "Cut to the felt print: Start free, mailinfra.co underlined in gold, You only pay once it's working, with the reply card and chip stacks around and the rail below."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
