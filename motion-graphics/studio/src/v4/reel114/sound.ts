import { BURST, DURATION, EYE, FLAG, HOUSES, LETTER, MAKER, NAMES, OFFER, PULL, REFUSED, REPLY, SLAM, SPAM, TURN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-thud-2", -19, -1);
  Object.values(TURN).forEach((t, i) => {
    add(t.from + 4, `r6-whoosh-${(i % 3) + 1}`, -21, [-0.6, -0.2, 0.3, 0.6, -0.4][i]);
    add(t.to - 1, `r6-thud-${(i % 2) + 1}`, -20, [0.6, 0.2, 0.8, 0.5, 0.7][i]);
  });
  add(LETTER.pop, "r6-pop-1", -24, -0.4);
  add(LETTER.open, "r6-tap-1", -25, -0.5);
  add(LETTER.open + 6, "r6-whoosh-3", -27, 0.8);
  add(LETTER.seal + 3, "r6-cap-1", -23, -0.8);
  add(PULL.from + 14, "r6-whoosh-2", -26, -0.8);
  add(FLAG, "r6-pop-2", -25, -0.8);
  add(BURST.from, "r6-send-1", -21, -0.3);
  [16, 30, 42, 53, 62, 70, 77, 84, 91, 97, 103].forEach((d, i) => add(BURST.from + d, i % 2 ? `r6-whoosh-${(i % 3) + 1}` : `r6-send-${((i / 2) % 2) + 1}`, -26 + i * 0.25, ((i % 5) - 2) * 0.4));
  add(EYE.narrow + 3, "r6-tap-3", -25, -1);
  add(EYE.settle - 12, "r6-cap-1", -26, -0.4);
  add(SLAM - 26, "r6-riser-1", -24);
  add(SLAM - 8, "r6-tap-2", -23, -1);
  add(SLAM, "r6-thud-1", -14, -1);
  add(SLAM + 1, "r6-thud-2", -17, -0.6);
  add(SPAM + 2, "r6-spam-1", -17);
  add(SLAM + 13, "r6-tap-1", -25, -0.7);
  add(REFUSED.dark, "r6-toggle-1", -26, -1);
  add(REFUSED.cart + 4, "r6-whoosh-1", -27, -1);
  add(REFUSED.stop, "r6-thud-2", -18, 0.2);
  HOUSES.pop.forEach((t, i) => add(t + 1, `r6-pop-${i + 1}`, -22, i * 0.4 - 0.4));
  HOUSES.send.forEach((t, i) => {
    add(t - 3, "r6-toggle-1", -27, i * 0.4 - 0.2);
    add(t + 1, `r6-send-${(i % 2) + 1}`, -25, i * 0.3);
  });
  for (let i = 0; i < 5; i++) add(HOUSES.days + 5 + i * 11, `r6-send-${(i % 2) + 1}`, -27, i * 0.25 - 0.5);
  NAMES.ticks.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -24, i * 0.35));
  add(NAMES.roll + 2, "r6-whoosh-2", -26, 0.7);
  add(NAMES.lift + 8, "r6-whoosh-1", -23, -0.7);
  add(REPLY.land - 4, "r6-msg-sent-1", -23);
  add(REPLY.open, "r6-notify-1", -20);
  add(MAKER.cut, "r6-tap-2", -26, -0.6);
  add(MAKER.rise + 3, "r6-pop-3", -23, -0.8);
  add(MAKER.stamp + 3, "r6-thud-1", -17, 0.2);
  MAKER.ticks.forEach((t, i) => add(t, `r6-check-${((i + 1) % 2) + 1}`, -26, i * 0.35));
  add(OFFER.start, "r6-tap-1", -22, -0.6);
  add(OFFER.free, "r6-tap-3", -23, -0.2);
  add(OFFER.url, "r6-thud-2", -19, 0.7);
  add(OFFER.pay, "r6-tap-2", -22, 0.2);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Inside a pop-up storybook by candlelight: a huge paper gatekeeper leans over his gate, one eye on us, the iron spikes biting the letter from willowrig.co."],
    ["letter", TURN.castle.from, "The page turns, the gatekeeper folds flat and a castle rises. The letter pops up in its gate in front of a gold sunburst, opens, and shows one kind, short note."],
    ["castle", PULL.from, "The camera pulls out of the gate until the castle fills the frame and the banner willowrig.co drops."],
    ["flood", BURST.from, "Letters burst out of the castle gate and fly past the camera, faster and faster."],
    ["suspicious", TURN.gate.from, "Page turn to the gatekeeper's face filling the frame; his gold eye narrows."],
    ["warning", EYE.back, "Back to the gate, the letter waiting under the half-open portcullis."],
    ["slam", SLAM - 9, "The portcullis slams, the whole book shakes, dust rises, the candle gutters and a red Spam board drops."],
    ["refused", REFUSED.down, "The letter leans against the wall and its gold light goes out."],
    ["invoices", REFUSED.cart, "The king's own cart, marked Invoices, rolls up and bumps to a stop at the shut gate."],
    ["houses", TURN.houses.from, "Page turn: three houses pop up along the hills with the three sending domains on their signs."],
    ["few-letters", HOUSES.send[0] - 5, "Windows light one house at a time, a few letters leave each, then the sky wheel turns through night and day as a few more go out."],
    ["names", TURN.dawn.from, "Dawn at the gate: a scroll of the three names, ticked one by one."],
    ["open", NAMES.lift, "The scroll rolls up, the gatekeeper bows with a smile and lifts the gate."],
    ["reply", REPLY.from, "A letter comes back through the open gate and unfolds: Come and see us. Maya Chen."],
    ["maker", MAKER.cut, "Morning over the three houses; the builder's plate pops up: Built by, stamped with the Mailinfra logo, all three domains ticked."],
    ["offer", TURN.offer.from, "Last page: the castle glows behind a printed page with a gold initial. Start free, mailinfra.co, Pay once it works."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
