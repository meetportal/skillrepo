import { AGAIN, BURST, CLOSE, CRASH, DAYS, DURATION, FLICK, FRESH, GONE, HIT, HOME, LANDS, LOOK, NAME, NAMES, OFFER, OWN, PLACE, RAIN, SAME, SIGN, w, WROTE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(2, "r6-tap-1", -26, 0.8);
  add(PLACE, "r6-whoosh-1", -27, -0.4);
  for (let f = RAIN + 2, i = 0; f < BURST - 9; f += f < CLOSE ? 4 : 3, i++) add(f, `r6-tap-${(i % 3) + 1}`, (f < CLOSE ? -29 : -27) - (i % 2), [0.8, 0.1, 0.5, -0.4, 0.3][i % 5]);
  add(CLOSE, "r6-whoosh-2", -27, -0.5);
  add(w(17) - 2, "09-tick", -19, -0.4);
  add(BURST - 1, "06-crack", -14);
  add(BURST, "r6-thud-1", -16, -1);
  add(BURST + 5, "r6-whoosh-3", -24, -1);
  [36, 43, 51, 60].forEach((o, i) => add(BURST + o, `r6-tap-${(i % 3) + 1}`, -30, -0.3 * i));
  add(AGAIN + 4, "r6-thud-2", -20, 0.2);
  NAMES.forEach((at, i) => {
    add(at, `r6-tap-${i + 1}`, -23, -0.4 + i * 0.4);
    add(at + 5, `r6-tap-${((i + 1) % 3) + 1}`, -31, 0.6);
  });
  add(SAME, "r6-whoosh-1", -28, -0.6);
  add(CRASH, "06-crack", -16, -0.6);
  add(CRASH + 1, "r6-thud-2", -18, -0.8);
  add(GONE, "r6-spam-1", -17, -0.4);
  [17, 26, 44].forEach((o, i) => add(GONE + o, `r6-thud-${(i % 2) + 1}`, -23, -0.6 + i * 0.3));
  [53, 62, 71, 80].forEach((o, i) => add(GONE + o, `r6-tap-${(i % 3) + 1}`, -29, -0.8 + i * 0.2));
  add(FRESH + 3, "r6-marker-1", -25, -0.5);
  add(FRESH + 33, "r6-marker-2", -25, -0.3);
  LANDS.forEach((at, i) => add(at, `r6-thud-${(i % 2) + 1}`, -21, 0.3 + i * 0.3));
  OWN.forEach((at, i) => add(at, `r6-whoosh-${i + 1}`, -28, 0.3 * i));
  DAYS.forEach((day, d) => [6, 9, 12, 15].forEach((o, i) => add(day + o, `r6-tap-${((d + i) % 3) + 1}`, -27 - (i % 2), 0.3 * i)));
  add(HOME, "r6-whoosh-3", -27, 0.4);
  add(HOME + 6, "r6-toggle-1", -28, -0.6);
  add(FLICK, "r6-click-1", -24, -0.4);
  add(FLICK + 1, "r6-whoosh-2", -22, 0.4);
  add(FLICK + 15, "r6-tap-3", -27, -1);
  add(HIT, "11-click", -16, 0.4);
  add(HIT + 1, "r6-tap-1", -21, 1);
  add(LOOK, "r6-whoosh-1", -26, 0.5);
  add(WROTE - 4, "r6-notify-2", -20);
  add(SIGN, "r6-whoosh-3", -26, 0.2);
  add(NAME, "r6-check-1", -23);
  add(OFFER.cut, "r6-whoosh-2", -25, 0.3);
  add(OFFER.start - 3, "r6-marker-2", -28);
  add(OFFER.karo, "r6-marker-3", -28, 0.3);
  add(OFFER.url, "r6-marker-1", -27, 0.5);
  add(OFFER.paise, "r6-marker-short-1", -28);
  add(OFFER.jab, "r6-marker-short-2", -28, 0.3);
  add(OFFER.jab + 34, "r6-notify-1", -26, 0.5);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["best-kancha", 0, "Ground level in low sun: the gold-swirl kancha engraved willowrig.co fills the frame, a cracked jar soft behind it."],
    ["courtyard", PLACE, "The old glass jar in a chalk ring, painted wall behind, neem shadows moving. Kanche start to rain in."],
    ["filling", CLOSE, "Round the side and closer: the jar brims, then cracks run through the glass."],
    ["burst", BURST, "The jar bursts and the kanche scatter across the dirt."],
    ["same-mistake", AGAIN, "The same jar thumps down again, now painted willowrig.co."],
    ["names", NAMES[0] - 5, "Three marbles drop in one after another: Invoice, Client, Cold email."],
    ["one-domain", SAME, "Pull back: all three sit in the one jar above its painted name."],
    ["crash", CRASH, "That jar goes too, and the three named marbles tumble out."],
    ["spam-drain", GONE, "They roll into a red-lit drain under a chipped SPAM plate, the rest follow."],
    ["fresh-line", FRESH, "Fresh light. The shadow of a hand draws a new chalk line, three small jars land on it."],
    ["own-domains", OWN[0], "One jar at a time: trywillowrig.com, getwillowrig.io, willowrig.email."],
    ["day-by-day", DAYS[0], "The sun swings over the yard three times, a few kanche drop into each jar a day."],
    ["at-home", HOME, "The gold kancha rests on a folded block-print cloth on a window sill."],
    ["nishana", FLICK, "A red marble is flicked through the dust and clicks dead centre in the chalk circle."],
    ["reply", LOOK, "A green marble rolls back carrying: Haan, baat karte hain!"],
    ["mailinfra", SIGN, "Tilt from the three jars to an old hand-painted Mailinfra shop sign on the wall."],
    ["offer", OFFER.cut, "The wall at hero size, painted line by line: Free mein start karo, mailinfra.co, Paise tab, jab kaam kare."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
