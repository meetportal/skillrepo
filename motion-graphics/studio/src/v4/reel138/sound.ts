import { BRAND, BUILD, DURATION, END, FILTER, HOOK, MAIN, OFFER, POUR, ROLL, RUN, SCALE, SHELF, SIDE, TRACKS } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const gap = (MAIN.hit - 5 - RUN.first) / (RUN.n - 1);
  add(0, "r6-room-1", -28);
  add(HOOK.push, "r6-tap-1", -24);
  for (let i = 0; i < RUN.n; i += 2) add(Math.round(RUN.first + gap * i + 6), `r6-tap-${(i / 2) % 3 + 1}`, -30 + (i % 4 === 0 ? 1 : 0), -0.6 + (i / RUN.n) * 1.2);
  add(MAIN.hit, "r6-click-1", -26);
  add(MAIN.land, "r6-thud-1", -20);
  add(FILTER.flick, "r6-whoosh-1", -26, 0.6);
  add(FILTER.land, "r6-pop-1", -27);
  add(FILTER.flag, "r6-spam-2", -22);
  for (let j = 0; j < POUR.n; j++) add(POUR.start + j * POUR.gap + 2, `r6-send-${(j % 2) + 1}`, -29, -0.4 + j * 0.15);
  add(POUR.bin, "r6-thud-2", -22, -0.5);
  add(SCALE.push, "r6-whoosh-2", -27, -0.3);
  add(SCALE.dip, "r6-click-2", -28);
  add(SCALE.drop - 18, "r6-riser-1", -26);
  add(SCALE.drop, "r6-thud-1", -19, -1);
  add(SHELF.tilt, "r6-whoosh-3", -27);
  [0, 1, 2].forEach((k) => add(SHELF.yank + k * SHELF.gap + 6, `r6-tap-${k + 1}`, -27, k * 0.3));
  add(SHELF.invoice, "r6-pop-2", -26);
  add(SHELF.bin, "r6-spam-1", -16);
  add(SHELF.bin + 1, "r6-thud-2", -17, -1);
  add(BUILD.cut, "r6-whoosh-1", -24, 0.4);
  add(BUILD.chute + 8, "r6-tap-2", -26);
  TRACKS.hop.forEach((t, k) => add(t + 4, `r6-pop-${k + 1}`, -27, k * 0.4));
  TRACKS.drop.forEach((t, i) => add(t + 10, `r6-thud-${(i % 2) + 1}`, -23, 0.3 + i * 0.3));
  TRACKS.tags.forEach((t, i) => add(t + 3, `r6-click-${(i % 2) + 1}`, -27, i * 0.3));
  add(TRACKS.cold + 6, "r6-pop-3", -26);
  [0, 1, 2].forEach((k) => [0, 1, 2].forEach((j) => add(ROLL.open + k * 9 + j * 30, `r6-tap-${((k + j) % 3) + 1}`, -32, -0.5 + k * 0.3)));
  add(ROLL.day, "r6-cap-1", -26);
  add(SIDE.pan, "r6-whoosh-2", -27, 0.2);
  add(SIDE.dome + 18, "r6-tap-3", -24, -0.6);
  add(SIDE.safe, "r6-check-2", -24);
  add(END.cut, "r6-whoosh-3", -26, -0.2);
  add(END.roll, "r6-tap-1", -30);
  add(END.bell, "r6-notify-1", -19);
  add(END.card + 6, "r6-msg-sent-1", -25);
  add(BRAND.tilt, "r6-whoosh-1", -26, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.cut, "r6-whoosh-2", -24, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(OFFER.payEnd + 30, "r6-notify-2", -28);
  add(DURATION - 30, "r6-tap-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["one-push", 0, "Close on a red Send all domino at the head of a long row of navy envelope dominoes on a sunny workshop table; a pencil pushes it over."],
    ["the-whole-list", HOOK.pull, "The camera tracks the falling row of envelope dominoes along the table, pegboard and tools behind."],
    ["main-domain", MAIN.hit - 20, "The last domino hits a tall paper card on a walnut foot: From willowrig.co, Main domain, with Sales, Invoices and Support chips; it rocks, then tips over."],
    ["filter", MAIN.tip + 10, "The card lands on a seesaw that flicks a marble into the funnel on the Spam filter card; its eye snaps open and a red Flagged flag springs up."],
    ["into-spam", POUR.start - 8, "The envelopes slide out of the funnel down a red chute into a red SPAM crate that stands on a parcel scale."],
    ["reputation", SCALE.push, "Push into the scale dial, Reputation, Good to Poor: the needle swings into the red as the crate sinks."],
    ["invoice", SHELF.tilt, "Tilt up: the sinking scale pulls a rope over a pulley, three small dominoes fall on a wall shelf and push the Invoice off the edge into the SPAM crate."],
    ["new-machine", BUILD.cut, "Hard cut to an empty walnut stand on a clean part of the bench; three painted marble tracks drop into it one by one."],
    ["separate-tracks", TRACKS.hop[0], "A hopper of marbles pops onto each track, paper labels trywillowrig.com, getwillowrig.io and willowrig.email slap onto the track fronts, a Cold email only sign drops from the beam."],
    ["slow-roll", ROLL.open, "Close on the three thick tracks: marbles roll slowly along each, three a day; the large Today block on the table turns from Mon to Tue beside a big jar of marbles."],
    ["kept-safe", SIDE.pan, "Pan left: the willowrig.co card stands on its own pedestal, a glass dome lowers over it and a green Kept safe tag swings from the knob."],
    ["reply", END.cut, "Cut close on the end of the line: a big marble waits on the green ramp above a large brass bell, an Inbox card reading Nothing yet hangs under it; the marble rolls, rings the bell and the card flips into Priya Nair's reply: Yes! Let's talk Monday."],
    ["mailinfra", BRAND.tilt, "Tilt up to a Mailinfra plan clipped to the pegboard: three sending domains Healthy, warm-up on, willowrig.co kept safe."],
    ["offer", OFFER.cut, "Cut to the finish line banner between two posts: Start free, mailinfra.co underlined, You only pay once it's working; marbles roll along the track below."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};
