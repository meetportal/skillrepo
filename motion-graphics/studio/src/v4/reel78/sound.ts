import { BUILT, CHECK, DOLLY, DURATION, NAME, OFFER, PACE, SLOTS, WARM, WIDE, WRITE, YOURS } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-spam-1", -25, -1);
  add(DOLLY.from + 20, "r6-whoosh-1", -21, -0.5);
  add(DOLLY.to - 4, "r6-tap-1", -29, -0.8);
  add(WIDE.cut, "r6-whoosh-3", -26, -0.4);
  add(WIDE.slam, "r6-thud-2", -17, -1);
  add(CHECK.turn, "r6-whoosh-2", -25, 0.4);
  add(CHECK.scan, "r6-toggle-1", -26, -0.6);
  add(CHECK.held, "r6-spam-2", -17);
  add(CHECK.held + 1, "r6-thud-1", -20, -0.6);
  add(SLOTS.cut, "r6-whoosh-3", -26, 0.3);
  SLOTS.out.forEach((at, i) => {
    add(at + 3, `r6-thud-${(i % 2) + 1}`, -20, [0.8, 0.4, 1][i]);
    add(at + 6, `r6-click-${(i % 2) + 1}`, -26, i * 0.3);
  });
  add(YOURS.cut + 1, "r6-thud-1", -21, -0.3);
  add(WARM.ember, "r6-riser-1", -26);
  WARM.white.forEach((at, i) => add(at + 18, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  for (let at = PACE.first, i = 0; at < WRITE.cut; at += PACE.every, i++) if (at + 5 >= PACE.cut) add(at + 5, `r6-send-${(i % 2) + 1}`, -25, [0, 0.3, -0.3][i % 3]);
  add(WRITE.scan, "r6-toggle-1", -26, 0.4);
  add(WRITE.read, "r6-check-1", -23);
  add(WRITE.cross - 2, "r6-whoosh-1", -21, 0.4);
  add(WRITE.landed - 6, "r6-notify-2", -20);
  add(NAME.cut, "r6-thud-2", -19, 0.5);
  add(OFFER.move, "r6-whoosh-3", -24, 0.4);
  add(OFFER.free, "r6-pop-1", -26);
  add(OFFER.url, "r6-pop-2", -25);
  add(OFFER.pay, "r6-pop-3", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "The white envelope hangs an inch from a wall of light, its leading edge glowing red, with This is an inbox standing above it."],
    ["other-side", DOLLY.from, "The camera flies through the wall of light into a warm lamplit office and settles on the brass plate Priya Nair, Head of Sales."],
    ["between", WIDE.cut, "From behind the envelope: the road runs under the dim wall to the lit desk."],
    ["filter", WIDE.a, "The wall slams on and hides the room, with A filter cut out of the light."],
    ["check", CHECK.cut, "The envelope is turned over, a beam reads sam@willowrig.co, the address and the whole wall go red and it is held."],
    ["built", BUILT.cut, "Hard cut to black: a machined block catches the light while So we built the part it checks lands word by word."],
    ["slots", SLOTS.cut, "Three lit trays slide out one by one with the sending domains."],
    ["yours", YOURS.cut, "willowrig.co stands alone on its own slab in front, the block far behind it."],
    ["warm-up", WARM.cut, "In the dark, each tray's light goes from ember to white."],
    ["pace", PACE.cut, "Envelopes leave the slots one per beat and travel down the lit road, evenly spaced."],
    ["pass", WRITE.cut, "The same envelope, now from trywillowrig.com, is read in green, the wall opens to clear light and it reaches the desk."],
    ["reply", WRITE.reply, "Priya Nair's reply flies back through the opening: Sure, Thursday works?"],
    ["name", NAME.cut, "Close on the Mailinfra logo milled into the block as it lights up."],
    ["offer", OFFER.move, "The block at rest with Start free, mailinfra.co and You only pay once it's working lit above it."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
