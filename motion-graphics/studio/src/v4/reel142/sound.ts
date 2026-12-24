import { BRAND, DEST, DEST2, DURATION, FROM, GUEST, INBOX, NEXT, NOBODY, OFF, REPLY, SENT, SHARE, SPAM, SPLIT, TAPS, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  add(0, "05-bloom", -26);
  add(4, "07-rustle", -30);
  TAPS.forEach((t, i) => add(t, `r6-tap-${(i % 3) + 1}`, -29, ((i % 4) - 1.5) * 0.3));
  for (let i = 0; i < 6; i++) add(SENT.sent + i * 5, `r6-pop-${(i % 3) + 1}`, -30 + i * 0.5, -0.4 + i * 0.2);
  add(SENT.lot, "14-whoosh", -26);
  add(FROM.ring, "15-sweep", -24);
  add(FROM.name, "r6-pop-2", -26);
  add(FROM.legend[0], "r6-click-1", -28);
  add(DEST.cut + 14, "r6-riser-1", -25);
  add(DEST.flip, "06-flip", -23);
  add(SPAM.at, "r6-spam-2", -18);
  add(SPAM.at + 1, "r6-thud-1", -19);
  add(SPAM.rain + 4, "14-whoosh", -26, -0.5);
  add(GUEST.cut, "r6-whoosh-1", -28);
  add(GUEST.drop + 12, "r6-thud-2", -22);
  add(GUEST.sticker, "r6-pop-3", -25);
  add(GUEST.stamp, "06-stamp", -20);
  add(GUEST.stamp + 1, "r6-spam-1", -21);
  add(NOBODY.roll, "07-rustle", -26);
  add(NOBODY.word, "14-fail", -27);
  add(NEXT.okay, "10-swell", -24);
  add(NEXT.next, "r6-whoosh-2", -26);
  add(SPLIT.crack, "12-snap", -25);
  SPLIT.legend.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.3));
  for (let d = 1; d < 5; d++) add(WARM.cut + d * 8, "08-tick", -28, d * 0.25);
  add(OFF.cut + 2, "r6-whoosh-3", -27);
  add(OFF.sign, "15-thunk", -25);
  add(DEST2.cut + 14, "r6-riser-1", -25, 0.5);
  add(DEST2.flip, "06-flip", -23, 0.4);
  add(INBOX.at, "10-green", -20);
  add(INBOX.at + 2, "10-chime", -23);
  for (let i = 0; i < 11; i += 2) add(INBOX.at + 1 + i * 2 + 11, "08-land", -30 + i * 0.15, i * 0.08);
  add(REPLY.others[0], "r6-pop-1", -27);
  add(REPLY.others[1], "r6-pop-2", -27, 0.3);
  add(REPLY.daniel, "r6-notify-1", -20);
  add(REPLY.confetti, "05-sting", -27);
  add(REPLY.bubble, "r6-msg-sent-1", -24);
  add(BRAND.cut, "r6-whoosh-1", -27, 0.3);
  BRAND.rows.forEach((t, i) => add(Math.max(t, BRAND.cut + i * 4) + 4, i === 3 ? "r6-toggle-1" : `r6-check-${(i % 2) + 1}`, -26, i * 0.2));
  add(SHARE.cut, "r6-whoosh-2", -25, -0.3);
  add(SHARE.start, "09-ding", -24, 0.5);
  add(SHARE.url, "r6-pop-3", -25);
  add(SHARE.url + 14, "r6-marker-short-3", -28);
  add(SHARE.pay, "r6-pop-1", -27);
  add(SHARE.button, "r6-whoosh-3", -29);
  add(SHARE.press, "r6-click-2", -25);
  add(DURATION - 30, "r6-tap-2", -33);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["cover", 0, "Story deck on a phone, tangerine cover slide with a segmented progress bar: Your year in cold email in huge type over a teetering tower of envelopes stamped From willowrig.co, envelopes sliding off the top."],
    ["sent-a-lot", SENT.cut, "Thumb taps the right edge: magenta slide, You sent a lot., cream envelopes pop into a grid that overflows and scrolls up."],
    ["all-from", FROM.cut, "Violet slide: a donut chart sweeps into one solid ring, willowrig.co in the middle, legend All of it and Anything else: None."],
    ["top-destination", DEST.cut, "Burgundy slide, Your top destination...: a face-down mystery card shakes harder and harder."],
    ["spam", SPAM.at, "The card flips and blows up to fill the frame: giant SPAM letters slam in on red, envelopes rain into a Spam tray."],
    ["surprising-guest", GUEST.cut, "Red slide, Your most surprising guest there?: a Spam folder full of Sam's emails; an invoice to Priya Nair drops on top, sticker Your own invoices., a SPAM stamp, From willowrig.co ringed red."],
    ["nobody", NOBODY.cut, "Night slide, Your top reply...: an empty podium under a spotlight, a tumbleweed rolls across the steps, nobody. in pink serif."],
    ["next-year", NEXT.cut, "Thumb tap, the progress bar rebuilds as a new deck: Okay. Next year. on teal with a sun rising over the horizon."],
    ["sending-domains", SPLIT.cut, "Cobalt slide: the same donut, still willowrig.co, cracks into three segments; trywillowrig.com, getwillowrig.io and willowrig.email take mint, yellow and pink, centre Cold email."],
    ["warm-up", WARM.cut, "Orange slide, You warmed them up. A few emails a day.: Mon to Fri bars stack one more envelope each day, always under a dashed Daily limit line."],
    ["year-off", OFF.cut, "Sky slide, Your company domain took the year off.: the willowrig.co envelope in sunglasses on a striped deckchair under a beach umbrella, an Out of office sign hammered into the sand."],
    ["top-destination-2", DEST2.cut, "Forest slide, Your top destination:, the mystery card shakes again."],
    ["inbox", INBOX.at, "The card blows up to green: giant INBOX, envelopes land neatly in an Inbox tray."],
    ["top-reply", REPLY.cut, "Coral slide: the same podium now full, Priya Nair and Maya Chen on the sides, Daniel Okafor lands on top with soft confetti; his reply bubble: Let's talk. Lunch next week?"],
    ["mailinfra", BRAND.cut, "Brand blue slide, Mailinfra makes next year happen.: the Mailinfra panel, three sending domains Healthy, Warm-up on, willowrig.co Protected."],
    ["share", SHARE.cut, "The share slide: a cream summary card rises with Start free, mailinfra.co underlined, Pay once it works., and three summary rows; a Share your year button, the thumb presses it and rests."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
