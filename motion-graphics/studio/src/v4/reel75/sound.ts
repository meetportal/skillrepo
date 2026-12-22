import { COPY, DAWN, DURATION, FILE, HOOK, LINES, LIST, RACE, SLIPS, SNIP, TAGS, WEB } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-thud-2", -18, -0.8);
  add(HOOK.travel + 12, "r6-whoosh-3", -25, -0.4);
  add(SLIPS.stopped - 2, "r6-marker-2", -24);
  add(SLIPS.leave + 13, "r6-whoosh-2", -25, 0.3);
  add(COPY.name - 3, "r6-marker-1", -26);
  add(COPY.stamp, "r6-thud-1", -16, -0.4);
  add(COPY.stamp + 1, "r6-check-1", -25);
  add(COPY.note, "r6-tap-1", -25, -0.6);
  add(COPY.leave + 13, "r6-whoosh-3", -25, 0.2);
  add(LIST.name - 3, "r6-marker-3", -26, 0.4);
  add(LIST.stamp, "r6-thud-2", -16, 0.2);
  add(LIST.stamp + 1, "r6-check-2", -25);
  LIST.ticks.forEach((t, i) => add(t, `r6-marker-short-${(i % 3) + 1}`, -27, i * 0.25 - 0.3));
  add(RACE.from + 4, "r6-riser-1", -23);
  add(RACE.from + 34, "r6-whoosh-1", -20, -0.3);
  add(RACE.to, "r6-thud-1", -17, -1);
  WEB.cards.forEach((c, i) => {
    add(c, `r6-tap-${i + 1}`, -22, [-0.8, -0.3, 0.3][i]);
    add(c + 3, "r6-cap-1", -26, i * 0.4);
  });
  add(WEB.dye, "r6-spam-1", -18);
  [4, 8, 12].forEach((d, i) => add(WEB.dye + d, `r6-pop-${i + 1}`, -25, -0.6 - i * 0.2));
  add(WEB.over, "r6-thud-2", -15, -1);
  add(WEB.over + 1, "r6-spam-2", -18);
  add(SNIP.cut, "r6-whoosh-2", -25, 0.8);
  add(SNIP.snip, "r6-click-1", -18, -0.4);
  add(SNIP.snip + 1, "r6-cap-1", -22, -0.8);
  add(TAGS.lift + 12, "r6-whoosh-3", -25, 0.6);
  add(TAGS.land, "r6-tap-2", -23, -0.6);
  TAGS.tags.forEach((t, i) => add(t, `r6-tap-${((i + 2) % 3) + 1}`, -23, i * 0.3 - 0.2));
  TAGS.warm.forEach((t, i) => add(t + 6, "r6-toggle-1", -27, i * 0.5 - 0.5));
  add(DAWN.cut, "r6-whoosh-3", -27, 1);
  add(DAWN.reply, "r6-thud-1", -19, 0.6);
  add(DAWN.reply + 2, "r6-notify-1", -20);
  add(FILE.cut, "r6-tap-3", -25, -0.8);
  FILE.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(FILE.warm, "r6-toggle-1", -23, 0.3);
  add(FILE.close + 6, "r6-whoosh-1", -23, 0.5);
  add(FILE.shut, "r6-thud-1", -18, -0.6);
  add(FILE.stamp, "r6-thud-2", -16, 0.4);
  let last = -9;
  [LINES.start, LINES.url, LINES.pay].forEach((l) =>
    l.at.forEach((t, i) => {
      if (l.text[i] === " " || t - last < 2) return;
      add(t, `r6-key-${(i % 4) + 1}`, -28, ((i % 3) - 1) * 0.3);
      last = t;
    }),
  );
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Night, one swinging lamp on a cork wall: a printed photo of an empty inbox stamped No replies, red string leaving its pin."],
    ["stopped", HOOK.travel, "The camera slides down the string to three reply slips; the third, from Priya Nair, says nothing."],
    ["copy", SLIPS.leave, "First suspect card, a mugshot of the email. A stamp block slams Cleared on it and a sticky note says Nice email."],
    ["list", COPY.leave, "Second suspect card, a mugshot of the list. Cleared, and every name gets a tick."],
    ["race", RACE.from, "The camera drops to the cork and races along the red string from pin to pin."],
    ["one-domain", RACE.to, "The string ends at the card Sent from willowrig.co, alone in frame."],
    ["web", WEB.cards[0], "One pull back: Cold email, Invoices and Hiring land around the domain, every string snaps tight and turns red, Spam flags drop."],
    ["overload", WEB.push, "Push in while the strings strain, then Overloaded is stamped on the domain card."],
    ["snip", SNIP.cut, "Scissors cut the cold email string and its Spam flag falls away."],
    ["split", TAGS.lift, "The cold email card is carried to clean cork and re-pinned to three sending domain tags; bulbs warm up one by one and the string turns green."],
    ["morning", DAWN.cut, "Morning light through blinds on the same inbox photo; a reply from Priya Nair is pinned over No replies."],
    ["file", FILE.cut, "The case file on the desk: a Mailinfra report, three domains Healthy, Warm-up switched on."],
    ["offer", FILE.close, "The folder closes, Solved is stamped, the red string ties it shut and Start free, mailinfra.co, Pay once it works. are typed at hero size."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
