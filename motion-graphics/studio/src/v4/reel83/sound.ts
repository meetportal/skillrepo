import { BURST, COLD, DAYS, DEAR, DURATION, EDGE, FINE, FIX, HEROES, LANDS, LOOK, OFFER, PLATE, ROLL, SAME, SHELF, TICK, TICKS, TOSSED, TREMBLE, w, WROTE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(2, "r6-tap-2", -27, 1);
  HEROES.forEach((at, i) => {
    add(at - 4, `r6-whoosh-${i + 1}`, -28, 0.2 * i);
    add(at + 6, `r6-tap-${i + 1}`, -26, 0.4 * i - 0.4);
  });
  add(DEAR, "r6-whoosh-1", -28, -0.6);
  const rattle: number[] = [];
  for (let f = COLD + 12; f < FINE; f += f < SAME ? 4 : 3) rattle.push(f);
  for (let f = FINE + 4; f < w(30) - 4; f += 8) rattle.push(f);
  rattle.forEach((f, i) => add(f, `r6-tap-${(i % 3) + 1}`, (f < SAME ? -31 : f < FINE ? -29 : -30) - (i % 2), [0.9, 0.2, 0.6, -0.3, 0.4][i % 5]));
  add(SAME, "r6-thud-2", -25, 0.8);
  add(w(30) + 8, "r6-tap-1", -24, 1);
  add(TREMBLE + 8, "r6-tap-3", -32, 0.9);
  add(TREMBLE + 15, "r6-tap-2", -31, 0.9);
  add(TICK, "09-tick", -18, -0.5);
  add(BURST - 1, "06-crack", -15);
  add(BURST, "r6-thud-1", -16, -1);
  add(BURST + 5, "r6-whoosh-3", -23, -1);
  add(TOSSED, "r6-whoosh-1", -26, -1);
  add(TOSSED + 24, "r6-tap-1", -31, -0.8);
  add(TOSSED + 41, "r6-tap-3", -31, -0.6);
  add(ROLL + 2, "r6-tap-2", -28, -0.6);
  add(EDGE, "r6-whoosh-2", -23, -0.5);
  add(EDGE + 14, "r6-spam-1", -17, -0.4);
  add(FIX - 2, "r6-toggle-1", -27, -0.5);
  LANDS.forEach((at, i) => add(at, `r6-thud-${(i % 2) + 1}`, -23, 0.4 + i * 0.3));
  DAYS.forEach((day, d) => [0, 4, 8].forEach((o, i) => add(day + o + 1, `r6-tap-${((d + i) % 3) + 1}`, -27, 0.3 * i)));
  add(SHELF, "r6-whoosh-3", -26, 0.3);
  add(LOOK + 2, "r6-whoosh-1", -26, 0.5);
  add(WROTE - 4, "r6-notify-2", -20);
  add(PLATE, "r6-thud-2", -23, 0.6);
  TICKS.forEach((at, i) => add(at, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(OFFER.cut, "r6-whoosh-2", -24, 0.3);
  add(OFFER.start, "r6-marker-2", -30);
  add(OFFER.url + 2, "r6-marker-1", -29, 0.4);
  add(OFFER.only, "r6-marker-short-1", -29);
  add(OFFER.once, "r6-marker-3", -30, 0.3);
  add(OFFER.once + 34, "r6-notify-1", -27, 0.6);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["the-jar", 0, "The big glass jar labelled willowrig.co in late sun, a hairline crack glinting from the rim. It fades on the first word."],
    ["invoices", HEROES[0], "Macro through the glass: a blue marble turns until it reads Invoices."],
    ["contracts", HEROES[1], "Cut to the next marble, turning to Contracts."],
    ["hiring", HEROES[2], "Cut to the third marble, turning to Hiring."],
    ["cant-lose", DEAR, "Pull back: the three named marbles side by side under the label."],
    ["cold-email", COLD, "Red marbles start pouring into the same jar."],
    ["same-jar", SAME, "Round the side of the jar: red crashes in on top of the blues."],
    ["looks-fine", FINE, "Slow climb up the shoulder as red creeps past the neck and heaps above the rim."],
    ["until", TREMBLE, "Macro of the last marble trembling on the rim."],
    ["tick", TICK, "One tick of glass, a star on the shoulder, then the crack runs."],
    ["burst", BURST, "The jar bursts in slow motion and the label tears in two."],
    ["not-just-new", TOSSED, "Closer: Invoices, Contracts and Hiring tumble through the shards with the red ones."],
    ["lose-all", ROLL, "Invoices rolls along the shelf, drops off the end into red light and lands in a crate marked SPAM."],
    ["own-jars", FIX, "Three small jars land one by one, each labelled with its own sending domain."],
    ["bit-at-a-time", DAYS[0] - 8, "Three days pass in sunlight, one marble a day into each little jar."],
    ["good-jar", SHELF, "The camera rises to the upper shelf, where the good jar stands whole."],
    ["reply", LOOK, "A clear marble rolls in with a note sealed inside: Yes, let's talk."],
    ["mailinfra", PLATE, "A brass Mailinfra plate under the three little jars, each one gets a green tick."],
    ["offer", OFFER.cut, "The good jar with a big paper label, written by hand: Start free, mailinfra.co, You only pay once it's working."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
