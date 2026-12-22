import { CARE, DURATION, HOOK, INVOICE, MASH, NEST, OFFER, POUR, REPLY, SICK, SIREN, SLEEP, SOOTHE, TREAT } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-spam-1", -22, -0.6);
  add(HOOK.back, "r6-whoosh-1", -21, 0.6);
  add(HOOK.happy + 14, "r6-tap-1", -28, 0.4);
  add(HOOK.name + 2, "r6-pop-1", -26);
  [0, 16, 32].forEach((k, i) => HOOK.cheer + k + 11 < TREAT.cut && add(HOOK.cheer + k + 11, `r6-tap-${(i % 3) + 1}`, -30, i * 0.3));
  TREAT.presses.forEach((p, i) => {
    add(p, `r6-click-${(i % 2) + 1}`, -23, i * 0.2);
    add(p + 13, `r6-pop-${(i % 3) + 1}`, -25, i * 0.4);
  });
  add(MASH.cut, "r6-whoosh-3", -25, -0.4);
  MASH.presses.forEach((p, i) => add(p, `r6-click-${(i % 2) + 1}`, -22, ((i % 4) - 1.5) * 0.3));
  add(POUR.cut, "r6-riser-1", -24);
  [2, 8, 13, 18, 23, 28].forEach((k, i) => add(POUR.cut + k, `r6-tap-${(i % 3) + 1}`, -28, -i * 0.15));
  add(POUR.end, "r6-thud-1", -21, 0.4);
  add(SICK.turn, "r6-whoosh-2", -23, -1);
  add(SICK.burst, "r6-thud-2", -18, -0.6);
  add(SIREN.cut, "r6-notify-1", -22, -1);
  add(SIREN.cut + 7, "r6-notify-1", -22, -0.4);
  add(SIREN.hit, "r6-spam-1", -16);
  add(SIREN.hit, "r6-thud-2", -17, -1);
  add(INVOICE.cut + 2, "r6-whoosh-3", -24, 0.4);
  add(INVOICE.land + 5, "r6-tap-2", -28, -0.6);
  add(INVOICE.stamp, "r6-spam-2", -17);
  add(INVOICE.drop, "r6-whoosh-1", -22, -1);
  add(SOOTHE.press, "r6-click-1", -23, -0.4);
  add(SOOTHE.press + 3, "r6-pop-2", -26, 0.3);
  SOOTHE.steps.forEach((s, i) => add(s, `r6-pop-${(i % 3) + 1}`, -27, -0.6 + i * 0.35));
  add(SOOTHE.steps[4]! + 6, "r6-check-1", -24);
  [0, 4, 8].forEach((k, i) => add(NEST.cut + 3 + k, `r6-tap-${i + 1}`, -28, i * 0.3));
  NEST.hatch.forEach((h, i) => add(h, "r6-cap-1", -23, i * 0.5));
  NEST.days.forEach((d, i) => add(d, `r6-check-${(i % 2) + 1}`, -27, -0.4 + i * 0.25));
  add(SLEEP.cut, "r6-toggle-1", -25, -0.8);
  [0, 6, 12, 18].forEach((k, i) => add(REPLY.cut + 2 + k, `r6-tap-${(i % 3) + 1}`, -29, 0.5));
  add(REPLY.open, "r6-notify-2", -20);
  add(CARE.clunk - 8, "r6-whoosh-2", -23, 0.3);
  add(CARE.clunk, "r6-thud-1", -18, 0.5);
  add(CARE.clunk + 1, "r6-click-2", -22, -0.6);
  CARE.rows.forEach((at, i) => add(at, `r6-check-${(i % 2) + 1}`, -24, i * 0.4));
  add(OFFER.free, "r6-pop-1", -25);
  add(OFFER.start, "r6-pop-2", -25, 0.3);
  add(OFFER.url, "r6-send-1", -23);
  add(OFFER.pay, "r6-pop-3", -26);
  add(OFFER.tab, "r6-pop-1", -26, 0.4);
  add(OFFER.tap, "r6-click-2", -23);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "A yellow handheld toy fills the frame: the pet is swollen and green among envelopes under Pet kharab, then it rewinds to a small happy pet named willowrig.co that jumps with hearts."],
    ["little-food", TREAT.cut, "A thumb taps the feed button once per envelope, the pet eats and the belly gauge fills three green boxes."],
    ["mash", MASH.cut, "Close on the feed button: the thumb hovers, then mashes while envelopes drop past the pet's wide eyes."],
    ["pour", POUR.cut, "Envelopes rain over the whole LCD, the pet balloons and the gauge runs into red."],
    ["bloated", SICK.cut, "Slow push in on the bloated pet's face as it realises."],
    ["sick", SICK.turn, "Cut out: the pet goes green and dizzy under a red Pet kharab banner and the toy shakes."],
    ["spam", SIREN.cut, "Sirens flash, SPAM slams across the LCD and the room turns red."],
    ["invoices", INVOICE.cut, "A worried stack of invoices slides in, gets stamped SPAM and falls away."],
    ["comfort", SOOTHE.cut, "Wide on the bedside table: the thumb presses the heart button, the crying pet shrinks back to healthy and the evening light warms up."],
    ["sending-domains", NEST.cut, "Three eggs named after the sending domains hatch and grow a little with every ticked day."],
    ["rest", SLEEP.cut, "Night on the LCD: willowrig.co sleeps under a blanket and the room dims."],
    ["first-reply", REPLY.cut, "A chick walks in with a letter that opens into Priya Nair's reply."],
    ["care", CARE.cut, "A Mailinfra cartridge clunks into the toy and the care screen shows three healthy sending domains."],
    ["offer", OFFER.cut, "The LCD carries Free mein start karo, mailinfra.co, Paise tab, jab kaam kare, with the thumb on the button and the pets dancing below."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
